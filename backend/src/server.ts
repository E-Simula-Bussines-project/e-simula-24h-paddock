import express from "express";
import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";

import { authGoogle } from "./auth-google.js";
import { prisma } from "./db.js";


// 1. CONFIGURACIÓN DEL PROYECTO
// Ruta principal del repositorio E-SIMULA.
const raiz = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../.."
);

// Variables privadas del backend.
const envBackend = join(raiz, "backend", ".env");
const envRaiz = join(raiz, ".env");

if (existsSync(envBackend)) {
  loadEnvFile(envBackend);
}

if (existsSync(envRaiz)) {
  loadEnvFile(envRaiz);
}

// Configuración del servidor.
const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST || process.env.IP || "localhost";
const ORIGIN =
  process.env.APP_ORIGIN || `http://localhost:${PORT}`;

// Configuración de Google.
const googleClientId = process.env.GOOGLE_CLIENT_ID;

if (
  !googleClientId ||
  !googleClientId.endsWith(".apps.googleusercontent.com")
) {
  throw new Error(
    "Falta configurar GOOGLE_CLIENT_ID en .env"
  );
}


// 2. INICIALIZACIÓN DE EXPRESS

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));


// 3. AUTENTICACIÓN CON GOOGLE

// Las rutas de Google y la comprobación de acceso comparten la misma sesión.
const auth = authGoogle(googleClientId, ORIGIN);
app.use("/api/auth", auth.router);
app.use(auth.protegerPantallas);


// 4. API DEL BACKEND

// Comprobar funcionamiento.
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Backend de E-SIMULA funcionant"
  });
});

// Obtener centros educativos de PostgreSQL.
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

// 5. FRONTEND DE E-SIMULA
// Abrir el login desde la dirección principal.
app.get("/", (_req, res) => {
  res.redirect("/pages/login.html");
});

// Comportamiento temporal del Service Worker.
app.get("/js/pwa.js", (_req, res) => {
  res.type("application/javascript").send("");
});

app.get("/sw.js", (_req, res) => {
  res.type("application/javascript").send(
    "self.addEventListener('install',()=>self.skipWaiting());" +
    "self.addEventListener('activate',event=>" +
    "event.waitUntil(self.registration.unregister()));"
  );
});

// Publicar los recursos existentes del frontend.
for (const carpeta of [
  "assets",
  "icons",
  "css",
  "js",
  "pages"
]) {
  app.use(
    "/" + carpeta,
    express.static(join(raiz, carpeta), {
      dotfiles: "deny",
      index: false,
      redirect: false
    })
  );
}

// Archivos que están en la raíz.
for (const archivo of [
  "index.html",
  "manifest.webmanifest"
]) {
  app.get("/" + archivo, (_req, res) => {
    res.sendFile(join(raiz, archivo));
  });
}


// 6. INICIAR SERVIDOR


app.listen(PORT, HOST, () => {
  console.log("Servidor E-SIMULA iniciat");
  console.log(`Frontend: ${ORIGIN}/pages/login.html`);
  console.log(`API: ${ORIGIN}/api/health`);
  console.log(`Centres: ${ORIGIN}/api/centres`);
});
