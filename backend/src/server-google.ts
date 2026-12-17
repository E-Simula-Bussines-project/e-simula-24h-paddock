import express from 'express';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { authGoogle } from './auth-google.js';

// La ruta se calcula desde el archivo para servir el frontend al ejecutar este servidor desde backend.
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const envBackend = join(raiz, 'backend', '.env');
const envRaiz = join(raiz, '.env');
if (existsSync(envBackend)) loadEnvFile(envBackend);
if (existsSync(envRaiz)) loadEnvFile(envRaiz);
const clientId = process.env.GOOGLE_CLIENT_ID;
if (!clientId || !clientId.endsWith('.apps.googleusercontent.com')) {
    throw new Error('Configura GOOGLE_CLIENT_ID en backend/.env o en .env de la raíz.');
}
const port = Number(process.env.PORT ?? 3000);
const origin = process.env.APP_ORIGIN || `http://localhost:${port}`;
const host = process.env.HOST || process.env.IP || 'localhost';
const app = express();
app.use(express.json({ limit: '16kb' }));
const auth = authGoogle(clientId, origin);
app.use('/api/auth', auth.router);
app.use(auth.protegerPantallas);
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/', (_req, res) => res.redirect('/pages/login.html'));
app.get('/js/pwa.js', (_req, res) => res.type('application/javascript').send(''));
app.get('/sw.js', (_req, res) => res.type('application/javascript').send(`self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',event=>event.waitUntil(self.registration.unregister()));`));
// Se publican solo las carpetas necesarias para el frontend.
for (const carpeta of ['assets', 'icons', 'css', 'js', 'pages']) {
    app.use('/' + carpeta, express.static(join(raiz, carpeta), { dotfiles: 'deny', index: false, redirect: false }));
}
for (const archivo of ['index.html', 'manifest.webmanifest']) {
    app.get('/' + archivo, (_req, res) => res.sendFile(join(raiz, archivo)));
}
app.listen(port, host, () => console.log(`E-SIMULA: ${origin}/pages/login.html`));
