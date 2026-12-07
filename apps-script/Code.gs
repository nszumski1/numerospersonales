/**
 * Finanzas — endpoint de solo lectura para el dashboard.
 * Lee "Cuentas 2025-2026" y "Presupuesto" y devuelve JSON.
 * Requiere el token guardado en Propiedades del script (clave: TOKEN).
 */

const HOJA_CUENTAS = 'Cuentas 2025-2026';
const HOJA_PRESUPUESTO = 'Presupuesto';

// Índices de columna (0 = A) en "Cuentas 2025-2026"
const COL = {
  fecha: 0,       // A
  cobee: 2,       // C
  revolut: 4,     // E
  revolutInv: 5,  // F
  santander: 6,   // G
  wise: 7,        // H
  trInv: 8,       // I
  trCuenta: 9,    // J
  deudaTdc: 11,   // L
  notas: 17       // R
};

function doGet(e) {
  const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
  if (!token || !e || !e.parameter || e.parameter.token !== token) {
    return json_({ error: 'unauthorized' });
  }
  try {
    return json_({
      actualizado: new Date().toISOString(),
      cuentas: leerCuentas_(),
      presupuesto: leerPresupuesto_()
    });
  } catch (err) {
    return json_({ error: 'read_failed', detalle: String(err) });
  }
}

function leerCuentas_() {
  const hoja = SpreadsheetApp.getActive().getSheetByName(HOJA_CUENTAS);
  const valores = hoja.getRange(2, 1, hoja.getLastRow() - 1, 18).getValues();
  const tz = Session.getScriptTimeZone();
  const num = (v) => (v === '' || v === null || isNaN(Number(v))) ? null : Number(v);

  return valores
    // Ignora filas vacías y separadores (p. ej. "2026"): solo filas con fecha real
    .filter((r) => r[COL.fecha] instanceof Date)
    .map((r) => ({
      fecha: Utilities.formatDate(r[COL.fecha], tz, 'yyyy-MM-dd'),
      cobee: num(r[COL.cobee]),
      revolut: num(r[COL.revolut]),
      revolutInv: num(r[COL.revolutInv]),
      santander: num(r[COL.santander]),
      wise: num(r[COL.wise]),
      trInv: num(r[COL.trInv]),
      trCuenta: num(r[COL.trCuenta]),
      deudaTdc: num(r[COL.deudaTdc]),
      notas: String(r[COL.notas] || '').trim()
    }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function leerPresupuesto_() {
  const hoja = SpreadsheetApp.getActive().getSheetByName(HOJA_PRESUPUESTO);
  if (!hoja) return null;
  const valores = hoja.getRange(1, 1, hoja.getLastRow(), 2).getValues();
  let salario = null;
  const fijos = [];
  let enFijos = false;

  valores.forEach(([concepto, monto]) => {
    const c = String(concepto || '').trim();
    if (!c) return;
    const lc = c.toLowerCase();
    if (lc === 'salario') { salario = Number(monto) || 0; return; }
    if (lc === 'gastos fijos') { enFijos = true; return; }
    if (lc.startsWith('total')) { enFijos = false; return; }
    if (enFijos && monto !== '') fijos.push({ concepto: c, monto: Number(monto) || 0 });
  });

  return { salario, fijos };
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Ejecuta esta función UNA vez desde el editor para generar y guardar el token. */
function generarToken() {
  const t = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('TOKEN', t);
  Logger.log('Tu token (cópialo, solo se muestra aquí): ' + t);
}
