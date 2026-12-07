# Números personales: dashboard de finanzas

Dashboard personal, de solo lectura, para ver en móvil y escritorio el estado de mis cuentas bancarias. Los datos vienen de un Google Sheets que actualizo a mano.

## Arquitectura (decidida, no cambiar sin consultarme)
- **Fuente de verdad:** Google Sheets "Números personales". La sincronización va en un solo sentido: Sheets → dashboard. El dashboard nunca escribe.
- **Backend:** Google Apps Script (`apps-script/Code.gs`) desplegado como aplicación web. Devuelve JSON y exige `?token=`. El token vive en las Propiedades del script (clave `TOKEN`) y se genera con `generarToken()`.
- **Frontend:** estático (HTML + CSS + JS vanilla, sin build), alojado en **GitHub Pages**. Chart.js va incluido en `vendor/`, sin CDN.
- **Acceso:** la primera vez se pide la URL `/exec` y el token, y se guardan en `localStorage`. La página no contiene datos. Lleva `noindex` y `robots.txt`.
- **Actualización:** pide los datos al abrir la página, al volver a la pestaña (`visibilitychange`) y con el botón de refrescar. Muestra primero la última respuesta guardada y luego la actualiza.

## Seguridad (obligatorio)
- El repo es público: **nunca** commitear datos reales, tokens, URLs `/exec`, capturas con importes ni JSON de prueba con datos reales. Para pruebas, usa datos inventados.
- No exponer importes en URLs ni en logs.

## Modelo de datos
Hoja "Cuentas 2025-2026": una fila por fecha (snapshot de saldos). Hay filas vacías y separadores de año (p. ej. "2026") que se filtran. Columnas:
A Fecha · C Cobee · E Revolut Cuenta · F Revolut Inversión · G Santander · H Wise · I TR Inversión · J TR Cuenta · L Deuda TDC · R Notas.
La columna "Diferencia diaria" del Sheets **no se usa**: el dashboard calcula todo a partir de los saldos.

Hoja "Presupuesto": columnas A (concepto) / B (monto). La fila "Salario" y el bloque entre "Gastos fijos" y "Total…". **Oculta en la v1** (`SHOW_BUDGET = false`): el Apps Script la sigue leyendo, pero el dashboard no la muestra.

## Reglas de negocio
| Concepto | Definición |
|---|---|
| Liquidez | Revolut Cuenta + Revolut Inversión + Santander + Wise (Revolut Inversión es liquidez: genera intereses pero la uso a diario) |
| Desglose de liquidez | Revolut (Cuenta + Inversión) · Santander · Wise |
| Inversión | TR Inversión (ETFs y acciones) |
| Ahorro | TR Cuenta |
| Total | Liquidez + Inversión + Ahorro |
| Deuda TDC | **Informativa, NO resta del total.** Se muestra como "Pendiente tarjeta" bajo el total |
| Cobee | No suma. Solo se muestra si su saldo es distinto de 0 (ahora no tengo retribución flexible) |
| Variación 30 días | Valor actual frente al último snapshot con fecha ≤ (último − 30 días) |
| Movimientos | Las notas de la fila N explican el cambio de liquidez entre la fila N y la N+1 |
| Variación mensual | Total al cierre del mes − total al cierre del mes anterior |
| Mes extraordinario | Automático: |variación| > 4 × la mediana de |variación| de los meses cerrados (mín. 1.000 € y 4 meses de historial). Constantes `EXTRA_*` en `index.html`. Se dibuja con trama y flecha, no define la escala del eje, no cuenta en la media de 6 meses y se lista bajo el gráfico |

Moneda: solo EUR, en formato `es-ES` con separador de miles siempre (`useGrouping:'always'`).

## Línea gráfica
Dark UI con acento lima, inspirada en dashboards fintech:
- Tokens en `:root`: `--bg #0E0F11`, `--surface #1A1C1F`, `--surface-2 #232629`, `--border #2A2D31`, `--text #F4F5F6`, `--text-2 #A3A8AE`, `--text-3 #6B7077`, `--accent #C6F432`, `--accent-2 #7FB52A`, `--neg #F2766B`.
- Tipografía Inter con números tabulares. Radio 20px en las cards. Segmented controls y botones en forma de píldora.
- Card "Total" destacada con fondo lima. El resto, sobre `--surface`.
- Responsive: 3 columnas (Total | Liquidez | Inversión y Ahorro apiladas) en escritorio, 2 en tablet, 1 en móvil (≤560px).
- Accesibilidad: foco visible, `aria-label` en los botones de icono, `prefers-reduced-motion`, contraste AA.
- Modo privado (icono de ojo): difumina `.money` (importes) y `.priv` (lo que delata importes sin serlo: porcentajes, flechas de tendencia, barras de proporción, donut y notas de movimientos). Todo dato nuevo sensible debe llevar una de las dos clases.

## Cómo trabajar conmigo
- Soy Product & Systems Designer. Háblame en español (de Venezuela), de forma directa y técnica.
- Antes de cambios grandes, propón un plan corto. Cuestiona mis ideas si ves problemas.
- Verifica los cambios visualmente en 1440px, 900px y 390px antes de darlos por terminados.
- Commits pequeños, con mensajes en español.

## Backlog
- [x] Desplegar en GitHub Pages y conectar el Apps Script real (publicado bajo el dominio del portfolio, opción A: la URL no es secreta, la protección es el token)
- [x] Variación mensual: el ingreso extraordinario aplastaba la escala → se marca como mes extraordinario (ver Reglas de negocio)
- [ ] Presupuesto: separar "Gastos fijos" de "Aportes a ahorro/inversión" (hoy TR Cuenta y TR Inversión cuentan como gasto) antes de volver a mostrarlo
- [ ] v2: "Añadir snapshot" desde el móvil (solo agregar filas, nunca editar). Requiere repensar la seguridad del endpoint
