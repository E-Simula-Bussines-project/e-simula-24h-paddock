# E-SIMULA 24H Paddock

Prototipo del simulador empresarial de escuderias de resistencia.

Web: https://e-simula-bussines-project.github.io/e-simula-24h-paddock/

Web en Alwaysdata: [https://e-simula.alwaysdata.net](https://e-simula.alwaysdata.net)

## Ejecutar en local

```sh
npm install
npm run build
python3 -m http.server 8000 --bind 127.0.0.1
```

Abrir http://localhost:8000/. Usuarios de prueba: `alumno`, `profesor`, `admin`, con contrasena `1234`. El login incluye accesos rapidos. El selector de la cabecera permite cambiar de rol sin reiniciar la partida.

No introduzcas datos personales reales en el prototipo. No guardes credenciales en el frontend ni publiques archivos `.env`. El servidor estático anterior es solo para el prototipo sin secretos: no lo ejecutes sobre una carpeta que contenga credenciales, incluso dentro de `backend/`.

## Demostración conectada a PostgreSQL

En el servidor Express, además de Google, se puede activar el acceso de demostración.
En el archivo privado `backend/.env` añade:

```dotenv
DEMO_ACCESS_CODE=TU_CODIGO_PRIVADO_DE_AL_MENOS_8_CARACTERES
```

Usa un código aleatorio, con letras y números, distinto de 12345678 y de cualquier contraseña de Google; no lo subas a GitHub.
Reinicia el servidor. La opción de demostración aparecerá en el login: introduce este código y pulsa Alumno, Profesor o Administrador. El código se comparte solo con el cliente autorizado.

Tras el primer acceso válido se crea automáticamente una clase ficticia, un administrador, un profesor y seis alumnos de prueba. Se necesitan el esquema habitual y un único centro configurado. No se modifican las cuentas reales ni se necesita una migración.

El administrador demo solo accede a las clases que ha creado la cuenta de demostración. Las cuentas ficticias ya tienen una clase y no pueden inscribirse en clases reales; las cuentas Google no pueden inscribirse en clases demo. Los cambios de prueba se conservan entre sesiones y son compartidos por quienes reciben el código. Para desactivar la demo, elimina la variable privada y reinicia el servidor.

Comprobaciones antes de entregar: iniciar sesión en los tres perfiles, crear una clase y un equipo, verificar que el admin demo no puede consultar ni eliminar clases reales, probar un código incorrecto, cerrar sesión y confirmar que Google sigue funcionando.

## Estructura

- `index.html` y `pages/`: pantallas del simulador y login.
- `css/`: estilos y diseno.
- `ts/`: fuentes TypeScript; `motor-cliente.ts` integra el motor de demostracion recibido, pendiente de tipar completamente.
- `js/`: JavaScript compilado para GitHub Pages, además de los rediseños escritos directamente en JavaScript (`inicio.js` y `estrategia.js`).
- `tests/`: pruebas del motor (`npm test`).
- `assets/`, `icons/`, `sw.js`, `manifest.webmanifest`: recursos y PWA.

## Alcance

12 rondas, tres carreras, equipos automaticos, calculos economicos, contabilidad e impuestos, siete indices, clasificacion deportiva, emisiones de carrera y exportacion CSV/XLSX. Datos locales y roles de demostracion, sin autenticacion real ni base de datos. Los restantes bloques requieren las especificaciones del cliente. Consultar [README-INTEGRACION.md](README-INTEGRACION.md) para las pruebas y limitaciones.
