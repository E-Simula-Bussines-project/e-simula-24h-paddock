import express from "express";
import { loadEnvFile } from "node:process";
import { pool } from "./database.js";

// Carga la configuración privada de backend/.env
loadEnvFile(".env");

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());


// Comprobació del backend
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Backend de E-SIMULA funcionant"
  });
});

// Obtener centros desde PostgreSQL.
app.get("/api/centres", async (_req, res) => {
  try {
    const resultado = await pool.query(
      "SELECT id, nom FROM public.centre ORDER BY id"
    );

    res.json(resultado.rows);
  } catch (error) {
    console.error("Error consultant centres:", error);

    res.status(500).json({
      error: "Error al consultar els centres"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
