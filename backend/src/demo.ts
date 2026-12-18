import { randomBytes } from 'node:crypto';
import { prisma } from './db.js';

export const rolesDemo = ['alumno', 'profesor', 'admin'] as const;
export type RolDemo = typeof rolesDemo[number];
export const esDemo = (identificador: string | null) => identificador?.startsWith('demo:') === true;

// Solo se ejecuta tras verificar el código privado de demostración.
export async function prepararDemo(rol: RolDemo) {
    return prisma.$transaction(async tx => {
        // Evita duplicar la clase si dos visitantes inician la demo a la vez.
        await tx.$queryRaw`SELECT 1::int AS bloqueo FROM pg_advisory_xact_lock(240001)`;
        const centros = await tx.centre.findMany({ take: 2, select: { id: true } });
        if (centros.length !== 1) throw new Error('Configura primero un centro.');

        const usuarios = [
            { google_id: 'demo:admin', nom: 'Administrador demo', correu: 'admin@esimula.invalid' },
            { google_id: 'demo:profesor', nom: 'Profesor demo', correu: 'profesor@esimula.invalid' },
            ...Array.from({ length: 6 }, (_, i) => ({
                google_id: i === 0 ? 'demo:alumno' : 'demo:alumno-' + (i + 1),
                nom: 'Alumno demo ' + (i + 1),
                correu: 'alumno' + (i + 1) + '@esimula.invalid'
            }))
        ];
        for (const usuario of usuarios) {
            await tx.usuari.upsert({
                where: { google_id: usuario.google_id },
                create: usuario,
                update: {}
            });
        }
        const admin = await tx.usuari.findUniqueOrThrow({ where: { google_id: 'demo:admin' } });
        const profesor = await tx.usuari.findUniqueOrThrow({ where: { google_id: 'demo:profesor' } });
        for (const [usuario, nombre] of [[admin, 'admin'], [profesor, 'profesor']] as const) {
            const rol = await tx.rol.upsert({ where: { nom: nombre }, create: { nom: nombre }, update: {} });
            await tx.usuari_rol.upsert({
                where: { usuari_id_rol_id: { usuari_id: usuario.id, rol_id: rol.id } },
                create: { usuari_id: usuario.id, rol_id: rol.id },
                update: {}
            });
        }

        let clase = await tx.classe.findFirst({
            where: { creada_per: admin.id, nom: 'Clase de demostración' },
            orderBy: { id: 'asc' }
        });
        if (!clase) {
            const generarCodigo = () => randomBytes(8).toString('hex').slice(0, 6).toUpperCase();
            clase = await tx.classe.create({
                data: {
                    nom: 'Clase de demostración', centre_id: centros[0].id,
                    creada_per: admin.id, professor_id: profesor.id,
                    codi_alumne: generarCodigo(), codi_professor: generarCodigo()
                }
            });
        }
        if (clase.professor_id !== profesor.id) throw new Error('La clase demo tiene otro profesor.');
        const asignados = await tx.usuari.findMany({
            where: { google_id: { in: usuarios.slice(2).map(u => u.google_id) } },
            select: { id: true, classe_id: true }
        });
        if (asignados.some(u => u.classe_id !== null && u.classe_id !== clase.id)) {
            throw new Error('Hay alumnos demo vinculados a otra clase.');
        }
        await tx.usuari.updateMany({
            where: { id: { in: asignados.map(u => u.id) }, classe_id: null },
            data: { classe_id: clase.id }
        });
        return tx.usuari.findUniqueOrThrow({ where: { google_id: 'demo:' + rol } });
    }, { timeout: 15_000 });
}
