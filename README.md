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

## Estructura

- `index.html` y `pages/`: pantallas del simulador y login.
- `css/`: estilos y diseno.
- `ts/`: fuentes TypeScript; `motor-cliente.ts` integra el motor de demostracion recibido, pendiente de tipar completamente.
- `js/`: JavaScript compilado para GitHub Pages, además de los rediseños escritos directamente en JavaScript (`inicio.js` y `estrategia.js`).
- `tests/`: pruebas del motor (`npm test`).
- `assets/`, `icons/`, `sw.js`, `manifest.webmanifest`: recursos y PWA.

## Alcance

12 rondas, tres carreras, equipos automaticos, calculos economicos, contabilidad e impuestos, siete indices, clasificacion deportiva, emisiones de carrera y exportacion CSV/XLSX. Datos locales y roles de demostracion, sin autenticacion real ni base de datos. Los restantes bloques requieren las especificaciones del cliente. Consultar [README-INTEGRACION.md](README-INTEGRACION.md) para las pruebas y limitaciones.
