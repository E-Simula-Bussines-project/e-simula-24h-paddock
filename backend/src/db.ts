import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";

// Los imports se ejecutan antes que el resto de server.ts,
// así que cargamos backend/.env aquí para tener DATABASE_URL.
if (existsSync(".env")) loadEnvFile(".env");

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Falta configurar DATABASE_URL en .env");
}

// Un único cliente Prisma para todo el backend.
export const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString })
});
