import { loadEnvFile} from "node:process";
import pg from "pg";

// Leer la configuración privada.
loadEnvFile(".env");

const { Client } = pg;

// Comprobar todos los datos de conexión a la base de datos
const requiredVariables = [
  "PGHOST",
  "PGPORT",
  "PGDATABASE",
  "PGUSER",
  "PGPASSWORD"
];

for (const variable of requiredVariables) {
  if (!process.env[variable]) {
    throw new Error(`Falta configurar ${variable} en .env`);
  }
}

// Crear el cliente PostgreSQL.
const client = new Client({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,

  // Solicitar una conexión cifrada y verificar el certificado.
  ssl: {
    rejectUnauthorized: true
  },

  connectionTimeoutMillis: 10000
});

async function comprobarConexion() {
  let conectado = false;

  try {
    console.log("Conectando con PostgreSQL...");

    await client.connect();
    conectado = true;

    const resultado = await client.query(
      "SELECT current_database() AS database, NOW() AS fecha"
    );

    console.log("Conexión con PostgreSQL correcta");
    console.log("Base de datos:", resultado.rows[0].database);
    console.log("Fecha del servidor:", resultado.rows[0].fecha);
  } catch (error) {
    console.error("No se ha podido conectar con PostgreSQL.");

    if (error instanceof Error) {
      console.error(error.message);
    }

    process.exitCode = 1;
  } finally {
    if (conectado) {
      await client.end();
    }
  }
}

comprobarConexion();