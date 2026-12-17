import { prisma } from "./db.js";

// Comprueba que el backend puede hablar con PostgreSQL a través de Prisma.
async function comprobarConexion() {
  try {
    console.log("Conectando con PostgreSQL...");

    // Primero se comprueba la conexión. Después se consulta si las tablas de roles y usuarios están disponibles.
    const [resultado] = await prisma.$queryRaw<
      { database: string; fecha: Date }[]
    >`SELECT current_database() AS database, NOW() AS fecha`;

    // Si esto funciona, el cliente generado coincide con las tablas reales.
    const roles = await prisma.rol.count();
    const usuarios = await prisma.usuari.count();

    console.log("Conexión con PostgreSQL correcta");
    console.log("Base de datos:", resultado?.database);
    console.log("Fecha del servidor:", resultado?.fecha);
    console.log(`Roles: ${roles} · Usuarios: ${usuarios}`);
  } catch (error) {
    console.error("No se ha podido conectar con PostgreSQL.");

    if (error instanceof Error) {
      console.error(error.message);
    }

    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

await comprobarConexion();
