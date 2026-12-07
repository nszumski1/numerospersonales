# Finanzas — dashboard personal

Dashboard de solo lectura alimentado por el Google Sheets "Números personales".
La página **no contiene datos**: los pide al Apps Script con un token que solo vive en tus dispositivos.

## 1. Apps Script (5 min)

1. Abre el Sheets → **Extensiones → Apps Script**.
2. Borra el contenido de `Código.gs` y pega `apps-script/Code.gs`. Guarda.
3. En el desplegable de funciones elige **`generarToken`** → **Ejecutar**. Acepta los permisos.
   Abre **Registro de ejecución** y copia el token (guárdalo en tu gestor de contraseñas).
4. **Implementar → Nueva implementación** → tipo **Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**  ← necesario para que el dashboard pueda llamarlo; sin token devuelve `unauthorized`.
5. Copia la URL que termina en `/exec`.

> Si cambias `Code.gs`, usa **Implementar → Gestionar implementaciones → Editar → Nueva versión** para que la URL siga siendo la misma.
> Para revocar el acceso de todos los dispositivos: vuelve a ejecutar `generarToken`.

## 2. GitHub Pages

El repo es [`nszumski1/numerospersonales`](https://github.com/nszumski1/numerospersonales) (público, separado del portfolio). Incluye `apps-script/Code.gs` como referencia versionada: no contiene secretos, el token vive en las Propiedades del script.

1. **Settings → Pages** → Deploy from branch → `main` / root.
2. Quedará en `https://nszumski1.github.io/numerospersonales/` (o `tudominio/numerospersonales/` si el portfolio usa dominio propio).

> El `.gitignore` excluye `capturas/` y todo `*.json` salvo `manifest.json` y `*.example.json`. Nunca subas datos reales.

## 3. Primer uso

Abre la URL, pega la URL `/exec` y el token. En el móvil: **Compartir → Añadir a pantalla de inicio**.

## Desarrollo local (sin Sheets)

`mock-data.example.json` contiene datos **inventados**. Para iterar el diseño sin conectarte al Apps Script:

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000/?mock`. El modo mock solo se activa en `localhost`/`127.0.0.1`, no lee ni escribe el token ni la caché real, y muestra la etiqueta "Prueba". El botón de salir vuelve al modo normal.

## Cómo calcula

| Métrica | Fórmula |
|---|---|
| Liquidez | Revolut Cuenta + Revolut Inversión + Santander + Wise |
| Inversión | TR Inversión |
| Ahorro | TR Cuenta |
| Total | Liquidez + Inversión + Ahorro |
| Pendiente tarjeta | Deuda TDC (informativo, no resta) |
| Movimientos | Notas de una fila + cambio de liquidez hasta la fila siguiente |
| Variación mensual | Total al cierre del mes − total al cierre del mes anterior |

Cobee se muestra solo si tiene saldo y no suma al total.
