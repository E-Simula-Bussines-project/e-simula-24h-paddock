import express from "express";
import { loadEnvFile } from "node:process";

// Carga la configuración privada de backend/.env
loadEnvFile(".env");

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Bienvenido al Backend de E-SIMULA");
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Backend de E-SIMULA funcionando"
  });
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
