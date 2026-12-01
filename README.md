# E-SIMULA 24H Paddock

Mockup HTML, CSS y TypeScript adaptado a la documentación del cliente del 30/11/2026 (Bloque 0 Inicio, Bloque 1 Información, menú completo y prototipo HTML). Conserva el tema oscuro, acento rojo, tarjetas, perfiles y paneles de profesor y administrador del proyecto anterior. Sin backend ni base de datos.

Web: https://e-simula-bussines-project.github.io/e-simula-24h-paddock/

## Ejecutar

```bash
npm install
npm run build
python3 -m http.server 8080
```

Abrir http://localhost:8080/. Usuarios: `alumno`, `profesor`, `admin`. Contraseña de prueba: `1234`.

## Adaptación del mockup

- Calendario de 12 rondas y 3 carreras de los documentos nuevos; pendiente confirmar la discrepancia con las 18 rondas de la guía anterior y las posibles variantes de 7/9 rondas.
- Logos oficiales y menú de los bloques 0 a 12, Inicio, siete índices, estados de decisión, ayuda y avisos de prueba. Se mantiene una clasificación general, como se acordó para el alumno; la guía nueva describe más clasificaciones.
- Información: selector de ronda publicada, cuatro grupos y trece pestañas A–M. Balance, resultados, flujos y diario de ejemplo coherentes entre sí; ratios calculados sobre estos ejemplos. Exportación CSV de la tabla visible.
- Formularios de demostración basados en las opciones del prototipo del cliente, con guardado local y validación de decisiones obligatorias antes del cierre. Los formularios no implementan todas las decisiones definitivas de los departamentos.
- Profesor: inicio, fecha y hora límite peninsular española, avance de ronda y reapertura de Grupo Alfa. Otros equipos, valoraciones y cierre son simulados. Administración y recursos humanos conservan sus pantallas anteriores.

- Cabecera de competición con fotografía nocturna integrada y logo transparente; navegación y controles adaptados a pantallas táctiles. El acceso publicado utiliza solo el formulario de prueba.

## Estructura

- `index.html`: Inicio y navegación de los bloques del alumno.
- `pages/`: login, perfil, profesor, administración y RRHH; el enlace anterior a situación financiera redirige al bloque Información.
- `css/`: tema y estilos anteriores, `cliente.css` para la nueva maqueta.
- `ts/`: código fuente. `cliente.ts` contiene Inicio, Información y formularios preliminares. `rondas.ts` interpreta plazos en hora peninsular española. `perfil.ts` conserva profesor, admin y perfil.
- `js/`: JavaScript compilado por TypeScript, necesario en GitHub Pages.
- `assets/`: imágenes y logos oficiales del cliente; `sw.js` y `manifest.webmanifest`: PWA.

## Pendiente antes de una versión real

Motor de cálculo conjunto, contabilidad a partir de asientos reales (incluidos impuestos), backend y PostgreSQL, permisos reales, sincronización multiusuario, gestión de mercados, emisión obligatoria y repetición de carreras, cierre automático con valores por defecto, catálogo de avisos y parámetros administrables, informes y exportaciones completas. Los valores provisionales no deben utilizarse como resultados reales de una partida.
