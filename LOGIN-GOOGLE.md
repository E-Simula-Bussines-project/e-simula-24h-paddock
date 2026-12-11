# Login de Google — E-SIMULA (prueba local)

Disponible en feat/login-google. No reemplaza server.ts, package.json, ni el trabajo de tu compañero. No contiene credenciales.

## 1. Configuración de Google

En Google Cloud, en el cliente OAuth de tipo aplicación web que ya creaste, añade `http://localhost:3000` a los orígenes autorizados de JavaScript. No es una URI de redirección: se usa el botón oficial con callback. Si la aplicación está en modo pruebas, autoriza tu cuenta como usuario de prueba cuando sea necesario.

En tu `.env` de la raíz o `backend/.env` añade (sin borrar lo que ya tienes):

```dotenv
GOOGLE_CLIENT_ID=TU_ID_REAL.apps.googleusercontent.com
PORT=3000
```

No hace falta el secreto de cliente para esta integración. Si ya tienes el ID configurado, reutilízalo. Comprueba que .env y backend/.env están ignorados por Git. No pegues secretos en archivos HTML o TS del frontend.

## 2. Ejecutar

Desde la raíz del proyecto (Node.js 22 recomendado):

```sh
npm install
npm run build
cd backend
```

Si todavía no tienes `backend/package.json`, ejecuta:

```sh
npm init -y
npm pkg set type=module
```

En cualquier caso:

```sh
npm install express google-auth-library
npm install -D tsx typescript @types/express @types/node
npx tsx src/server-google.ts
```

Abre `http://localhost:3000/pages/login.html` (no el puerto 8000, ni GitHub Pages). Si utilizas otro puerto, cambia PORT y el origen de Google Cloud juntos. El servidor de prueba escucha solo en localhost. No uses python -m http.server sobre la raíz si contiene .env o backend/.env.

## 3. Qué hace

- El botón de Google devuelve un ID token. Express lo verifica mediante la biblioteca oficial de Google, con audience, nonce de un solo uso, correo verificado y origen del POST.
- Crea una cookie HttpOnly de sesión de una hora. La identidad se recupera con GET /api/auth/me; POST /api/auth/logout invalida la sesión.
- El login auténtico abre una pantalla temporal con nombre, correo y foto de Google. Desde allí hay un botón separado para abrir el simulador de demostración, que sigue usando datos ficticios y roles locales. La sesión de Google se cierra desde Mi cuenta.
- El rol provisional es alumno y no se acepta ningún rol enviado por el navegador. No se asignan profesores o administradores todavía.
- El servidor de prueba sirve solo los directorios estáticos necesarios, no la raíz entera ni el backend. No registra la PWA para evitar que una respuesta autenticada se quede en caché.

## 4. Qué falta para el MVP

Integrar authGoogle en el server.ts de tu compañero, consultar/crear el usuario con Prisma usando googleId (sub) como identidad única, obtener el rol real de PostgreSQL, asociar centros y clases, persistir las sesiones y aplicar permisos a todas las futuras rutas de datos. Para producción, HTTPS, cookies Secure, límites de peticiones, política de acceso y almacenamiento de sesiones persistente. El servidor de prueba no es un despliegue de producción. No contiene datos reales en el motor ni protege el simulador ficticio como si fuera el MVP.

Validación hecha en la versión local del ZIP: TypeScript de frontend compilado; rutas del backend comprobadas con un verificador de Google simulado. No se ha ejecutado una autenticación real con Google ni compilado el backend contra sus dependencias instaladas. Para ello es necesario usar tu propio cliente OAuth y servidor local.
