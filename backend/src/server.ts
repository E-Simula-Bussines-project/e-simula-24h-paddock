import express from "express";
import { loadEnvFile } from "node:process";
import { prisma } from "./db.js";

// Carga la configuració privada de backend/.env
loadEnvFile(".env");

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Benvingut al Backend de E-SIMULA");
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Backend de E-SIMULA funcionant"
  });
});

// GET api/centres per consultar tots els centres de PostgreSQL
// Esta ruta de prueba devuelve el identificador y el nombre de cada centro.
app.get("/api/centres", async (_req, res) => {
  try {
    const centres = await prisma.centre.findMany({
      select: {
        id: true,
        nom: true
      },
      orderBy: {
        id: "asc"
      }
    });
    res.status(200).json(centres);

  } catch (error) {
    console.error(
      "Error al consultar els centres:",
      error
    );

    res.status(500).json({
      error: "No s'han pogut consultar els centres"
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor iniciat en http://localhost:${PORT}`);
});
