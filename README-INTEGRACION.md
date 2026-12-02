# Integración del prototipo del cliente

Prototipo funcional de demostración. Partida de prueba de 12 rondas, dos equipos y bots configurables. Login existente: alumno, profesor, admin; contraseña 1234. El selector de escudería permite probar ambos equipos. El profesor puede avanzar/reabrir y configurar plazos; administrador también parámetros, carreras, puntos y contabilidad.

## Ejecutar

`npm install` y `npm run build`, después `python3 -m http.server 8000`. Abrir `http://localhost:8000/`.

## Alcance

- Motor de prueba del HTML del cliente, con las reglas de ingresos, gastos, contabilidad, IVA, sociedades, índices, bots, posiciones y emisión WebGL, con alternativa de circuito animado en 2D. Se conserva el diseño del proyecto (cabecera oscura, menú plegable, fondo de circuito, logos, login y tarjetas).
- El archivo `ts/motor-cliente.ts` conserva gran parte del JavaScript del cliente con `@ts-nocheck` para una migración posterior a tipos y módulos. No es un motor definitivo de producción.
- Datos locales, no existe autenticación real, API, PostgreSQL ni seguridad real de los pesos. Las pantallas anteriores de gestión visual se conservan como maquetas separadas; no están sincronizadas con la partida.
- Los bloques 2–12 tienen los formularios de prueba del cliente, no las especificaciones completas pendientes. Las versiones 7 y 9 rondas no se implementan porque sus calendarios no están definidos. La duración de emisión por defecto de 2 minutos es la del prototipo del cliente y se puede cambiar. La exportación incluye CSV y XLSX de los estados financieros de rondas publicadas, además de copiar los datos.
- Fuente: `simulador(1).zip` / `Prototipo bloque 1.zip` / `index.html`, y documentación del cliente del 30/11/2026.

## Verificaciones realizadas

- `tsc --noEmit` y comprobación de sintaxis JavaScript. El motor portado del cliente usa temporalmente `@ts-nocheck`; esta comprobación no demuestra tipado completo.
- `node tests/motor.cjs`: cuatro temporadas de 12 rondas, dos equipos y diez bots: normal, pérdidas, inversión/préstamo y beneficios. En cada ronda se verifica balance, libro diario, tesorería y liquidación trimestral. También se genera el contenido de las 13 pestañas de Información y los seis apartados del administrador.
- Vista previa autónoma probada con Chromium: decisiones obligatorias, cierre y avance de ronda, cambio de rol, emisión del test, clasificación y consulta de balance. La emisión 2D funcionó; el contexto WebGL no estaba disponible en el entorno de pruebas, por lo que la vista 3D y el audio físico requieren prueba en un navegador compatible.
- Descarga XLSX comprobada con cuatro hojas (Balance, Pérdidas y ganancias, Flujos de efectivo y Ratios) y CSV. Comprobación de anchura de Información a 1280, 768 y 390 píxeles.
- La clasificación deportiva funciona con el motor recibido. Las clasificaciones empresarial y estratégica muestran indicadores calculados con un orden provisional y la final presenta el reparto 40/40/20 sin inventar una nota completa. Quedan pendientes sus reglas de evaluación definitivas.
- El fichero HTML independiente y el ZIP conservan el login con usuario y contraseña y tres botones de acceso rápido. El selector de rol en la cabecera permite cambiar de vista sin perder la partida. Estos accesos son de demostración, no autenticación real. La partida de prueba comienza en R1 con una nueva clave de almacenamiento local; no migra las decisiones ficticias anteriores. Los iconos de la PWA del ZIP se han reconstruido a partir del logo oficial.
- Se conserva el código de las maquetas anteriores, pero la gestión visual de participantes y el catálogo de trabajadores no están conectados a los cálculos de la partida. Los bloques 2–12 requieren especificación adicional para sus reglas finales.

## Ajustes de acceso y menú

- Restaurado el formulario original con fondo de circuito y accesos rápidos de alumno, profesor y administrador.
- Selector de rol en cabecera, con conservación de la partida.
- Cabecera fija y menú lateral anclado a su altura real, también en móvil.
