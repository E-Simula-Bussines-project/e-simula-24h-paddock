import { randomInt } from 'node:crypto';
import type { Request, Response, Router } from 'express';
import { Prisma } from './generated/prisma/client.js';
import { prisma } from './db.js';
import { esDemo } from './demo.js';

const caracteresCodigo = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generarCodigo() {
    // Se excluyen caracteres que pueden confundirse al copiar el código.
    return Array.from({ length: 6 }, () => caracteresCodigo[randomInt(caracteresCodigo.length)]).join('');
}

// Solo las rutas de administración usan esta selección con ambos códigos.
const datosClaseAdmin = { id: true, nom: true, codi_alumne: true, codi_professor: true } as const;

type Cuenta = { id: number; admin: boolean; profesor: boolean; demo: boolean };

export function registrarRutasClases(
    router: Router,
    obtenerCuenta: (req: Request) => Promise<Cuenta | null>
) {
    async function exigirAdministrador(req: Request, res: Response) {
        const cuenta = await obtenerCuenta(req);
        if (!cuenta) {
            res.status(401).json({ error: 'Inicia sesión con Google.' });
            return null;
        }
        // El permiso se comprueba en el servidor aunque el botón solo sea visible para el admin.
        if (!cuenta.admin) {
            res.status(403).json({ error: 'Solo un administrador puede gestionar clases.' });
            return null;
        }
        return cuenta;
    }

    router.get('/clases', async (req, res) => {
        const admin = await exigirAdministrador(req, res);
        if (!admin) return;

        const clases = await prisma.classe.findMany({
            where: admin.demo ? { creada_per: admin.id } : {},
            orderBy: { nom: 'asc' },
            select: datosClaseAdmin
        });
        res.json({ clases });
    });

    router.get('/clases/:id/alumnos', async (req, res) => {
        const admin = await exigirAdministrador(req, res);
        if (!admin) return;

        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1 || id > 2_147_483_647) {
            res.status(400).json({ error: 'El identificador de clase no es válido.' });
            return;
        }

        const clase = await prisma.classe.findFirst({
            where: { id, ...(admin.demo ? { creada_per: admin.id } : {}) },
            select: {
                alumnes: {
                    select: { nom: true, correu: true, foto_url: true },
                    orderBy: [{ nom: 'asc' }, { correu: 'asc' }]
                }
            }
        });
        if (!clase) {
            res.status(404).json({ error: 'La clase ya no existe.' });
            return;
        }

        res.json({ alumnos: clase.alumnes });
    });

    router.post('/clases', async (req, res) => {
        const admin = await exigirAdministrador(req, res);
        if (!admin) return;

        const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';
        if (!nombre || nombre.length > 100) {
            res.status(400).json({ error: 'Introduce un nombre de clase de hasta 100 caracteres.' });
            return;
        }

        // Por ahora E-SIMULA está configurado para un único centro.
        const centros = await prisma.centre.findMany({ take: 2, select: { id: true } });
        if (centros.length !== 1) {
            res.status(409).json({ error: 'Debe haber exactamente un centro configurado.' });
            return;
        }

        for (let intento = 0; intento < 5; intento++) {
            const codigoAlumno = generarCodigo();
            const codigoProfesor = generarCodigo();
            if (codigoAlumno === codigoProfesor) continue;

            try {
                const clase = await prisma.classe.create({
                    data: {
                        nom: nombre,
                        codi_alumne: codigoAlumno,
                        codi_professor: codigoProfesor,
                        centre_id: centros[0].id,
                        creada_per: admin.id
                    },
                    select: datosClaseAdmin
                });
                res.status(201).json({ clase });
                return;
            } catch (error) {
                // Si la base de datos detecta un código repetido, se prueban otros.
                if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') {
                    throw error;
                }
            }
        }

        res.status(503).json({ error: 'No se pudo generar un código. Inténtalo otra vez.' });
    });

    router.delete('/clases/:id', async (req, res) => {
        const admin = await exigirAdministrador(req, res);
        if (!admin) return;

        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id < 1 || id > 2_147_483_647) {
            res.status(400).json({ error: 'El identificador de clase no es válido.' });
            return;
        }

        const resultado = await prisma.$transaction(async tx => {
            // Bloqueamos la clase mientras comprobamos si tiene alumnos o partidas.
            const clases = await tx.$queryRaw<{ id: number }[]>`SELECT id FROM public.classe WHERE id = ${id} AND (${!admin.demo} OR creada_per = ${admin.id}) FOR UPDATE`;
            if (!clases.length) return 'no-existe';

            const vinculada = await tx.classe.findFirst({
                where: {
                    id,
                    OR: [{ alumnes: { some: {} } }, { partides: { some: {} } }]
                },
                select: { id: true }
            });
            if (vinculada) return 'en-uso';

            await tx.classe.delete({ where: { id } });
            return 'eliminada';
        });

        if (resultado === 'no-existe') {
            res.status(404).json({ error: 'La clase ya no existe.' });
        } else if (resultado === 'en-uso') {
            res.status(409).json({ error: 'No se puede eliminar una clase con alumnos inscritos o partidas.' });
        } else {
            res.status(204).end();
        }
    });

    async function exigirProfesor(req: Request, res: Response) {
        const cuenta = await obtenerCuenta(req);
        if (!cuenta) {
            res.status(401).json({ error: 'Inicia sesión con Google.' });
            return null;
        }
        if (!cuenta.profesor) {
            res.status(403).json({ error: 'Esta pantalla es para el profesorado.' });
            return null;
        }
        return cuenta;
    }

    router.get('/clases-profesor', async (req, res) => {
        const cuenta = await exigirProfesor(req, res);
        if (!cuenta) return;

        const clases = await prisma.classe.findMany({
            where: { professor_id: cuenta.id },
            take: 2,
            select: {
                id: true,
                nom: true,
                codi_alumne: true,
                alumnes: {
                    select: { id: true, nom: true, correu: true, foto_url: true, equip_id: true },
                    orderBy: [{ nom: 'asc' }, { correu: 'asc' }]
                },
                partides: {
                    orderBy: { id: 'asc' },
                    select: {
                        id: true,
                        nom: true,
                        equips: { orderBy: { nom: 'asc' }, select: { id: true, nom: true } }
                    }
                }
            }
        });
        if (clases.length > 1) {
            res.status(409).json({ error: 'Tienes varias clases asignadas. Pide al administrador que deje solo una.' });
            return;
        }
        res.json({ clases });
    });

    router.post('/clases-profesor/:id/equipos', async (req, res) => {
        const cuenta = await exigirProfesor(req, res);
        if (!cuenta) return;

        const claseId = Number(req.params.id);
        const nombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';
        const partidaId = req.body?.partidaId;
        const alumnoIds = req.body?.alumnoIds;
        const esIdValido = (id: unknown) =>
            typeof id === 'number' && Number.isInteger(id) && id > 0 && id <= 2_147_483_647;

        if (!esIdValido(claseId) || !nombre || nombre.length > 100 ||
            (partidaId != null && !esIdValido(partidaId)) ||
            !Array.isArray(alumnoIds) || alumnoIds.length < 2 || alumnoIds.length > 3 ||
            !alumnoIds.every(esIdValido) || new Set(alumnoIds).size !== alumnoIds.length) {
            res.status(400).json({ error: 'Introduce un nombre de hasta 100 caracteres y elige 2 o 3 alumnos distintos.' });
            return;
        }

        const alumnosOcupados = new Error('Algún alumno ya tiene escudería o no pertenece a esta clase.');

        try {
            const resultado = await prisma.$transaction(async tx => {
                // El bloqueo evita crear dos primeras partidas a la vez para la misma clase.
                const clases = await tx.$queryRaw<{ id: number }[]>`
                    SELECT id FROM public.classe WHERE id = ${claseId} AND professor_id = ${cuenta.id} FOR UPDATE
                `;
                if (clases.length === 0) return 'clase';

                let partida = partidaId == null
                    ? await tx.partida.findFirst({ where: { classe_id: claseId }, select: { id: true } })
                    : await tx.partida.findFirst({ where: { id: partidaId, classe_id: claseId }, select: { id: true } });

                if (partidaId == null && partida) return 'partida';
                if (partidaId != null && !partida) return 'partida';

                if (!partida) {
                    partida = await tx.partida.create({
                        data: { nom: 'Primera partida', classe_id: claseId, estat: 'pendent' },
                        select: { id: true }
                    });
                }

                // Si falla una asignación, se deshacen también el equipo y la posible primera partida.
                const equipo = await tx.equip.create({
                    data: { nom: nombre, partida_id: partida.id },
                    select: { id: true }
                });
                const asignados = await tx.usuari.updateMany({
                    where: { id: { in: alumnoIds }, classe_id: claseId, equip_id: null },
                    data: { equip_id: equipo.id }
                });
                if (asignados.count !== alumnoIds.length) throw alumnosOcupados;

                return 'creado';
            });

            if (resultado === 'clase') {
                res.status(404).json({ error: 'No tienes esa clase asignada.' });
            } else if (resultado === 'partida') {
                res.status(409).json({ error: 'Selecciona una partida de tu clase y vuelve a intentarlo.' });
            } else {
                res.status(201).json({ mensaje: 'Escudería creada.' });
            }
        } catch (error) {
            if (error !== alumnosOcupados) throw error;
            res.status(409).json({ error: alumnosOcupados.message });
        }
    });

    router.post('/inscripcion-clase', async (req, res) => {
        const cuenta = await obtenerCuenta(req);
        if (!cuenta) {
            res.status(401).json({ error: 'Inicia sesión con Google para unirte a una clase.' });
            return;
        }
        if (cuenta.admin) {
            res.status(403).json({ error: 'Usa una cuenta de alumno o profesor para unirte a una clase.' });
            return;
        }

        // Los perfiles de demo ya tienen una clase de prueba; no pueden acceder a clases reales.
        if (cuenta.demo) {
            res.status(403).json({ error: 'La cuenta de demostración ya tiene una clase de prueba.' });
            return;
        }

        const codigo = typeof req.body?.codigo === 'string' ? req.body.codigo.trim() : '';
        if (!codigo) {
            res.status(400).json({ error: 'Introduce tu código de clase.' });
            return;
        }

        const buscarClases = (valor: string) => prisma.classe.findMany({
            where: { OR: [{ codi_alumne: valor }, { codi_professor: valor }] },
            select: { id: true, codi_alumne: true, codi_professor: true, creadora: { select: { google_id: true } } }
        });

        let codigoBuscado = codigo;
        let clases = await buscarClases(codigoBuscado);
        if (clases.length === 0 && codigo !== codigo.toUpperCase()) {
            codigoBuscado = codigo.toUpperCase();
            clases = await buscarClases(codigoBuscado);
        }

        if (clases.length === 0) {
            res.status(404).json({ error: 'Ese código no corresponde a ninguna clase.' });
            return;
        }

        const [clase] = clases;
        if (esDemo(clase.creadora.google_id)) {
            res.status(404).json({ error: 'Ese código no corresponde a ninguna clase.' });
            return;
        }
        const codigoProfesor = clase.codi_professor === codigoBuscado;
        if (clases.length > 1 || (codigoProfesor && clase.codi_alumne === codigoBuscado)) {
            res.status(409).json({ error: 'Ese código identifica más de un acceso. Pide al administrador que lo revise.' });
            return;
        }

        try {
            const vinculada = await prisma.$transaction(async tx => {
                // Ambos códigos bloquean la misma cuenta para evitar dos altas simultáneas.
                const [usuario] = await tx.$queryRaw<{ classe_id: number | null }[]>`
                    SELECT classe_id FROM public.usuari WHERE id = ${cuenta.id} FOR UPDATE
                `;
                if (!usuario || usuario.classe_id !== null) return 'otraClase';

                const impartida = await tx.classe.findFirst({
                    where: { professor_id: cuenta.id },
                    select: { id: true }
                });
                if (impartida) return 'otraClase';

                if (!codigoProfesor) {
                    await tx.usuari.update({
                        where: { id: cuenta.id },
                        data: { classe_id: clase.id }
                    });
                    return 'alumno';
                }

                const resultado = await tx.classe.updateMany({
                    where: {
                        id: clase.id,
                        OR: [{ professor_id: null }, { professor_id: cuenta.id }]
                    },
                    data: { professor_id: cuenta.id }
                });
                if (resultado.count === 0) return 'ocupada';

                const nombreRol = { nom: 'profesor' };
                await tx.rol.createMany({ data: nombreRol, skipDuplicates: true });
                const rolProfesor = await tx.rol.findUniqueOrThrow({ where: nombreRol });
                const asignacion = { usuari_id: cuenta.id, rol_id: rolProfesor.id };
                await tx.usuari_rol.createMany({ data: asignacion, skipDuplicates: true });
                return 'profesor';
            });

            if (vinculada === 'otraClase') {
                res.status(409).json({ error: 'Ya tienes una clase vinculada.' });
                return;
            }
            if (vinculada === 'ocupada') {
                res.status(409).json({ error: 'La clase ya tiene otro profesor o ya no existe.' });
                return;
            }

            res.json({ rol: vinculada });
        } catch (error) {
            // La clase pudo eliminarse entre la búsqueda del código y la inscripción.
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
                res.status(404).json({ error: 'Ese código no corresponde a ninguna clase.' });
                return;
            }
            throw error;
        }
    });
}
