import { Router } from 'express';
import type { NextFunction, Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { esDemo, prepararDemo, rolesDemo } from './demo.js';
import type { RolDemo } from './demo.js';
import { prisma } from './db.js';
import type { Prisma } from './generated/prisma/client.js';
import { registrarRutasClases } from './clases.js';

const SESSION_MS = 60 * 60 * 1000;
const NONCE_MS = 10 * 60 * 1000;

type UsuarioGoogle = {
    googleId: string;
    nombre: string;
    email: string;
};

// La clase, el equipo y el rol se leen de PostgreSQL para reflejar los cambios de asignación.
const seleccionPerfil = {
    id: true,
    foto_url: true,
    classes_professor: { take: 1, select: { nom: true } },
    classe: { select: { nom: true } },
    equip: { select: { id: true, nom: true } },
    classe_id: true,
    rols: { where: { rol: { nom: { in: ['admin', 'profesor'] } } }, select: { rol: { select: { nom: true } } } }
} satisfies Prisma.usuariSelect;

function buscarPerfil(googleId: string) {
    return prisma.usuari.findUnique({ where: { google_id: googleId }, select: seleccionPerfil });
}

function obtenerRoles(perfil: NonNullable<Awaited<ReturnType<typeof buscarPerfil>>>) {
    return {
        admin: perfil.rols.some(({ rol }) => rol.nom === 'admin'),
        profesor: perfil.classes_professor.length > 0 && perfil.rols.some(({ rol }) => rol.nom === 'profesor')
    };
}

function datosPerfil(usuario: UsuarioGoogle, perfil: NonNullable<Awaited<ReturnType<typeof buscarPerfil>>>) {
    const { admin, profesor } = obtenerRoles(perfil);
    return {
        ...usuario,
        foto: perfil.foto_url,
        rol: admin ? 'admin' : profesor ? 'profesor' : 'alumno',
        clase: profesor ? perfil.classes_professor[0].nom : perfil.classe?.nom ?? null,
        equipo: perfil.equip?.nom ?? null
    };
}

export function authGoogle(clientId: string, origin: string) {
    const router = Router();
    const google = new OAuth2Client(clientId);
    // La demo está desactivada si no se configura un secreto privado suficientemente largo.
    const codigoDemo = process.env.DEMO_ACCESS_CODE || '';
    const demoDisponible = codigoDemo.length >= 16;
    let intentosDemo = 0;
    let inicioVentana = Date.now();
    const hash = (valor: string) => createHash('sha256').update(valor).digest();
    // Las sesiones duran una hora y se pierden al reiniciar el servidor.
    const sesiones = new Map<string, { usuario: UsuarioGoogle; expira: number }>();
    const nonces = new Map<string, number>();
    const cookie = { httpOnly: true, sameSite: 'lax' as const, secure: origin.startsWith('https:'), path: '/' };
    const sessionName = 'esimula_session';
    const nonceName = 'esimula_nonce';

    function leerCookie(req: Request, nombre: string) {
        return req.headers.cookie?.split(';').map(s => s.trim()).find(s => s.startsWith(nombre + '='))?.slice(nombre.length + 1);
    }

    function limpiar() {
        const ahora = Date.now();
        for (const [id, s] of sesiones) if (s.expira <= ahora) sesiones.delete(id);
        for (const [id, expira] of nonces) if (expira <= ahora) nonces.delete(id);
    }

    function sesion(req: Request) {
        const id = leerCookie(req, sessionName);
        const s = id ? sesiones.get(id) : undefined;
        return s && s.expira > Date.now() ? s.usuario : null;
    }

    function cerrarSesion(req: Request, res: Response) {
        const id = leerCookie(req, sessionName);
        if (id) sesiones.delete(id);
        res.clearCookie(sessionName, cookie);
    }

    router.use((req, res, next) => {
        res.setHeader('Cache-Control', 'no-store');
        limpiar();
        if (req.method !== 'GET' && req.get('origin') !== origin) {
            res.status(403).json({ error: 'Origen no permitido.' });
            return;
        }
        next();
    });

    function iniciarSesion(req: Request, res: Response, usuario: UsuarioGoogle) {
        cerrarSesion(req, res);
        const id = randomBytes(32).toString('hex');
        sesiones.set(id, { usuario, expira: Date.now() + SESSION_MS });
        res.cookie(sessionName, id, { ...cookie, maxAge: SESSION_MS });
    }

    router.post('/demo', async (req, res) => {
        if (!demoDisponible) {
            res.status(404).json({ error: 'La demostración no está habilitada.' });
            return;
        }
        if (Date.now() - inicioVentana >= 60_000) {
            inicioVentana = Date.now();
            intentosDemo = 0;
        }
        const rol = req.body?.rol;
        const codigo = req.body?.codigo;
        if (intentosDemo >= 10) {
            res.status(429).json({ error: 'Demasiados intentos. Espera un minuto.' });
            return;
        }
        if (!rolesDemo.includes(rol) || typeof codigo !== 'string' ||
            !timingSafeEqual(hash(codigo), hash(codigoDemo))) {
            intentosDemo++;
            res.status(401).json({ error: 'Código de demostración incorrecto.' });
            return;
        }
        try {
            const cuenta = await prepararDemo(rol as RolDemo);
            const usuario: UsuarioGoogle = {
                googleId: cuenta.google_id!,
                nombre: cuenta.nom || cuenta.correu,
                email: cuenta.correu
            };
            const perfil = await buscarPerfil(usuario.googleId);
            if (!perfil) throw new Error('No existe el perfil demo.');
            iniciarSesion(req, res, usuario);
            res.json({ usuario: datosPerfil(usuario, perfil) });
        } catch (error) {
            console.error('Error preparando la demo:', error instanceof Error ? error.message : 'Error desconocido');
            res.status(503).json({ error: 'No se ha podido preparar la demostración. Contacta con el equipo.' });
        }
    });

    router.get('/config', (req, res) => {
        const anterior = leerCookie(req, nonceName);
        if (anterior) nonces.delete(anterior);
        // Este valor se utiliza una sola vez para comprobar que la credencial pertenece al intento de inicio de sesión.
        const nonce = randomBytes(32).toString('hex');
        nonces.set(nonce, Date.now() + NONCE_MS);
        res.cookie(nonceName, nonce, { ...cookie, maxAge: NONCE_MS });
        res.json({ clientId, nonce, demoDisponible });
    });

    router.post('/google', async (req, res) => {
        const nonce = leerCookie(req, nonceName);
        const expira = nonce ? nonces.get(nonce) : undefined;
        if (!nonce || !expira || expira <= Date.now() || typeof req.body?.credential !== 'string') {
            res.status(400).json({ error: 'Petición de inicio de sesión no válida.' });
            return;
        }
        nonces.delete(nonce);
        res.clearCookie(nonceName, cookie);
        try {
            const ticket = await google.verifyIdToken({ idToken: req.body.credential, audience: clientId });
            const datos = ticket.getPayload();
            if (!datos?.sub || esDemo(datos.sub) || !datos.email || !datos.email_verified || datos.nonce !== nonce) {
                res.status(401).json({ error: 'No se ha podido verificar tu cuenta.' });
                return;
            }
            // El identificador de Google permite actualizar la cuenta existente cuando el usuario vuelve a entrar.
            const perfil = await prisma.usuari.upsert({
                where: { google_id: datos.sub },
                create: {
                    google_id: datos.sub,
                    nom: datos.name || datos.email,
                    correu: datos.email,
                    foto_url: datos.picture || null
                },
                update: {
                    nom: datos.name || datos.email,
                    // Si Google no envía foto, conservamos la que ya está guardada.
                    ...(datos.picture ? { foto_url: datos.picture } : {})
                },
                select: seleccionPerfil
            });
            if (!perfil.foto_url?.trim()) {
                const numero = String(1 + (perfil.id - 1) % 18).padStart(2, '0');
                const ruta = 'assets/usuario-' + numero + '.webp';
                await prisma.usuari.updateMany({
                    where: { id: perfil.id, foto_url: perfil.foto_url },
                    data: { foto_url: ruta }
                });
                perfil.foto_url = ruta;
            }
            const usuario: UsuarioGoogle = {
                googleId: datos.sub,
                nombre: datos.name || datos.email,
                email: datos.email
            };
            iniciarSesion(req, res, usuario);
            res.json({ usuario: datosPerfil(usuario, perfil) });
        } catch {
            res.status(401).json({ error: 'Google no ha podido verificar tu identidad. Recarga e inténtalo otra vez.' });
        }
    });

    router.get('/me', async (req, res) => {
        const usuario = sesion(req);
        const perfil = usuario && await buscarPerfil(usuario.googleId);
        if (!usuario || !perfil) {
            cerrarSesion(req, res);
            res.status(401).json({ error: 'No has iniciat sessió.' });
            return;
        }
        // Solo devolvemos los demás miembros de su equipo, sin correos ni identificadores.
        const companeros = perfil.equip && perfil.classe_id ? await prisma.usuari.findMany({
            where: {
                equip_id: perfil.equip.id,
                classe_id: perfil.classe_id,
                id: { not: perfil.id }
            },
            select: { nom: true, foto_url: true },
            orderBy: { nom: 'asc' }
        }) : [];
        res.json({ usuario: { ...datosPerfil(usuario, perfil), companeros } });
    });

    registrarRutasClases(router, async req => {
        const usuario = sesion(req);
        const perfil = usuario && await buscarPerfil(usuario.googleId);
        return perfil && usuario ? { id: perfil.id, ...obtenerRoles(perfil), demo: esDemo(usuario.googleId) } : null;
    });

    router.post('/logout', (req, res) => {
        cerrarSesion(req, res);
        res.status(204).end();
    });
    async function protegerPantallas(req: Request, res: Response, next: NextFunction) {
        const pagina = req.path.toLowerCase();
        const panelAdmin = pagina === '/pages/administracion-clases.html';
        const panelDemo = ['/pages/admin.html', '/pages/profesor.html',
            '/pages/gestion-admin.html', '/pages/gestion-profesor.html'].includes(pagina);
        // La pantalla de inscripción debe seguir accesible aunque el alumno todavía no tenga clase.
        if (pagina === '/pages/google-perfil.html' ||
            (pagina !== '/index.html' && !pagina.startsWith('/pages/'))) {
            next();
            return;
        }

        const usuario = sesion(req);
        if (!usuario) {
            if (panelAdmin) res.redirect('/pages/login.html');
            else next();
            return;
        }

        // Una URL directa no permite saltarse el paso de inscripción de Google.
        const perfil = await buscarPerfil(usuario.googleId);
        res.setHeader('Cache-Control', 'no-store');
        if (!perfil) {
            cerrarSesion(req, res);
            res.redirect('/pages/login.html');
            return;
        }

        const { admin, profesor } = obtenerRoles(perfil);
        if (admin && !panelAdmin) {
            res.redirect('/pages/administracion-clases.html');
        } else if (!admin && (panelAdmin || panelDemo || profesor || !perfil.classe || pagina === '/pages/login.html')) {
            res.redirect('/pages/google-perfil.html');
        } else {
            next();
        }
    }

    return { router, protegerPantallas };
}
