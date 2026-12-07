/* ============================================================================
   GESTOR DE TIENDA 3D · Google Apps Script v22
   Plataforma completa (Google Sheets + Mini-App Admin Móvil/PC)
   ----------------------------------------------------------------------------
   NOVEDADES v22 (mantiene TODAS tus funciones anteriores):
   1) Mini-App Admin Web responsive (?page=admin) para móvil y PC:
      - Protegida con clave hasheada en Propiedades del Script (nunca en código)
      - Sin fallo multi-cuenta y guardable en pantalla de inicio como una app
      - Gestiona Dashboard, Pedidos, Productos, Packs, Stock, Finanzas/Gastos,
        InicioWeb, Guías y Publicación a GitHub en 1 toque
   2) Panel lateral de Sheets con navegación rápida entre pestañas + enlace a la app
   3) Packs VERTICALES e ILIMITADOS en 1 sola hoja (Packs):
      - Pon ID/Nombre/Dto/Descripción/Activo en la 1ª fila del pack
      - Añade todos los productos hacia abajo (2, 5, 10, 20…) dejando vacía la izq.
      - Calcula automáticamente Coste, Sin dto y Precio final del pack
      - Migra automáticamente tu hoja Packs v21 (guardando copia de seguridad)
   4) Filamentos con COLOR DINÁMICO (*):
      - Marca con * el filamento (ej: PLA-VERDE*) o los gramos (ej: 45*; 80*)
        que cambian según el color elegido por el cliente (vale para 1 color,
        multicolor parcial y packs con color por pieza)
      - Tanto el correo/PDF de producción del admin como el descuento de stock
        usan el COLOR REAL elegido por el cliente (no el aleatorio de la ficha)
   5) PDFs generados directo desde HTML (sin DriveApp ni archivos temporales):
      - Instantáneos, diseño esmeralda/grafito y no fallan en silencio
      - Resumen de reserva PDF al reservar + Factura simplificada numerada PDF
        (ej. 2026-0001) al pasar a "Pago recibido" (y reenviable en 1 clic)
      - Ficha de producción PDF adjunta en el correo del admin
      - Registra en Notificaciones si cada PDF se adjuntó OK o dio error
   6) Descuento REAL de stock de filamento (con marca para no descontar 2 veces)
   7) Hoja Gastos + Finanzas con Ingresos, Gastos, IVA y Beneficio neto real
   8) Pestañas organizadas por colores lógicos (Control, Ventas, Catálogo,
      Taller, Finanzas y Web/Sistema)
   ============================================================================ */

const ADMIN_EMAIL = 'sesionesocus@gmail.com';
const SHEET_NAME = 'Pedidos';
const NOTIF_SHEET = 'Notificaciones';
const CLIENTES_SHEET = 'Clientes';
const FINANZAS_SHEET = 'Finanzas';
const GASTOS_SHEET = 'Gastos';
const PRODUCTOS_SHEET = 'Productos';
const CATEGORIAS_SHEET = 'Categorias';
const CONFIG_SHEET = 'Config';
const STOCK_SHEET = 'StockFilamento';
const PACKS_SHEET = 'Packs';
const INICIO_SHEET = 'InicioWeb';
const GUIAS_SHEET = 'Guias';
const CASOS_SHEET = 'CasosExito';
const GALERIA_SHEET = 'GaleriaMedida';
const PLANTILLAS_SHEET = 'PlantillasCorreo';
const MERMAS_SHEET = 'Mermas';
const INVENTARIO_SHEET = 'InventariosStock';
const COLECCIONES_SHEET = 'Colecciones';
const DASH_SHEET = 'Dashboard';
const MAX = 5000;

const GITHUB_APPJS_PATH = 'miwebdeimpresion10/app.js';
const GITHUB_PACKSJS_PATH = 'miwebdeimpresion10/packs.js';
const GITHUB_CONTENIDOJS_PATH = 'miwebdeimpresion10/contenido.js';

const THEME = {
  dark: '#0C1F19',
  dark2: '#14382C',
  primary: '#059669',
  primaryHi: '#047857',
  soft: '#E6F7F0',
  border: '#A7F3D0',
  lime: '#BEF264',
  bg: '#F4F7F5',
  ink: '#101916',
  muted: '#4E5E57'
};

const TAB_COLORS = {
  [DASH_SHEET]: '#059669',
  [SHEET_NAME]: '#2563EB',
  [CLIENTES_SHEET]: '#3B82F6',
  [NOTIF_SHEET]: '#60A5FA',
  [PLANTILLAS_SHEET]: '#0284C7',
  [PRODUCTOS_SHEET]: '#7C3AED',
  [CATEGORIAS_SHEET]: '#8B5CF6',
  [PACKS_SHEET]: '#A855F7',
  [STOCK_SHEET]: '#D97706',
  [MERMAS_SHEET]: '#EA580C',
  [INVENTARIO_SHEET]: '#F97316',
  [GASTOS_SHEET]: '#CA8A04',
  [FINANZAS_SHEET]: '#EAB308',
  [INICIO_SHEET]: '#64748B',
  [COLECCIONES_SHEET]: '#EC4899',
  [GUIAS_SHEET]: '#64748B',
  [CASOS_SHEET]: '#475569',
  [GALERIA_SHEET]: '#475569',
  [CONFIG_SHEET]: '#334155'
};

const COL_PEDIDO = {
  FECHA: 1, CODIGO: 2, TIPO: 3, NOMBRE: 4, EMAIL: 5, TELEFONO: 6,
  DIRECCION: 7, ARTICULOS: 8, TOTAL: 9, NOTAS: 10, ESTADO: 11,
  METODO_PAGO: 12, ENTREGA: 13, PUNTO_RECOGIDA: 14,
  NUM_FACTURA: 15, STOCK_DESC: 16, ITEMS_JSON: 17, NOTA_INTERNA: 18
};
const HEADERS_PEDIDO = [
  'Fecha', 'Código', 'Tipo', 'Nombre', 'Email', 'Teléfono',
  'Dirección/Recogida', 'Artículos', 'Total', 'Notas', 'Estado',
  'Método pago', 'Entrega', 'Punto recogida',
  'Nº Factura', 'Stock descontado', 'Items JSON (auto)', 'Nota interna (admin)'
];

const EMPRESA_DEFAULT = {
  nombre: 'Estudio Terra',
  nif: 'TU_NIF_AQUI',
  direccion: 'TU_DIRECCION_AQUI',
  email: 'hola@estudioterra.com',
  web: 'lafabricadeangel.sesionesocus.workers.dev'
};

const ESTADOS = [
  'Reserva recibida',
  'Enlace de pago enviado',
  'Pago recibido',
  'En fabricación',
  'Enviado',
  'Entregado',
  'Cancelado'
];

const MENSAJES_ESTADO = {
  'Reserva recibida': 'Hemos recibido tu reserva. En 24-48 h revisaremos los detalles y te enviaremos los siguientes pasos.',
  'Enlace de pago enviado': 'Te hemos enviado el enlace de pago seguro. En cuanto lo completes, pondremos tu pieza en marcha.',
  'Pago recibido': '¡Pago confirmado! Gracias por confiar en nosotros. Adjuntamos tu factura simplificada y ponemos tu pedido en cola de fabricación.',
  'En fabricación': '¡Buenas noticias! Estamos imprimiendo tu pieza ahora mismo con mucho cuidado.',
  'Enviado': '¡Tu pedido está listo y en camino! Te avisaremos en cuanto puedas recogerlo.',
  'Entregado': '¡Tu pedido ha sido entregado! Esperamos que te encante. Si tienes cualquier duda, responde a este correo.',
  'Cancelado': 'Tu pedido ha sido cancelado. Si crees que es un error o quieres retomarlo, responde a este correo.'
};

const COLORES_ESTADO = {
  'Reserva recibida': { bg: '#FEF3C7', fg: '#92400E' },
  'Enlace de pago enviado': { bg: '#DBEAFE', fg: '#1E40AF' },
  'Pago recibido': { bg: '#D1FAE5', fg: '#065F46' },
  'En fabricación': { bg: '#FED7AA', fg: '#9A3412' },
  'Enviado': { bg: '#E0F2FE', fg: '#075985' },
  'Entregado': { bg: '#BBF7D0', fg: '#065F46' },
  'Cancelado': { bg: '#FEE2E2', fg: '#991B1B' }
};

const PROD_COL = {
  ID: 1, NOMBRE: 2, DESC: 3, CAT: 4, CAT2: 5, COLORES: 6, TALLAS: 7,
  FIL1: 8, GRAMOS1: 9, FIL2: 10, GRAMOS2: 11, FIL3: 12, GRAMOS3: 13, FIL4: 14, GRAMOS4: 15,
  MINUTOS: 16, DURACION: 17, MULT: 18,
  S_COSTE: 19, S_BASE: 20, S_IVA: 21, S_TOTAL: 22,
  M_COSTE: 23, M_BASE: 24, M_IVA: 25, M_TOTAL: 26,
  L_COSTE: 27, L_BASE: 28, L_IVA: 29, L_TOTAL: 30,
  BADGE: 31, DESTACADO: 32, PERSONALIZABLE: 33, ACTIVO: 34
};
const NUM_PROD_COLS = 34;

const PACK_HEADERS = [
  'ID pack', 'Nombre', 'Dto (%)', 'Descripción', 'Activo',
  'Producto (ID)', 'Cantidad', 'Talla fija',
  'Coste pack', 'Sin dto', 'Precio final'
];

const CATEGORIAS_GASTO = [
  'Filamento', 'Repuestos / Boquillas', 'Embalaje', 'Electricidad',
  'Envíos', 'Herramientas', 'Web / Marketing', 'Impuestos / Comisiones', 'Otros'
];

// ============================================================================
// UTILIDADES
// ============================================================================
function str(v) { return (v == null ? '' : String(v)).trim(); }
function num(x) { return parseFloat(String(x == null ? '' : x).replace(/\*/g, '').replace(',', '.')) || 0; }
function r2(x) { return Math.round(x * 100) / 100; }
function splitSemis(raw) { const s = str(raw); return s ? s.split(';').map(x => x.trim()).filter(Boolean) : []; }
function splitCommas(raw) { const s = str(raw); return s ? s.split(',').map(x => x.trim()).filter(Boolean) : []; }
function stripStar(raw) { return str(raw).replace(/\*/g, '').trim(); }
function isDynamicFil(filRaw, gramRaw) {
  return str(filRaw).indexOf('*') >= 0 || str(gramRaw).indexOf('*') >= 0;
}
function normText(s) {
  const from = 'áàäâãéèëêíìïîóòöôõúùüûñç', to = 'aaaaaeeeeiiiiooooouuuunc';
  let out = '';
  const low = str(s).toLowerCase();
  for (let i = 0; i < low.length; i++) {
    const idx = from.indexOf(low[i]);
    out += idx >= 0 ? to[idx] : low[i];
  }
  return out.replace(/\s+/g, ' ').trim();
}
function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function escJs(s) {
  return String(s == null ? '' : s)
    .replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n');
}
function escJsDq(s) {
  return String(s == null ? '' : s)
    .replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}
function safeHttpUrl(u) {
  const s = str(u);
  if (!s) return '';
  return /^https?:\/\/[^\s<>"]+$/i.test(s) ? s : '';
}
function formatEur(n) {
  const val = (typeof n === 'number' && isFinite(n))
    ? n
    : (parseFloat(String(n || 0).replace(',', '.').replace(/[^\d.\-]/g, '')) || 0);
  return val.toFixed(2).replace('.', ',') + ' €';
}
function parseTotal(t) {
  if (typeof t === 'number' && isFinite(t)) return t;
  const n = parseFloat(String(t || 0).replace(',', '.').replace(/[^\d.\-]/g, ''));
  return isFinite(n) ? n : 0;
}
function parseDur(x) {
  if (x === '' || x == null) return 0;
  if (typeof x === 'number') return x;
  const s = String(x).trim().toLowerCase();
  const m = s.match(/^(\d+)\s*(?:h|:)\s*(\d+)?/);
  if (m) return parseInt(m[1], 10) * 60 + (parseInt(m[2], 10) || 0);
  return num(s);
}
function fmtDur(min) {
  if (!min) return '—';
  const h = Math.floor(min / 60), m = Math.round(min % 60);
  return h ? h + ' h' + (m ? ' ' + m + ' min' : '') : m + ' min';
}
function slugify(text) {
  return normText(text).replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
}
function splitTalla(t) {
  const s = str(t), i = s.indexOf(':');
  return i >= 0 ? { label: s.slice(0, i).trim(), dims: s.slice(i + 1).trim() } : { label: s, dims: '' };
}
function applyRounding(val, mode) {
  if (!val || val <= 0) return 0;
  const m = str(mode).toLowerCase();
  if (m === '.50 / .90' || m === 'psicologico') {
    const entero = Math.floor(val), dec = val - entero;
    if (dec <= 0.10 && entero >= 1) return r2(entero - 0.10);
    if (dec <= 0.50) return r2(entero + 0.50);
    return r2(entero + 0.90);
  }
  if (m === '.90') return r2(Math.floor(val) + 0.90);
  if (m === '.50') return r2(Math.ceil(val * 2) / 2);
  if (m === 'entero') return Math.max(1, Math.ceil(val));
  return r2(val);
}
function hasUI() { try { SpreadsheetApp.getUi(); return true; } catch (e) { return false; } }
function showAlert(title, msg) {
  if (hasUI()) { try { SpreadsheetApp.getUi().alert(title, msg, SpreadsheetApp.getUi().ButtonSet.OK); } catch (e) {} }
  Logger.log(title + ' :: ' + msg);
}
function askConfirm(title, msg) {
  if (!hasUI()) return false;
  try { return SpreadsheetApp.getUi().alert(title, msg, SpreadsheetApp.getUi().ButtonSet.YES_NO) === SpreadsheetApp.getUi().Button.YES; } catch (e) { return false; }
}
function fmtDateEs(d, withTime) {
  if (!d) return '';
  try {
    return Utilities.formatDate(new Date(d), Session.getScriptTimeZone(), withTime ? 'dd/MM/yyyy HH:mm' : 'dd/MM/yyyy');
  } catch (e) { return str(d); }
}

// ============================================================================
// SEGURIDAD Y AUTENTICACIÓN DE LA MINI-APP ADMIN
// ============================================================================
function bytesToHex_(bytes) {
  return bytes.map(b => ('0' + ((b < 0 ? b + 256 : b)).toString(16)).slice(-2)).join('');
}
function hashSecret_(plain, salt) {
  let acc = salt + ':' + plain;
  for (let i = 0; i < 600; i++) {
    acc = bytesToHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, acc, Utilities.Charset.UTF_8));
  }
  return acc;
}
function safeEq_(a, b) {
  const sa = String(a || ''), sb = String(b || '');
  if (sa.length !== sb.length || !sa.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}
function isAdminPasswordSet_() {
  const props = PropertiesService.getScriptProperties();
  return !!(str(props.getProperty('ADMIN_PASS_HASH')) || str(props.getProperty('ADMIN_PIN')));
}
function adminAuthStatus() {
  return { configured: isAdminPasswordSet_(), brand: getEmpresa().nombre };
}
function adminSetupPassword(pass) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    if (isAdminPasswordSet_()) throw new Error('La clave ya está configurada. Inicia sesión.');
    const p = str(pass);
    if (p.length < 6) throw new Error('La clave debe tener al menos 6 caracteres.');
    const salt = Utilities.getUuid().replace(/-/g, '');
    const hash = hashSecret_(p, salt);
    PropertiesService.getScriptProperties().setProperties({
      ADMIN_PASS_SALT: salt,
      ADMIN_PASS_HASH: hash
    });
    return { ok: true, token: issueAdminToken_() };
  } finally {
    lock.releaseLock();
  }
}
function adminLogin(pass) {
  const cache = CacheService.getScriptCache();
  const tries = parseInt(cache.get('ADMIN_LOGIN_FAILS') || '0', 10);
  if (tries >= 8) throw new Error('Demasiados intentos. Espera 10 minutos.');

  const p = str(pass);
  if (!p) throw new Error('Introduce tu clave.');
  const props = PropertiesService.getScriptProperties();
  const envPin = str(props.getProperty('ADMIN_PIN'));
  const savedHash = str(props.getProperty('ADMIN_PASS_HASH'));
  const savedSalt = str(props.getProperty('ADMIN_PASS_SALT'));

  let valid = false;
  if (envPin) {
    valid = safeEq_(p, envPin);
  } else if (savedHash && savedSalt) {
    valid = safeEq_(hashSecret_(p, savedSalt), savedHash);
  } else {
    throw new Error('Primero debes crear tu clave de administrador.');
  }

  if (!valid) {
    cache.put('ADMIN_LOGIN_FAILS', String(tries + 1), 600);
    throw new Error('Clave incorrecta.');
  }
  cache.remove('ADMIN_LOGIN_FAILS');
  return { ok: true, token: issueAdminToken_() };
}
function issueAdminToken_() {
  const raw = Utilities.getUuid() + '-' + Utilities.getUuid() + '-' + Date.now();
  const token = bytesToHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8));
  CacheService.getScriptCache().put('ADM_TOK_' + token, '1', 21600); // 6 horas
  return token;
}
function requireAdminToken_(token) {
  const t = str(token);
  if (!t || t.length < 32) throw new Error('SESSION_EXPIRED');
  const ok = CacheService.getScriptCache().get('ADM_TOK_' + t);
  if (ok !== '1') throw new Error('SESSION_EXPIRED');
  return true;
}
function adminLogout(token) {
  const t = str(token);
  if (t) CacheService.getScriptCache().remove('ADM_TOK_' + t);
  return { ok: true };
}
function configurarClaveAdminMenu() {
  if (!hasUI()) return;
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt('🔐 Clave de la Mini-App Admin', 'Escribe la nueva contraseña (mínimo 6 caracteres) para entrar desde el móvil/PC:', ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const p = str(res.getResponseText());
  if (p.length < 6) { showAlert('⚠️ Muy corta', 'Usa al menos 6 caracteres.'); return; }
  const salt = Utilities.getUuid().replace(/-/g, '');
  const hash = hashSecret_(p, salt);
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty('ADMIN_PIN');
  props.setProperties({ ADMIN_PASS_SALT: salt, ADMIN_PASS_HASH: hash });
  showAlert('✅ Clave guardada', 'Tu clave se ha guardado cifrada en las Propiedades del Script.\n\nURL de tu Mini-App:\n' + getAdminAppUrl_());
}
function getAdminAppUrl_() {
  try {
    const u = ScriptApp.getService().getUrl();
    return u ? u + '?page=admin' : '(Implementa primero como Aplicación web)';
  } catch (e) {
    return '(Implementa primero como Aplicación web)';
  }
}

// ============================================================================
// CONFIG Y DATOS DE MARCA
// ============================================================================
function getInicioMap() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(INICIO_SHEET);
  const map = {};
  if (!sh) return map;
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const k = str(rows[i][0]);
    if (k) map[k] = str(rows[i][1]);
  }
  return map;
}
function getEmpresa() {
  const m = getInicioMap();
  return {
    nombre: m['marca_nombre'] || EMPRESA_DEFAULT.nombre,
    nif: m['marca_nif'] || EMPRESA_DEFAULT.nif,
    direccion: m['marca_direccion'] || EMPRESA_DEFAULT.direccion,
    email: m['marca_email'] || EMPRESA_DEFAULT.email,
    web: (m['marca_web'] || EMPRESA_DEFAULT.web).replace(/^https?:\/\//, '').replace(/\/$/, '')
  };
}
function getConfigParams() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = ss.getSheetByName(CONFIG_SHEET);
  const out = {
    costoHora: 5, embalaje: 0.30, bufferIRPF: 0.20, ivaRate: 0.21,
    redondeo: 'Exacto', stockAlerta: 250,
    serieFactura: String(new Date().getFullYear()),
    sigFactura: 1,
    descontarStockAuto: true
  };
  if (!cfg) return out;
  const rows = cfg.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const k = normText(rows[i][0]), v = rows[i][1];
    if (k.includes('hora')) out.costoHora = num(v) || 5;
    else if (k.includes('embalaje')) out.embalaje = num(v);
    else if (k.includes('irpf')) out.bufferIRPF = num(v);
    else if (k.includes('iva')) out.ivaRate = num(v);
    else if (k.includes('redondeo')) out.redondeo = str(v) || 'Exacto';
    else if (k.includes('alerta')) out.stockAlerta = num(v) || 250;
    else if (k.includes('serie factura')) out.serieFactura = str(v) || out.serieFactura;
    else if (k.includes('siguiente') && k.includes('factura')) out.sigFactura = Math.max(1, parseInt(v, 10) || 1);
    else if (k.includes('descontar stock')) out.descontarStockAuto = (v === true || normText(v) === 'si' || normText(v) === 'true');
  }
  return out;
}
function nextInvoiceNumber_() {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const cfg = ss.getSheetByName(CONFIG_SHEET);
    const params = getConfigParams();
    const n = params.sigFactura;
    const code = `${params.serieFactura}-${String(n).padStart(4, '0')}`;
    if (cfg) {
      const rows = cfg.getDataRange().getValues();
      let updated = false;
      for (let i = 1; i < rows.length; i++) {
        const k = normText(rows[i][0]);
        if (k.includes('siguiente') && k.includes('factura')) {
          cfg.getRange(i + 1, 2).setValue(n + 1);
          updated = true;
          break;
        }
      }
      if (!updated) cfg.appendRow(['Siguiente nº factura', n + 1, 'Se incrementa automáticamente']);
    }
    return code;
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// MENÚ Y PANEL LATERAL EN GOOGLE SHEETS (con navegación de pestañas + mini-app)
// ============================================================================
function onOpen() {
  const emp = getEmpresa();
  SpreadsheetApp.getUi()
    .createMenu('⚡ ' + emp.nombre)
    .addItem('🖥️ Abrir Mini-App aquí (ventana grande)', 'abrirMiniAppModal')
    .addItem('🎛️ Abrir panel lateral rápido', 'abrirPanel')
    .addItem('📱 Ver enlace para móvil (URL)', 'mostrarEnlaceApp')
    .addItem('🔐 Configurar clave de Mini-App', 'configurarClaveAdminMenu')
    .addSeparator()
    .addItem('🚀 Publicar TODO a la web', 'sincronizarTodo')
    .addItem('📦 Publicar productos y categorías', 'sincronizarProductos')
    .addItem('🎁 Publicar packs', 'sincronizarPacks')
    .addItem('🏠 Publicar inicio, textos y guías', 'sincronizarInicioYGuias')
    .addSeparator()
    .addItem('🔄 Recalcular precios (productos y packs)', 'recalcAllProducts')
    .addItem('🆔 Generar IDs faltantes', 'generarIds')
    .addItem('📊 Actualizar Dashboard', 'actualizarDashboard')
    .addItem('👥 Actualizar clientes', 'crearClientes')
    .addItem('💰 Actualizar finanzas', 'crearFinanzas')
    .addSeparator()
    .addItem('✨ Actualizar / reparar hojas (sin borrar datos)', 'actualizarHojasSinBorrar')
    .addItem('⚙️ Configurar hoja Pedidos', 'configurarHoja')
    .addItem('🧪 Test conexión GitHub', 'testGitHub')
    .addToUi();
}
function abrirMiniAppModal() {
  const emp = getEmpresa();
  const html = HtmlService.createHtmlOutput(getAdminAppHtml_(emp.nombre))
    .setWidth(1180)
    .setHeight(760);
  SpreadsheetApp.getUi().showModalDialog(html, '⚡ Gestión · ' + emp.nombre);
}
function mostrarEnlaceApp() {
  const raw = (function(){ try { return ScriptApp.getService().getUrl() || ''; } catch(e){ return ''; } })();
  const url = raw || '(Aún no implementada: ve a Extensiones → Apps Script → Implementar → Nueva implementación → Aplicación web)';
  showAlert('📱 Tu Mini-App de Gestión (móvil y PC)',
    'IMPORTANTE: la Mini-App NO es un archivo en Drive, es una página web privada.\n\n' +
    'Abre este enlace en el móvil o PC y pulsa "Añadir a pantalla de inicio":\n\n' + url +
    '\n\n💡 También puedes abrirla aquí mismo desde el menú: "🖥️ Abrir Mini-App aquí".\n' +
    'La primera vez te pedirá crear tu contraseña (mín. 6 caracteres).');
}
function panelIrHoja(sheetName) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return 'La hoja "' + sheetName + '" aún no existe. Pulsa "Crear hojas que falten".';
  ss.setActiveSheet(sh);
  return 'Abierta: ' + sheetName;
}
function abrirPanel() {
  const emp = getEmpresa();
  const stats = getQuickStats();
  const appUrl = getAdminAppUrl_();
  const hasUrl = appUrl.startsWith('http');
  const html = HtmlService.createHtmlOutput(`
<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font:13px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:${THEME.bg};color:${THEME.ink};padding:12px}
  .hd{background:linear-gradient(135deg,${THEME.dark},${THEME.dark2});color:#fff;padding:15px 14px;border-radius:10px;margin-bottom:10px}
  .hd small{color:${THEME.lime};font-size:10px;letter-spacing:1.3px;text-transform:uppercase;font-weight:700}
  .hd h1{font:600 18px Georgia,serif;margin-top:2px}
  .appbtn{display:block;text-align:center;background:${THEME.lime};color:${THEME.dark};font-weight:800;font-size:12px;padding:9px;border-radius:8px;text-decoration:none;margin-top:10px}
  .kpis{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:10px}
  .kpi{background:#fff;border:1px solid #DAE3DE;border-radius:8px;padding:9px}
  .kpi b{display:block;font-size:17px;color:${THEME.primaryHi}}
  .kpi.warn b{color:#B45309}
  .kpi span{font-size:10.5px;color:${THEME.muted}}
  .sec{font-size:10px;font-weight:700;letter-spacing:1.1px;text-transform:uppercase;color:${THEME.muted};margin:11px 0 5px 2px}
  button{width:100%;display:flex;align-items:center;gap:7px;padding:9px 10px;margin-bottom:5px;border-radius:8px;border:1px solid #DAE3DE;background:#fff;color:${THEME.ink};font:600 12px inherit;cursor:pointer;text-align:left;transition:.12s}
  button:hover{border-color:${THEME.primary};background:${THEME.soft}}
  button.pri{background:${THEME.primary};color:#fff;border-color:${THEME.primary};justify-content:center;padding:11px;font-size:12.5px}
  button.pri:hover{background:${THEME.primaryHi}}
  button:disabled{opacity:.5;cursor:wait}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:5px}
  .grid2 button{font-size:11.5px;padding:7.5px 8px}
  #st{margin:6px 0;padding:8px 9px;border-radius:8px;font-size:11.5px;display:none}
  #st.ok{display:block;background:#D1FAE5;color:#065F46;border:1px solid #6EE7B7}
  #st.err{display:block;background:#FEE2E2;color:#991B1B;border:1px solid #FCA5A5}
  #st.wait{display:block;background:#E0F2FE;color:#075985;border:1px solid #7DD3FC}
</style></head><body>
  <div class="hd">
    <small>Panel v22 · Control rápido</small>
    <h1>${escHtml(emp.nombre)}</h1>
    ${hasUrl ? `<a class="appbtn" href="${escHtml(appUrl)}" target="_blank" rel="noopener">📱 Abrir Mini-App completa ↗</a>` : ''}
  </div>
  <div class="kpis">
    <div class="kpi"><b>${stats.pendientes}</b><span>Pedidos activos</span></div>
    <div class="kpi"><b>${escHtml(formatEur(stats.netoMes))}</b><span>Beneficio mes</span></div>
    <div class="kpi"><b>${stats.prodsActivos}</b><span>Productos activos</span></div>
    <div class="kpi${stats.stockBajo > 0 ? ' warn' : ''}"><b>${stats.stockBajo}</b><span>Filamentos bajos</span></div>
  </div>
  <div id="st"></div>

  <div class="sec">Navegar por las hojas</div>
  <div class="grid2">
    <button onclick="go('${DASH_SHEET}')">🟢 Dashboard</button>
    <button onclick="go('${SHEET_NAME}')">🔵 Pedidos</button>
    <button onclick="go('${PRODUCTOS_SHEET}')">🟣 Productos</button>
    <button onclick="go('${PACKS_SHEET}')">🎁 Packs</button>
    <button onclick="go('${STOCK_SHEET}')">🟠 Stock</button>
    <button onclick="go('${GASTOS_SHEET}')">🟡 Gastos</button>
    <button onclick="go('${FINANZAS_SHEET}')">💰 Finanzas</button>
    <button onclick="go('${CLIENTES_SHEET}')">👥 Clientes</button>
    <button onclick="go('${INICIO_SHEET}')">🏠 InicioWeb</button>
    <button onclick="go('${GUIAS_SHEET}')">📖 Guías</button>
  </div>

  <div class="sec">Publicar en la web</div>
  <button class="pri" onclick="run('panelSyncTodo')">🚀 Publicar TODO a la web</button>
  <div class="grid2">
    <button onclick="run('panelSyncProds')">📦 Productos</button>
    <button onclick="run('panelSyncPacks')">🎁 Packs</button>
  </div>
  <button onclick="run('panelSyncInicio')">🏠 Inicio, textos y guías</button>

  <div class="sec">Acciones rápidas</div>
  <div class="grid2">
    <button onclick="run('panelRecalc')">🔄 Recalcular</button>
    <button onclick="run('panelIds')">🆔 IDs auto</button>
    <button onclick="run('panelDash')">📊 Dashboard</button>
    <button onclick="run('panelFinanzas')">💰 Finanzas</button>
    <button onclick="run('panelClientes')">👥 Clientes</button>
    <button onclick="run('panelTestGH')">🧪 Test GitHub</button>
  </div>

  <div class="sec">Mantenimiento (no borra datos)</div>
  <button onclick="run('panelUpgrade')">✨ Actualizar / crear hojas v22</button>

  <script>
    function setSt(cls, msg){ const el=document.getElementById('st'); el.className=cls; el.textContent=msg; }
    function go(name){
      google.script.run.withSuccessHandler(m=>setSt('ok',m)).withFailureHandler(e=>setSt('err','❌ '+(e.message||e))).panelIrHoja(name);
    }
    function run(fn){
      document.querySelectorAll('button').forEach(b=>b.disabled=true);
      setSt('wait','⏳ Ejecutando…');
      google.script.run
        .withSuccessHandler(res=>{ document.querySelectorAll('button').forEach(b=>b.disabled=false); setSt('ok','✅ '+(res||'Hecho.')); })
        .withFailureHandler(err=>{ document.querySelectorAll('button').forEach(b=>b.disabled=false); setSt('err','❌ '+(err&&err.message?err.message:err)); })[fn]();
    }
  </script>
</body></html>`).setTitle('Panel · ' + emp.nombre);
  SpreadsheetApp.getUi().showSidebar(html);
}

function panelSyncTodo() { return sincronizarTodo_(true); }
function panelSyncProds() { return sincronizarProductos_(true); }
function panelSyncPacks() { return sincronizarPacks_(true); }
function panelSyncInicio() { return sincronizarInicioYGuias_(true); }
function panelRecalc() { return recalcAllProducts_(true); }
function panelIds() { return generarIds_(true); }
function panelDash() { actualizarDashboard(); return 'Dashboard actualizado.'; }
function panelClientes() { return crearClientes_(true); }
function panelFinanzas() { return crearFinanzas_(true); }
function panelUpgrade() { return actualizarHojasSinBorrar_(true); }
function panelConfigPedidos() { configurarHoja_(true); return 'Hoja Pedidos configurada.'; }
function panelTestGH() { return testGitHub_(true); }

// ============================================================================
// ESTADÍSTICAS RÁPIDAS
// ============================================================================
function getQuickStats(finanzasPrecalc) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = getConfigParams();
  let pendientes = 0, enFab = 0, prodsActivos = 0, stockBajo = 0;
  const now = new Date();
  const ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');

  const ped = ss.getSheetByName(SHEET_NAME);
  if (ped && ped.getLastRow() > 1) {
    ped.getDataRange().getValues().slice(1).forEach(r => {
      const est = str(r[COL_PEDIDO.ESTADO - 1]);
      if (est && est !== 'Entregado' && est !== 'Cancelado') pendientes++;
      if (est === 'En fabricación') enFab++;
    });
  }
  const prod = ss.getSheetByName(PRODUCTOS_SHEET);
  if (prod && prod.getLastRow() > 1) {
    prod.getDataRange().getValues().slice(1).forEach(r => { if (r[PROD_COL.ACTIVO - 1] === true) prodsActivos++; });
  }
  const st = ss.getSheetByName(STOCK_SHEET);
  if (st && st.getLastRow() > 1) {
    st.getDataRange().getValues().slice(1).forEach(r => {
      if (str(r[0]) && num(r[3]) <= cfg.stockAlerta) stockBajo++;
    });
  }
  const fins = Array.isArray(finanzasPrecalc) ? finanzasPrecalc : getFinanzasData_();
  const cur = fins.find(m => m.mes === ym) || {
    ingresos: 0, base: 0, iva: 0, costeMat: 0, costeEmb: 0, costeDirecto: 0,
    costeTrabajo: 0, costeProd: 0, gastos: 0, gastosFijos: 0, beneficioBruto: 0,
    beneficio: 0, flujoCaja: 0, irpfEst: 0
  };
  return {
    pendientes, enFab,
    totalMes: r2(cur.ingresos),
    baseMes: r2(cur.base),
    ivaMes: r2(cur.iva),
    costeMatMes: r2(cur.costeMat),
    costeEmbMes: r2(cur.costeEmb),
    costeDirectoMes: r2(cur.costeDirecto),
    costeTrabajoMes: r2(cur.costeTrabajo),
    costeProdMes: r2(cur.costeProd),
    gastosMes: r2(cur.gastos),
    gastosFijosMes: r2(cur.gastosFijos),
    beneficioBrutoMes: r2(cur.beneficioBruto),
    netoMes: r2(cur.beneficio),
    flujoCajaMes: r2(cur.flujoCaja),
    irpfMes: r2(cur.irpfEst),
    prodsActivos, stockBajo
  };
}

// ============================================================================
// WEB ENDPOINTS (Tienda pública + Mini-App Admin ?page=admin)
// ============================================================================
function doGet(e) {
  const p = (e && e.parameter) || {};
  const cb = p.callback;
  if (p.action === 'status') {
    const res = lookupStatus(p.codigo || '', p.email || '');
    return cb ? jsonp(cb, res) : jsonResponse(res);
  }
  if (cb) return jsonp(cb, { ok: true });
  // Abrir la URL directamente (con o sin ?page=admin) muestra la Mini-App de gestión
  const emp = getEmpresa();
  return HtmlService.createHtmlOutput(getAdminAppHtml_(emp.nombre))
    .setTitle('Gestión · ' + emp.nombre)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    // Canal fallback HTTP para la Mini-App Admin (evita fallos multi-cuenta)
    if (data && data._adminRpc === true) {
      if (data.action === 'authStatus') return jsonResponse({ ok: true, data: adminAuthStatus() });
      if (data.action === 'setup') return jsonResponse({ ok: true, data: adminSetupPassword(data.pass) });
      if (data.action === 'login') return jsonResponse({ ok: true, data: adminLogin(data.pass) });
      if (data.action === 'logout') return jsonResponse({ ok: true, data: adminLogout(data.token) });
      const out = adminCall(data.token, data.action, data.payload || {});
      return jsonResponse({ ok: true, data: out });
    }
    // Pedido / solicitud / contacto público desde la tienda
    appendToSheet(data);
    notifyAdmin(data);
    notifyClient(data);
    return jsonResponse({ ok: true, codigo: data.codigo });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function lookupStatus(codigo, email) {
  if (!codigo || !email) return { ok: false, error: 'Faltan datos' };
  const sh = getSheet();
  const rows = sh.getDataRange().getValues();
  const cUp = codigo.trim().toUpperCase(), eLow = email.trim().toLowerCase();
  for (let i = rows.length - 1; i >= 1; i--) {
    const r = rows[i];
    if (str(r[COL_PEDIDO.CODIGO - 1]).toUpperCase() === cUp &&
        str(r[COL_PEDIDO.EMAIL - 1]).toLowerCase() === eLow) {
      return {
        ok: true,
        codigo: r[COL_PEDIDO.CODIGO - 1],
        nombre: str(r[COL_PEDIDO.NOMBRE - 1]).split(' ')[0],
        estado: r[COL_PEDIDO.ESTADO - 1] || 'Reserva recibida',
        fecha: fmtDateEs(r[0], false),
        total: r[COL_PEDIDO.TOTAL - 1] || '',
        direccion: str(r[COL_PEDIDO.DIRECCION - 1]),
        entrega: str(r[COL_PEDIDO.ENTREGA - 1]),
        punto_recogida: str(r[COL_PEDIDO.PUNTO_RECOGIDA - 1]),
        num_factura: str(r[COL_PEDIDO.NUM_FACTURA - 1]),
        items: str(r[COL_PEDIDO.ARTICULOS - 1]).split('\n').filter(Boolean)
      };
    }
  }
  return { ok: false, error: 'No encontrado. Revisa el código y el email.' };
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); setupHeaders(sh); }
  return sh;
}
function ensurePedidosExtraCols_(sh) {
  const lc = sh.getLastColumn();
  if (lc < HEADERS_PEDIDO.length) {
    for (let c = lc + 1; c <= HEADERS_PEDIDO.length; c++) {
      sh.getRange(1, c).setValue(HEADERS_PEDIDO[c - 1])
        .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF')
        .setFontSize(10).setHorizontalAlignment('center').setVerticalAlignment('middle');
    }
    sh.setColumnWidth(COL_PEDIDO.NUM_FACTURA, 115);
    sh.setColumnWidth(COL_PEDIDO.STOCK_DESC, 130);
    sh.setColumnWidth(COL_PEDIDO.ITEMS_JSON, 90);
    sh.setColumnWidth(COL_PEDIDO.NOTA_INTERNA, 220);
    sh.hideColumns(COL_PEDIDO.ITEMS_JSON);
  }
}
function setupHeaders(sh) {
  sh.getRange(1, 1, 1, HEADERS_PEDIDO.length).setValues([HEADERS_PEDIDO])
    .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF')
    .setFontSize(10).setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  [140,110,85,150,200,115,240,330,90,220,165,120,110,165,115,130,90,220].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.setRowHeight(1, 34);
  try { sh.hideColumns(COL_PEDIDO.ITEMS_JSON); } catch (e) {}
}

function appendToSheet(d) {
  const sh = getSheet();
  ensurePedidosExtraCols_(sh);
  const rawItems = Array.isArray(d.items) ? d.items : [];
  const itemsText = rawItems.map(i => {
    const parts = [`${i.qty || 1}× ${i.name}`];
    if (i.color) parts.push(`Color: ${i.color}`);
    if (i.size) parts.push(`Talla: ${i.size}`);
    if (i.notes) parts.push(`Notas: ${i.notes}`);
    return parts.join(' · ');
  }).join('\n');

  const compactItems = rawItems.map(i => ({
    id: str(i.id), name: str(i.name), qty: Number(i.qty) || 1,
    price: parseTotal(i.price), color: str(i.color), size: str(i.size), notes: str(i.notes)
  }));

  let tipo = 'Reserva';
  if (d.type === 'request') tipo = 'A medida';
  else if (d.type === 'contact') tipo = 'Contacto';
  else if (rawItems.some(i => i.files && i.files.length)) tipo = 'Generador';

  let dirText = '';
  if (d.entrega === 'recogida') {
    dirText = 'Recogida en: ' + (d.punto_recogida || 'Punto acordado');
  } else if (d.direccion && typeof d.direccion === 'object') {
    dirText = `${d.direccion.calle || ''}, ${d.direccion.cp || ''} ${d.direccion.ciudad || ''}`;
  } else {
    dirText = str(d.direccion);
  }

  sh.appendRow([
    new Date(), d.codigo || '—', tipo, d.nombre || '', d.email || '', d.telefono || '',
    dirText, itemsText, parseTotal(d.total), d.notas || '', 'Reserva recibida',
    d.metodo_pago || '—', d.entrega || '—', d.punto_recogida || '—',
    '', '', JSON.stringify(compactItems), ''
  ]);
  const lr = sh.getLastRow();
  sh.getRange(lr, COL_PEDIDO.TOTAL).setNumberFormat('#,##0.00" €"');
  sh.getRange(lr, COL_PEDIDO.NOTAS).setNumberFormat('@').setHorizontalAlignment('left');
}

function parseOrderItemsFromRow_(r) {
  const jsonStr = str(r[COL_PEDIDO.ITEMS_JSON - 1]);
  if (jsonStr && jsonStr.startsWith('[')) {
    try {
      const arr = JSON.parse(jsonStr);
      if (Array.isArray(arr) && arr.length) return arr;
    } catch (e) {}
  }
  // Fallback para pedidos antiguos (antes de v22 sin columna JSON)
  const txt = str(r[COL_PEDIDO.ARTICULOS - 1]);
  if (!txt) return [];
  return txt.split('\n').filter(Boolean).map(line => {
    const parts = line.split(' · ');
    const first = parts[0] || '';
    const m = first.match(/^(\d+)\s*[×x]\s*(.+)$/i);
    const qty = m ? parseInt(m[1], 10) : 1;
    const name = m ? m[2].trim() : first.trim();
    let color = '', size = '', notes = '';
    parts.slice(1).forEach(p => {
      if (/^Color:/i.test(p)) color = p.replace(/^Color:\s*/i, '').trim();
      else if (/^Talla:/i.test(p)) size = p.replace(/^Talla:\s*/i, '').trim();
      else if (/^Notas:/i.test(p)) notes = p.replace(/^Notas:\s*/i, '').trim();
    });
    return { id: '', name, qty, price: 0, color, size, notes };
  });
}

// ============================================================================
// MOTOR DE PACKS VERTICALES E ILIMITADOS (1 sola hoja "Packs")
// ============================================================================
function readPacksSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(PACKS_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  const rows = sh.getDataRange().getValues().slice(1);
  const packs = [];
  let cur = null;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const colA = str(r[0]); // ID pack
    const colB = str(r[1]); // Nombre
    const prodId = str(r[5]); // Producto (ID)
    const cant = Math.max(1, parseInt(r[6], 10) || 1);
    const talla = str(r[7]) || 'S';

    if (colA || colB) {
      cur = {
        row: i + 2,
        id: colA || slugify(colB),
        nombre: colB || colA,
        descuento: Math.min(90, Math.max(0, num(r[2]))),
        descripcion: str(r[3]),
        activo: r[4] === true || str(r[4]).toUpperCase() === 'TRUE',
        items: []
      };
      packs.push(cur);
    }
    if (cur && prodId) {
      cur.items.push({ id: prodId, cantidad: cant, talla });
    }
  }
  return packs;
}

function writePacksSheet_(packs) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(PACKS_SHEET);
  if (!sh) sh = ss.insertSheet(PACKS_SHEET);
  sh.clear();
  // IMPORTANTÍSIMO: sh.clear() NO borra desplegables antiguos de v21; los limpiamos todos aquí
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).clearDataValidations();

  sh.getRange(1, 1, 1, PACK_HEADERS.length).setValues([PACK_HEADERS])
    .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF')
    .setHorizontalAlignment('center').setVerticalAlignment('middle');
  sh.getRange(1, 1).setNote('Para añadir un pack nuevo: escribe su Nombre en col B (el ID y el check se ponen solos) y los productos hacia abajo en col F dejando A-E vacías.');
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 32);

  const prodStats = getProductPriceCostMap_();
  const outRows = [];
  const checkRows = [];
  const bgBands = [];

  (packs || []).forEach((pk, pIdx) => {
    const items = (pk.items && pk.items.length) ? pk.items : [{ id: '', cantidad: 1, talla: 'S' }];
    const dto = Math.min(90, Math.max(0, num(pk.descuento)));
    let costeSum = 0, sinDtoSum = 0;
    items.forEach(it => {
      const st = lookupProdSizeStats_(prodStats, it.id, it.talla);
      const q = Math.max(1, parseInt(it.cantidad, 10) || 1);
      costeSum += st.coste * q;
      sinDtoSum += st.precio * q;
    });
    const finalPrice = r2(sinDtoSum * (1 - dto / 100));
    const startRow = outRows.length + 2;

    items.forEach((it, idx) => {
      if (idx === 0) {
        outRows.push([
          str(pk.id) || slugify(pk.nombre), str(pk.nombre), dto, str(pk.descripcion), pk.activo === true,
          str(it.id), Math.max(1, parseInt(it.cantidad, 10) || 1), str(it.talla) || 'S',
          r2(costeSum), r2(sinDtoSum), finalPrice
        ]);
        checkRows.push(startRow);
      } else {
        outRows.push([
          '', '', '', '', '',
          str(it.id), Math.max(1, parseInt(it.cantidad, 10) || 1), str(it.talla) || 'S',
          '', '', ''
        ]);
      }
    });
    bgBands.push({ start: startRow, len: items.length, alt: pIdx % 2 === 1 });
  });

  if (outRows.length) {
    sh.getRange(2, 1, outRows.length, PACK_HEADERS.length).setValues(outRows).setVerticalAlignment('middle');
    sh.getRange(2, 4, outRows.length, 1).setWrap(true);
    sh.getRange(2, 9, outRows.length, 3).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right');
    sh.getRange(2, 3, outRows.length, 1).setNumberFormat('0').setHorizontalAlignment('center');
    sh.getRange(2, 7, outRows.length, 1).setNumberFormat('0').setHorizontalAlignment('center');
    sh.getRange(2, 8, outRows.length, 1).setHorizontalAlignment('center');
    checkRows.forEach(r => {
      sh.getRange(r, 5).clearDataValidations().insertCheckboxes();
      sh.getRange(r, 1, 1, 2).setFontWeight('bold');
      sh.getRange(r, 11).setFontWeight('bold').setFontColor(THEME.primaryHi);
    });
    bgBands.forEach(b => {
      const rg = sh.getRange(b.start, 1, b.len, PACK_HEADERS.length);
      rg.setBackground(b.alt ? '#F4F7F5' : '#FFFFFF');
      rg.setBorder(true, false, true, false, false, false, '#CBD5CE', SpreadsheetApp.BorderStyle.SOLID);
    });
  }

  // Validaciones limpias: F = Productos, G = Cantidades numéricas, H = Tallas
  const prod = ss.getSheetByName(PRODUCTOS_SHEET);
  if (prod) {
    const pRule = SpreadsheetApp.newDataValidation().requireValueInRange(prod.getRange('A2:A500'), true).setAllowInvalid(true).build();
    sh.getRange(2, 6, 300, 1).setDataValidation(pRule);
  }
  const qRule = SpreadsheetApp.newDataValidation().requireValueInList(['1', '2', '3', '4', '5', '6', '8', '10'], true).setAllowInvalid(true).build();
  sh.getRange(2, 7, 300, 1).setDataValidation(qRule).setNumberFormat('0').setHorizontalAlignment('center');
  const tRule = SpreadsheetApp.newDataValidation().requireValueInList(['S', 'M', 'L', 'Único'], true).setAllowInvalid(true).build();
  sh.getRange(2, 8, 300, 1).setDataValidation(tRule).setHorizontalAlignment('center');

  // Columna E (Activo): filas nuevas vacías sin desplegable raro; al escribir un pack nuevo en A/B, onEdit pone el check solo
  sh.getRange(2, 5, 300, 1).setHorizontalAlignment('center');

  [160, 185, 68, 260, 62, 190, 74, 76, 86, 86, 94].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.setTabColor(TAB_COLORS[PACKS_SHEET]);
}

function recalcPacksSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(PACKS_SHEET);
  if (!sh || sh.getLastRow() < 2) return 0;
  const packs = readPacksSheet_();
  const prodStats = getProductPriceCostMap_();
  sh.getRange(2, 9, sh.getLastRow() - 1, 3).clearContent();
  packs.forEach(pk => {
    let costeSum = 0, sinDtoSum = 0;
    pk.items.forEach(it => {
      const st = lookupProdSizeStats_(prodStats, it.id, it.talla);
      costeSum += st.coste * it.cantidad;
      sinDtoSum += st.precio * it.cantidad;
    });
    const finalPrice = r2(sinDtoSum * (1 - pk.descuento / 100));
    sh.getRange(pk.row, 9, 1, 3).setValues([[r2(costeSum), r2(sinDtoSum), finalPrice]])
      .setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right');
    sh.getRange(pk.row, 11).setFontWeight('bold').setFontColor(THEME.primaryHi);
  });
  return packs.length;
}

function getProductPriceCostMap_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(PRODUCTOS_SHEET);
  const map = {};
  if (!sh || sh.getLastRow() < 2) return map;
  sh.getDataRange().getValues().slice(1).forEach(r => {
    const id = str(r[PROD_COL.ID - 1]);
    if (!id) return;
    const labels = (str(r[PROD_COL.TALLAS - 1]) ? splitSemis(r[PROD_COL.TALLAS - 1]) : ['Único']).map(t => splitTalla(t).label);
    map[id] = {
      nombre: str(r[PROD_COL.NOMBRE - 1]),
      labels,
      costes: [num(r[PROD_COL.S_COSTE - 1]), num(r[PROD_COL.M_COSTE - 1]), num(r[PROD_COL.L_COSTE - 1])],
      precios: [num(r[PROD_COL.S_TOTAL - 1]), num(r[PROD_COL.M_TOTAL - 1]), num(r[PROD_COL.L_TOTAL - 1])]
    };
  });
  return map;
}
function lookupProdSizeStats_(map, id, talla) {
  const p = map[str(id)];
  if (!p) return { coste: 0, precio: 0 };
  let k = p.labels.map(normText).indexOf(normText(talla));
  if (k < 0) k = 0;
  return { coste: p.costes[k] || p.costes[0] || 0, precio: p.precios[k] || p.precios[0] || 0 };
}

// ============================================================================
// MOTOR DE PRODUCCIÓN CON COLOR DINÁMICO (*) Y PACKS
// ============================================================================
function getStockList_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const st = ss.getSheetByName(STOCK_SHEET);
  const list = [];
  if (!st || st.getLastRow() < 2) return list;
  const rows = st.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const id = str(rows[i][0]);
    if (!id) continue;
    list.push({
      row: i + 1,
      id,
      material: str(rows[i][1]),
      color: str(rows[i][2]),
      gramos: num(rows[i][3]),
      precioKg: num(rows[i][4]),
      proveedor: str(rows[i][5])
    });
  }
  return list;
}

function resolveFilamentForColor_(baseFilRaw, clientColor, stockList) {
  const baseId = stripStar(baseFilRaw);
  const byId = {};
  stockList.forEach(s => { byId[s.id] = s; });
  const baseObj = byId[baseId] || null;
  const baseMat = baseObj ? normText(baseObj.material) : '';

  const cRaw = str(clientColor);
  const cNorm = normText(cRaw);
  const ignoreColor = !cNorm || cNorm === 'unico' || cNorm === 'multicolor' || cNorm === 'segun piezas' || cNorm === 'fijo';

  if (ignoreColor) {
    return {
      stockId: baseId,
      key: baseId || 'SIN_FIL',
      label: baseObj ? `${baseObj.material} ${baseObj.color}`.trim() : (baseId || 'Color por confirmar'),
      isDynamic: true,
      matched: !!baseObj,
      note: 'color por confirmar'
    };
  }

  // Buscar bobina que coincida con el color elegido por el cliente (prioriza mismo material)
  let best = null, bestScore = 0;
  stockList.forEach(s => {
    const sCol = normText(s.color);
    const sMat = normText(s.material);
    let score = 0;
    if (sCol === cNorm) score = 100;
    else if (sCol && (sCol.startsWith(cNorm) || cNorm.startsWith(sCol))) score = 75;
    else if (sCol && (sCol.includes(cNorm) || cNorm.includes(sCol))) score = 55;
    else if (normText(s.id).includes(slugify(cRaw).replace(/-/g, ' ')) || normText(s.id).includes(cNorm)) score = 40;
    if (score > 0 && baseMat && sMat === baseMat) score += 20;
    if (score > bestScore) { bestScore = score; best = s; }
  });

  if (best) {
    return {
      stockId: best.id,
      key: best.id,
      label: `${best.material} ${best.color}`.trim(),
      isDynamic: true,
      matched: true,
      note: 'color cliente: ' + cRaw
    };
  }

  const matPrefix = baseObj && baseObj.material ? baseObj.material + ' ' : '';
  return {
    stockId: '',
    key: 'CUSTOM:' + normText(matPrefix + cRaw),
    label: `${matPrefix}${cRaw}`.trim(),
    isDynamic: true,
    matched: false,
    note: 'color cliente · sin bobina en Stock'
  };
}

// Parsea "4× Aro para Servilleta: Rojo · Cuenco: Blanco" -> mapa por nombre normalizado
function parsePackColorMap_(colorStr) {
  const map = {};
  const ordered = [];
  if (!str(colorStr) || !str(colorStr).includes(':')) return { map, ordered };
  str(colorStr).split(' · ').forEach(chunk => {
    const idx = chunk.indexOf(':');
    if (idx < 0) return;
    const left = chunk.slice(0, idx).replace(/^\d+\s*[×x]\s*/i, '').trim();
    const right = chunk.slice(idx + 1).trim();
    if (left && right) map[normText(left)] = right;
    if (right) ordered.push(right);
  });
  return { map, ordered };
}

function expandPackItems_(items, prodById) {
  const packs = readPacksSheet_();
  const byId = {}, byName = {};
  packs.forEach(p => {
    byId[normText(p.id)] = p;
    byName[normText(p.nombre)] = p;
  });

  const out = [];
  (items || []).forEach(it => {
    const qty = Number(it.qty) || 1;
    const pk = byId[normText(it.id)] || byName[normText(it.name)];
    if (pk && pk.items.length) {
      const parsedCols = parsePackColorMap_(it.color);
      pk.items.forEach((s, idx) => {
        const pRow = prodById[s.id];
        const pName = pRow ? str(pRow[PROD_COL.NOMBRE - 1]) : s.id;
        const itemColor = parsedCols.map[normText(pName)] || parsedCols.map[normText(s.id)] || parsedCols.ordered[idx] || '';
        out.push({
          id: s.id,
          name: `${pName} (en ${pk.nombre})`,
          size: s.talla || 'S',
          color: itemColor,
          qty: s.cantidad * qty,
          notes: it.notes || ''
        });
      });
    } else {
      out.push(it);
    }
  });
  return out;
}

function calcularProduccion_(items) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(PRODUCTOS_SHEET);
  const stockList = getStockList_();
  const stockById = {};
  stockList.forEach(s => { stockById[s.id] = s; });

  const prodById = {}, prodByName = {};
  if (sh && sh.getLastRow() > 1) {
    sh.getDataRange().getValues().slice(1).forEach(r => {
      const id = str(r[PROD_COL.ID - 1]);
      const nm = normText(r[PROD_COL.NOMBRE - 1]);
      if (id) prodById[id] = r;
      if (nm) prodByName[nm] = r;
    });
  }

  const FILS = [
    [PROD_COL.FIL1, PROD_COL.GRAMOS1],
    [PROD_COL.FIL2, PROD_COL.GRAMOS2],
    [PROD_COL.FIL3, PROD_COL.GRAMOS3],
    [PROD_COL.FIL4, PROD_COL.GRAMOS4]
  ];

  let totalMin = 0;
  const totalsMap = {};
  const lines = [];

  expandPackItems_(items, prodById).forEach(it => {
    const qty = Number(it.qty) || 1;
    const row = prodById[str(it.id)] || prodByName[normText(it.name)];
    if (!row) {
      lines.push({ found: false, qty, name: str(it.name), color: str(it.color), size: str(it.size), durUnit: 0, durTotal: 0, filamentos: [] });
      return;
    }
    const tallasRaw = str(row[PROD_COL.TALLAS - 1]);
    const labels = (tallasRaw ? splitSemis(tallasRaw) : ['Único']).map(t => splitTalla(t).label);
    let k = labels.map(normText).indexOf(normText(it.size));
    if (k < 0) k = 0;

    const durs = splitSemis(row[PROD_COL.DURACION - 1]);
    const durUnit = k < durs.length ? parseDur(durs[k]) : 0;
    const durTotal = durUnit * qty;
    totalMin += durTotal;

    const itemFils = [];
    FILS.forEach(([cf, cg]) => {
      const filRaw = str(row[cf - 1]);
      const gramsRaw = str(row[cg - 1]);
      if (!filRaw && !gramsRaw) return;
      const gl = splitSemis(gramsRaw);
      const gCell = k < gl.length ? gl[k] : (gl[0] || '');
      const g = num(gCell) * qty;
      if (g <= 0) return;

      const dyn = isDynamicFil(filRaw, gramsRaw);
      let resolved;
      if (dyn) {
        resolved = resolveFilamentForColor_(filRaw, it.color, stockList);
      } else {
        const fid = stripStar(filRaw);
        const sObj = stockById[fid];
        resolved = {
          stockId: fid,
          key: fid || 'SIN_FIL',
          label: sObj ? `${sObj.material} ${sObj.color}`.trim() : fid,
          isDynamic: false,
          matched: !!sObj,
          note: ''
        };
      }
      const gRound = r2(g);
      itemFils.push({
        stockId: resolved.stockId,
        label: resolved.label,
        gramos: gRound,
        isDynamic: resolved.isDynamic,
        matched: resolved.matched,
        note: resolved.note
      });
      if (!totalsMap[resolved.key]) {
        totalsMap[resolved.key] = { stockId: resolved.stockId, label: resolved.label, gramos: 0, isDynamic: resolved.isDynamic, matched: resolved.matched };
      }
      totalsMap[resolved.key].gramos = r2(totalsMap[resolved.key].gramos + gRound);
    });

    lines.push({
      found: true,
      qty,
      name: str(row[PROD_COL.NOMBRE - 1]) || str(it.name),
      size: str(it.size) || labels[k] || 'Único',
      color: str(it.color),
      durUnit,
      durTotal,
      filamentos: itemFils
    });
  });

  return { totalMin, lines, totales: Object.values(totalsMap) };
}

function bloqueProduccion(items) {
  try {
    if (!items || !items.length) return '';
    const p = calcularProduccion_(items);
    const linesHtml = p.lines.map(l => {
      if (!l.found) {
        return `<p style="margin:6px 0;font-size:12px;color:#4E5E57">• ${l.qty}× ${escHtml(l.name)}: no encontrado en Productos</p>`;
      }
      const fStr = l.filamentos.map(f => {
        const tag = f.isDynamic
          ? (f.matched ? ` <span style="background:#D1FAE5;color:#065F46;padding:1px 5px;border-radius:4px;font-size:10px;font-weight:700">🎨 cliente</span>`
            : ` <span style="background:#FEF3C7;color:#92400E;padding:1px 5px;border-radius:4px;font-size:10px;font-weight:700">⚠️ crear en stock</span>`)
          : '';
        return `${escHtml(f.label)} <b>${Math.round(f.gramos)} g</b>${tag}`;
      }).join(' · ');
      return `<p style="margin:8px 0;font-size:12.5px;color:${THEME.ink};line-height:1.45">
        <b>${l.qty}× ${escHtml(l.name)}</b> (${escHtml(l.size)}${l.color ? ' · Pedido: ' + escHtml(l.color) : ''})<br>
        ⏱️ ${fmtDur(l.durUnit)}${l.qty > 1 ? ' c/u · ' + fmtDur(l.durTotal) + ' total' : ''}<br>
        🧵 ${fStr || 'Sin filamentos definidos'}
      </p>`;
    }).join('');

    const totHtml = p.totales.map(t =>
      `${escHtml(t.label)}: <b>${Math.round(t.gramos)} g</b>${!t.matched ? ' (⚠️ sin stock)' : ''}`
    ).join(' · ');

    return `<div style="background:${THEME.bg};border:1px solid #DAE3DE;border-radius:10px;padding:15px;margin-top:20px">
      <div style="font-size:10px;font-weight:700;color:${THEME.primaryHi};letter-spacing:1.4px;text-transform:uppercase;margin-bottom:6px">🏭 Ficha de producción real (solo admin)</div>
      ${linesHtml}
      <p style="margin:10px 0 0;font-size:12.5px;border-top:1px solid #DAE3DE;padding-top:8px;color:${THEME.ink}">
        <b>Tiempo total estimado:</b> ${fmtDur(p.totalMin)}<br>
        <b>Filamento total real:</b> ${totHtml || '—'}
      </p>
    </div>`;
  } catch (e) {
    Logger.log('bloqueProduccion: ' + e);
    return '';
  }
}

function descontarStockPedido_(rowNum) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const ped = ss.getSheetByName(SHEET_NAME);
  if (!ped) throw new Error('No existe la hoja Pedidos.');
  ensurePedidosExtraCols_(ped);
  const r = ped.getRange(rowNum, 1, 1, HEADERS_PEDIDO.length).getValues()[0];
  const ya = str(r[COL_PEDIDO.STOCK_DESC - 1]);
  if (ya && ya.toLowerCase().startsWith('sí')) {
    return { ok: false, msg: 'El stock de este pedido ya fue descontado (' + ya + ').' };
  }
  const items = parseOrderItemsFromRow_(r);
  const prod = calcularProduccion_(items);
  const st = ss.getSheetByName(STOCK_SHEET);
  if (!st) throw new Error('No existe la hoja StockFilamento.');

  const stockList = getStockList_();
  const byId = {};
  stockList.forEach(s => { byId[s.id] = s; });

  const descontados = [];
  const avisos = [];
  prod.totales.forEach(t => {
    const g = Math.round(t.gramos);
    if (g <= 0) return;
    if (t.stockId && byId[t.stockId]) {
      const s = byId[t.stockId];
      const nuevo = Math.max(0, Math.round(s.gramos - g));
      st.getRange(s.row, 4).setValue(nuevo);
      s.gramos = nuevo;
      descontados.push(`${s.id}: -${g} g (quedan ${nuevo} g)`);
    } else {
      avisos.push(`${t.label}: ${g} g (no encontrado en StockFilamento)`);
    }
  });

  const stamp = 'Sí (' + fmtDateEs(new Date(), true) + ')';
  ped.getRange(rowNum, COL_PEDIDO.STOCK_DESC).setValue(stamp);
  return {
    ok: true,
    stamp,
    descontados,
    avisos,
    msg: (descontados.length ? 'Descontado: ' + descontados.join(', ') : 'Sin gramos en stock para descontar') +
      (avisos.length ? ' · ⚠️ Pendientes: ' + avisos.join(', ') : '')
  };
}

// ============================================================================
// PDFs DIRECTOS DESDE HTML (SIN DriveApp · INSTANTÁNEOS · FIABLES)
// ============================================================================
function generarFacturaPDF(d, esFacturaOficial) {
  const emp = getEmpresa();
  const cfg = getConfigParams();
  const items = Array.isArray(d.items) ? d.items : [];
  let subtotal = 0;

  const rowsHtml = items.map((i, idx) => {
    const qty = Number(i.qty) || 1;
    const price = parseTotal(i.price);
    const tot = price > 0 ? qty * price : 0;
    subtotal += tot;
    const meta = [];
    if (i.size) meta.push('Talla: ' + escHtml(i.size));
    if (i.color) meta.push('Color: ' + escHtml(i.color));
    const notes = str(i.notes).replace(/\[para regalo\]\s*/i, '').trim();
    const isGift = /\[para regalo\]/i.test(str(i.notes));
    return `<tr style="background:${idx % 2 === 1 ? '#F7FAF8' : '#FFFFFF'}">
      <td style="padding:10px 12px;border-bottom:1px solid #E2EAE5;font-size:12px;color:#101916">
        <b>${escHtml(i.name || '')}</b>${isGift ? ' <span style="background:#FEF3C7;color:#92400E;padding:1px 6px;border-radius:4px;font-size:9.5px;font-weight:bold">REGALO</span>' : ''}
        ${meta.length ? `<div style="color:#4E5E57;font-size:10.5px;margin-top:2px">${meta.join(' · ')}</div>` : ''}
        ${notes ? `<div style="color:#4E5E57;font-size:10px;font-style:italic;margin-top:2px">Nota: ${escHtml(notes)}</div>` : ''}
      </td>
      <td style="padding:10px 8px;border-bottom:1px solid #E2EAE5;text-align:center;font-size:12px">${qty}</td>
      <td style="padding:10px 10px;border-bottom:1px solid #E2EAE5;text-align:right;font-size:12px">${price > 0 ? formatEur(price) : '—'}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #E2EAE5;text-align:right;font-size:12px;font-weight:bold">${tot > 0 ? formatEur(tot) : '—'}</td>
    </tr>`;
  }).join('');

  const totalFinal = subtotal > 0 ? subtotal : parseTotal(d.total);
  const baseImp = totalFinal / (1 + cfg.ivaRate);
  const iva = totalFinal - baseImp;
  const fechaStr = fmtDateEs(d.fecha || new Date(), false);
  const tituloDoc = esFacturaOficial ? 'FACTURA SIMPLIFICADA' : 'RESUMEN DE RESERVA';
  const numDoc = esFacturaOficial && d.num_factura ? d.num_factura : (d.codigo || '—');
  const estadoNota = esFacturaOficial
    ? 'Documento emitido tras confirmación de pago.'
    : 'Documento informativo de reserva. No se ha realizado ningún cobro todavía.';

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 14mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #101916; margin: 0; padding: 0; font-size: 12px; }
  </style></head><body>
    <table style="width:100%;border-collapse:collapse;background:${THEME.dark};color:#FFFFFF;border-radius:8px">
      <tr>
        <td style="padding:22px 24px">
          <div style="font-size:10px;letter-spacing:2px;color:${THEME.lime};font-weight:bold;text-transform:uppercase">${tituloDoc}</div>
          <div style="font-family:Georgia,serif;font-size:24px;font-weight:bold;margin-top:4px">${escHtml(emp.nombre)}</div>
          <div style="font-size:11px;color:#CBE3D8;margin-top:4px">Impresión 3D bajo demanda · ${escHtml(emp.web)}</div>
        </td>
        <td style="padding:22px 24px;text-align:right;vertical-align:top">
          <div style="font-size:10px;color:#CBE3D8;text-transform:uppercase;letter-spacing:1px">${esFacturaOficial ? 'Nº Factura' : 'Referencia'}</div>
          <div style="font-size:18px;font-weight:bold;color:${THEME.lime};margin-top:2px">${escHtml(numDoc)}</div>
          <div style="font-size:11px;color:#FFFFFF;margin-top:6px">Fecha: ${escHtml(fechaStr)}</div>
          ${esFacturaOficial && d.codigo ? `<div style="font-size:10px;color:#CBE3D8;margin-top:2px">Pedido: ${escHtml(d.codigo)}</div>` : ''}
        </td>
      </tr>
    </table>

    <table style="width:100%;border-collapse:collapse;margin-top:18px">
      <tr>
        <td style="width:50%;vertical-align:top;padding:12px 14px;background:#F4F7F5;border:1px solid #DAE3DE">
          <div style="font-size:9.5px;font-weight:bold;color:${THEME.primaryHi};letter-spacing:1px;text-transform:uppercase;margin-bottom:5px">Emisor</div>
          <b>${escHtml(emp.nombre)}</b><br>
          NIF: ${escHtml(emp.nif)}<br>
          ${escHtml(emp.direccion)}<br>
          ${escHtml(emp.email)}
        </td>
        <td style="width:4%"></td>
        <td style="width:46%;vertical-align:top;padding:12px 14px;background:#F4F7F5;border:1px solid #DAE3DE">
          <div style="font-size:9.5px;font-weight:bold;color:${THEME.primaryHi};letter-spacing:1px;text-transform:uppercase;margin-bottom:5px">Cliente</div>
          <b>${escHtml(d.nombre || '—')}</b><br>
          ${escHtml(d.email || '')}<br>
          ${d.telefono ? escHtml(d.telefono) + '<br>' : ''}
          ${d.punto_recogida && d.punto_recogida !== '—' ? 'Recogida: ' + escHtml(d.punto_recogida) : (d.direccion ? escHtml(d.direccion) : '')}
        </td>
      </tr>
    </table>

    <table style="width:100%;border-collapse:collapse;margin-top:18px;border:1px solid #DAE3DE">
      <thead>
        <tr style="background:${THEME.primary};color:#FFFFFF">
          <th style="padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase">Producto / Detalle</th>
          <th style="padding:10px 8px;text-align:center;font-size:11px;text-transform:uppercase;width:55px">Cant.</th>
          <th style="padding:10px 10px;text-align:right;font-size:11px;text-transform:uppercase;width:85px">P. Unit.</th>
          <th style="padding:10px 12px;text-align:right;font-size:11px;text-transform:uppercase;width:90px">Total</th>
        </tr>
      </thead>
      <tbody>${rowsHtml || `<tr><td colspan="4" style="padding:12px;color:#4E5E57">${escHtml(d.articulos_texto || 'Pedido personalizado')}</td></tr>`}</tbody>
    </table>

    <table style="width:48%;margin-left:52%;border-collapse:collapse;margin-top:14px">
      <tr><td style="padding:6px 8px;text-align:right;color:#4E5E57">Envío (recogida en punto):</td><td style="padding:6px 8px;text-align:right;color:${THEME.primaryHi};font-weight:bold">GRATIS</td></tr>
      <tr><td style="padding:6px 8px;text-align:right;color:#4E5E57">Base imponible:</td><td style="padding:6px 8px;text-align:right">${formatEur(baseImp)}</td></tr>
      <tr><td style="padding:6px 8px;text-align:right;color:#4E5E57">IVA (${Math.round(cfg.ivaRate * 100)}%):</td><td style="padding:6px 8px;text-align:right">${formatEur(iva)}</td></tr>
      <tr style="background:${THEME.soft}">
        <td style="padding:10px 10px;text-align:right;font-weight:bold;font-size:13px;border-top:2px solid ${THEME.primary}">${esFacturaOficial ? 'TOTAL PAGADO' : 'TOTAL ESTIMADO'}</td>
        <td style="padding:10px 10px;text-align:right;font-weight:bold;font-size:16px;color:${THEME.primaryHi};border-top:2px solid ${THEME.primary}">${formatEur(totalFinal)}</td>
      </tr>
    </table>

    <div style="margin-top:26px;padding:12px 14px;background:#F8FAF9;border-left:3px solid ${THEME.primary};font-size:10.5px;color:#4E5E57">
      ${estadoNota}${d.metodo_pago && d.metodo_pago !== '—' ? ' · Método de pago: <b>' + escHtml(d.metodo_pago) + '</b>.' : ''}
    </div>
    <div style="margin-top:12px;padding:11px 14px;background:#ECFDF5;border:1px solid #A7F3D0;border-radius:6px;font-size:10.5px;color:#065F46">
      <b>¿Algún problema o duda con tu pedido?</b> Escríbenos a <b>${escHtml(emp.email)}</b> o entra en <b>${escHtml(emp.web)}/contacto.html</b> indicando tu código <b>${escHtml(numDoc)}</b>.
    </div>
    <div style="margin-top:18px;text-align:center;font-size:10px;color:#7A8A82;border-top:1px solid #E2EAE5;padding-top:10px">
      Gracias por confiar en <b>${escHtml(emp.nombre)}</b> · ${escHtml(emp.email)} · ${escHtml(emp.web)}
    </div>
  </body></html>`;

  const safeBrand = slugify(emp.nombre) || 'tienda3d';
  const prefix = esFacturaOficial ? 'Factura' : 'Reserva';
  const fileName = `${prefix}_${slugify(numDoc) || 'pedido'}_${safeBrand}.pdf`;
  return Utilities.newBlob(html, 'text/html', fileName).getAs('application/pdf').setName(fileName);
}

function generarProduccionPDF_(d) {
  const emp = getEmpresa();
  const p = calcularProduccion_(d.items || []);
  const rowsHtml = p.lines.map(l => {
    const fTxt = l.found
      ? (l.filamentos.map(f => `${escHtml(f.label)}: <b>${Math.round(f.gramos)} g</b>${f.isDynamic ? ' [color cliente]' : ''}`).join('<br>') || 'Sin filamentos')
      : 'No encontrado en Productos';
    return `<tr>
      <td style="padding:9px 10px;border-bottom:1px solid #DAE3DE;text-align:center;font-weight:bold">${l.qty}×</td>
      <td style="padding:9px 10px;border-bottom:1px solid #DAE3DE"><b>${escHtml(l.name)}</b><br><span style="font-size:10.5px;color:#4E5E57">Talla: ${escHtml(l.size)}${l.color ? ' · Color pedido: ' + escHtml(l.color) : ''}</span></td>
      <td style="padding:9px 10px;border-bottom:1px solid #DAE3DE;font-size:11px">${fTxt}</td>
      <td style="padding:9px 10px;border-bottom:1px solid #DAE3DE;text-align:right">${fmtDur(l.durTotal)}</td>
    </tr>`;
  }).join('');

  const totRows = p.totales.map(t =>
    `<tr><td style="padding:6px 10px;border-bottom:1px solid #E2EAE5">${escHtml(t.label)}${t.isDynamic ? ' (color cliente)' : ''}${!t.matched ? ' ⚠️ NO EN STOCK' : ''}</td><td style="padding:6px 10px;border-bottom:1px solid #E2EAE5;text-align:right;font-weight:bold">${Math.round(t.gramos)} g</td></tr>`
  ).join('');

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:14mm}body{font-family:Arial,sans-serif;font-size:12px;color:#101916}</style></head><body>
    <div style="background:${THEME.dark};color:#fff;padding:16px 20px;border-radius:8px">
      <div style="font-size:10px;color:${THEME.lime};letter-spacing:1.5px;font-weight:bold">HOJA DE PRODUCCIÓN · TALLER</div>
      <div style="font-size:20px;font-weight:bold;margin-top:3px">Pedido ${escHtml(d.codigo || '—')} · ${escHtml(d.nombre || '')}</div>
      <div style="font-size:11px;color:#CBE3D8;margin-top:3px">${escHtml(emp.nombre)} · Fecha: ${fmtDateEs(new Date(), true)} · Recogida: ${escHtml(d.punto_recogida || d.direccion || '—')}</div>
    </div>
    ${str(d.notas) ? `<div style="margin-top:12px;padding:10px 12px;background:#FEF3C7;border-left:3px solid #D97706;font-size:11.5px"><b>Notas del cliente:</b> ${escHtml(d.notas)}</div>` : ''}
    <table style="width:100%;border-collapse:collapse;margin-top:14px;border:1px solid #DAE3DE">
      <thead><tr style="background:${THEME.primary};color:#fff"><th style="padding:8px;width:45px">Cant</th><th style="padding:8px;text-align:left">Pieza</th><th style="padding:8px;text-align:left">Filamentos reales</th><th style="padding:8px;text-align:right;width:85px">Tiempo</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <h3 style="margin:18px 0 6px;font-size:13px;color:${THEME.primaryHi}">Resumen total de filamento real</h3>
    <table style="width:60%;border-collapse:collapse;border:1px solid #DAE3DE">${totRows || '<tr><td style="padding:8px">—</td></tr>'}</table>
    <p style="margin-top:12px;font-size:13px"><b>⏱️ Tiempo total estimado de impresión:</b> ${fmtDur(p.totalMin)}</p>
  </body></html>`;

  const fileName = `Produccion_${slugify(d.codigo || 'pedido')}.pdf`;
  return Utilities.newBlob(html, 'text/html', fileName).getAs('application/pdf').setName(fileName);
}

// ============================================================================
// CORREOS HTML
// ============================================================================
function notifyAdmin(d) {
  const emp = getEmpresa();
  const subj = d.type === 'contact'
    ? `✉️ Contacto: ${d.nombre}`
    : (d.type === 'request' ? `✨ Diseño a medida ${d.codigo} — ${d.nombre}` : `🛒 Nuevo pedido ${d.codigo} — ${d.nombre}`);
  const opts = { to: ADMIN_EMAIL, subject: subj, htmlBody: emailResumen(d, true), name: emp.nombre };
  let pdfLog = 'Sin PDF';
  if (d.type !== 'contact' && d.type !== 'request' && Array.isArray(d.items) && d.items.length) {
    try {
      opts.attachments = [generarProduccionPDF_(d)];
      pdfLog = 'PDF producción OK';
    } catch (e) {
      pdfLog = 'PDF error: ' + e.message;
    }
  }
  try {
    MailApp.sendEmail(opts);
    if (d.codigo) registrarNotificacion(d.codigo, ADMIN_EMAIL, 'ADMIN', 'nuevo', 'OK', pdfLog);
  } catch (e) { Logger.log('Error correo admin: ' + e); }
}

function notifyClient(d) {
  if (!d.email || d.type === 'contact') return;
  const emp = getEmpresa();
  let att = null, pdfLog = 'Sin PDF';
  if (d.type !== 'request') {
    try {
      att = generarFacturaPDF(d, false);
      pdfLog = 'PDF reserva OK';
    } catch (e) {
      pdfLog = 'PDF ERROR: ' + e.message;
      Logger.log('Error PDF cliente: ' + e);
    }
  }
  const subj = d.type === 'request'
    ? `Hemos recibido tu idea ${d.codigo} · ${emp.nombre}`
    : `Reserva recibida ${d.codigo} · ${emp.nombre}`;
  const opts = { to: d.email, subject: subj, htmlBody: emailResumen(d, false, !!att), name: emp.nombre };
  if (att) opts.attachments = [att];
  try {
    MailApp.sendEmail(opts);
    if (d.codigo) registrarNotificacion(d.codigo, d.email, 'Reserva recibida', 'inicial', 'OK', pdfLog);
  } catch (e) {
    if (d.codigo) registrarNotificacion(d.codigo, d.email, '', 'inicial', 'ERROR', String(e));
  }
}

function trackingUrl_(emp, codigo, email) {
  const base = `https://${emp.web}/seguimiento.html`;
  if (!codigo || codigo === '—') return base;
  return `${base}?codigo=${encodeURIComponent(codigo)}&email=${encodeURIComponent(email || '')}`;
}

function emailResumen(d, esAdmin, tienePdf) {
  const emp = getEmpresa();
  const first = escHtml(str(d.nombre).split(' ')[0] || 'hola');
  const isContact = d.type === 'contact';
  const isRequest = d.type === 'request';
  const esRecogida = d.entrega === 'recogida' || /recogida/i.test(str(d.direccion));
  const trackUrl = trackingUrl_(emp, d.codigo, d.email);

  const itemsHtml = (d.items || []).map(i => {
    const rawNotes = str(i.notes);
    const esRegalo = /\[para regalo\]/i.test(rawNotes);
    const notaLimpia = rawNotes.replace(/\[para regalo\]\s*/i, '').trim();
    let chips = '';
    if (esRegalo) chips += `<span style="display:inline-block;background:#FEF3C7;color:#92400E;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:700;margin:0 4px 4px 0">🎁 PARA REGALO</span>`;
    if (i.color) chips += `<span style="display:inline-block;background:#E6F7F0;color:#065F46;padding:2px 8px;border-radius:4px;font-size:11px;margin:0 4px 4px 0">🎨 ${escHtml(i.color)}</span>`;
    if (i.size) chips += `<span style="display:inline-block;background:#F1F5F3;color:#101916;padding:2px 8px;border-radius:4px;font-size:11px;margin:0 0 4px 0">📐 ${escHtml(i.size)}</span>`;
    const notaLine = notaLimpia ? `<div style="margin-top:4px;font-size:12px;color:#4E5E57;font-style:italic">“${escHtml(notaLimpia)}”</div>` : '';
    return `<tr>
      <td style="padding:12px;border-bottom:1px solid #E7EFEA;font-size:14px;color:${THEME.ink}"><b>${escHtml(i.name)}</b>${chips ? '<div style="margin-top:6px">' + chips + '</div>' : ''}${notaLine}</td>
      <td style="padding:12px;border-bottom:1px solid #E7EFEA;text-align:center;font-size:14px;color:${THEME.muted}">×${i.qty || 1}</td>
      <td style="padding:12px;border-bottom:1px solid #E7EFEA;text-align:right;font-size:14px;font-weight:700;color:${THEME.ink}">${i.price ? formatEur(i.price * (i.qty || 1)) : '—'}</td>
    </tr>`;
  }).join('');

  const badgeTop = isContact ? 'MENSAJE DE CONTACTO' : (isRequest ? 'SOLICITUD A MEDIDA' : (esAdmin ? 'NUEVO PEDIDO RECIBIDO' : 'RESERVA RECIBIDA · SIN COBRO'));
  const intro = esAdmin
    ? `Ha entrado un nuevo registro de <b>${escHtml(d.nombre)}</b> (${escHtml(d.email)}${d.telefono ? ' · ' + escHtml(d.telefono) : ''}).`
    : (isRequest
      ? `¡Hola <b>${first}</b>!<br><br>Hemos recibido tu idea para una pieza a medida. La revisaremos con cariño y te responderemos en 24-48 h con una propuesta y precio cerrado.`
      : `¡Hola <b>${first}</b>!<br><br>Hemos recibido tu reserva correctamente. <b>No se te ha cobrado nada ahora.</b> Revisaremos tu pedido en 24-48 h y te enviaremos la confirmación${d.metodo_pago === 'efectivo' ? ' para pagar al recoger' : ' con tu enlace de pago seguro'}.`);

  const entregaBox = (!isContact && !isRequest)
    ? `<div style="background:${esRecogida ? '#ECFDF5' : '#F4F7F5'};border-left:4px solid ${THEME.primary};padding:13px 15px;border-radius:6px;margin:18px 0;font-size:13px;color:#065F46">
        <b>${esRecogida ? '📍 Recogida en punto · ENVÍO GRATIS' : '📦 Entrega'}</b><br>
        <span style="color:${THEME.ink}">${escHtml(d.punto_recogida || d.direccion || 'Punto de recogida acordado')}${d.metodo_pago ? ' · Pago: ' + escHtml(d.metodo_pago) : ''}</span>
      </div>`
    : '';

  const notasGenerales = str(d.notas)
    ? `<div style="background:#F8FAF9;border:1px solid #DAE3DE;border-radius:8px;padding:12px 14px;margin:14px 0;font-size:13px;color:${THEME.ink}"><b>Notas / mensaje:</b><br>${escHtml(d.notas).replace(/\n/g, '<br>')}</div>`
    : '';

  const tablaHtml = itemsHtml
    ? `<table style="width:100%;border-collapse:collapse;background:#FFFFFF;border:1px solid #DAE3DE;border-radius:8px;overflow:hidden;margin-top:14px">
        <thead><tr style="background:${THEME.soft}"><th style="padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.8px;color:${THEME.primaryHi}">Producto</th><th style="padding:10px 12px;text-align:center;font-size:11px;text-transform:uppercase;color:${THEME.primaryHi}">Cant.</th><th style="padding:10px 12px;text-align:right;font-size:11px;text-transform:uppercase;color:${THEME.primaryHi}">Total</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <table style="width:100%;margin-top:8px;font-size:14px">
        <tr><td style="padding:10px 4px;font-weight:700;color:${THEME.ink}">Total estimado</td><td style="padding:10px 4px;font-weight:800;color:${THEME.primaryHi};text-align:right;font-size:21px">${formatEur(d.total)}</td></tr>
      </table>`
    : '';

  const contactUrl = `${webBase}/contacto.html`;
  const boton = (!esAdmin && !isContact && !isRequest)
    ? `<div style="text-align:center;margin:24px 0 6px">
         <a href="${trackUrl}" style="display:inline-block;background:${THEME.primary};color:#fff;padding:13px 24px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:700;margin:4px">Seguir mi pedido →</a>
         <a href="${contactUrl}" style="display:inline-block;background:#FFFFFF;color:${THEME.primaryHi};border:1px solid ${THEME.primary};padding:12px 20px;border-radius:8px;text-decoration:none;font-size:13px;font-weight:700;margin:4px">¿Dudas? Contactar</a>
       </div>
       ${tienePdf ? `<p style="text-align:center;font-size:11px;color:${THEME.muted};margin-top:8px">📎 Adjuntamos tu resumen de reserva en PDF. Recibirás tu factura simplificada numerada al confirmar el pago.</p>` : ''}`
    : '';

  const produccion = esAdmin ? bloqueProduccion(d.items) : '';

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;background:${THEME.bg};padding:20px">
    <div style="background:#fff;border-radius:14px;overflow:hidden;border:1px solid #DAE3DE">
      <div style="background:linear-gradient(135deg,${THEME.dark},${THEME.dark2});color:#fff;padding:26px 24px;text-align:center">
        <div style="font-size:11px;letter-spacing:2px;color:${THEME.lime};font-weight:700;text-transform:uppercase">${badgeTop}</div>
        <div style="font-family:Georgia,serif;font-size:26px;font-weight:700;margin-top:6px">${escHtml(emp.nombre)}</div>
      </div>
      <div style="padding:26px 24px">
        <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:${THEME.ink}">${intro}</p>
        ${d.codigo && d.codigo !== '—' ? `<div style="background:${THEME.soft};border:1px dashed ${THEME.primary};border-radius:10px;padding:14px;text-align:center;margin-bottom:18px"><div style="font-size:10px;color:${THEME.muted};letter-spacing:1.5px;text-transform:uppercase;font-weight:700">Código de referencia</div><div style="font-family:monospace;font-size:24px;font-weight:800;color:${THEME.primaryHi};margin-top:4px;letter-spacing:2px">${escHtml(d.codigo)}</div></div>` : ''}
        ${tablaHtml}${notasGenerales}${entregaBox}${boton}${produccion}
      </div>
      <div style="background:#F8FAF9;padding:18px 20px;text-align:center;font-size:12px;color:${THEME.muted};border-top:1px solid #E7EFEA">
        <b>${escHtml(emp.nombre)}</b> · Impresión 3D bajo demanda<br>
        ${escHtml(emp.email)} · <a href="https://${escHtml(emp.web)}" style="color:${THEME.primaryHi};text-decoration:none">${escHtml(emp.web)}</a>
      </div>
    </div>
  </div>`;
}

function emailEstado(d) {
  const emp = getEmpresa();
  const msg = MENSAJES_ESTADO[d.estado] || 'Hemos actualizado el estado de tu pedido.';
  const trackUrl = trackingUrl_(emp, d.codigo, d.email);
  const pasos = ESTADOS.filter(x => x !== 'Cancelado');
  const idx = pasos.indexOf(d.estado);
  const cancelado = d.estado === 'Cancelado';

  const barra = cancelado ? '' : `<table style="width:100%;margin:22px 0;border-collapse:collapse"><tr>${
    pasos.map((p, i) => {
      const done = i <= idx;
      const bg = done ? THEME.primary : '#E5EAE7';
      const fg = done ? '#fff' : '#8A9891';
      return `<td style="text-align:center;width:${Math.floor(100 / pasos.length)}%;vertical-align:top;padding:0 2px">
        <div style="width:24px;height:24px;line-height:24px;border-radius:50%;background:${bg};color:${fg};font-size:11px;font-weight:700;margin:0 auto 5px">${i < idx ? '✓' : i + 1}</div>
        <div style="font-size:9px;color:${i === idx ? THEME.primaryHi : THEME.muted};font-weight:${i === idx ? '700' : '400'};line-height:1.2">${escHtml(p.split(' ')[0])}</div>
      </td>`;
    }).join('')
  }</tr></table>`;

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;background:${THEME.bg};padding:20px">
    <div style="background:#fff;border-radius:14px;overflow:hidden;border:1px solid #DAE3DE">
      <div style="background:linear-gradient(135deg,${THEME.dark},${THEME.dark2});color:#fff;padding:24px;text-align:center">
        <div style="font-size:11px;letter-spacing:2px;color:${THEME.lime};font-weight:700;text-transform:uppercase">ACTUALIZACIÓN DE PEDIDO</div>
        <div style="font-family:Georgia,serif;font-size:25px;font-weight:700;margin-top:5px">${escHtml(emp.nombre)}</div>
      </div>
      <div style="padding:26px 24px;text-align:center">
        <p style="font-size:16px;color:${THEME.ink};margin:0 0 8px">¡Hola <b>${escHtml(str(d.nombre).split(' ')[0])}</b>!</p>
        <p style="font-size:14px;color:${THEME.muted};margin:0 0 18px">Tu pedido <b>${escHtml(d.codigo)}</b> ha cambiado a:</p>
        <div style="background:${cancelado ? '#FEE2E2' : THEME.soft};border:1px solid ${cancelado ? '#FCA5A5' : THEME.border};border-radius:10px;padding:18px;margin:0 0 16px">
          <div style="font-family:Georgia,serif;font-size:24px;font-weight:700;color:${cancelado ? '#991B1B' : THEME.primaryHi}">${escHtml(d.estado)}</div>
        </div>
        ${barra}
        <p style="color:${THEME.ink};font-size:14px;line-height:1.6;max-width:440px;margin:12px auto 0">${escHtml(msg)}</p>
        ${d.conFactura ? `<p style="font-size:12px;color:${THEME.primaryHi};font-weight:700;margin-top:10px">📎 Factura simplificada nº ${escHtml(d.num_factura || '')} adjunta en PDF.</p>` : ''}
        ${d.punto_recogida && d.punto_recogida !== '—' ? `<p style="font-size:12px;color:${THEME.muted};margin-top:10px">📍 Punto de recogida: <b>${escHtml(d.punto_recogida)}</b></p>` : ''}
        <div style="margin-top:26px">
          <a href="${trackUrl}" style="display:inline-block;background:${THEME.primary};color:#fff;padding:13px 26px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:700">Ver seguimiento completo →</a>
        </div>
      </div>
      <div style="background:#F8FAF9;padding:16px;text-align:center;font-size:12px;color:${THEME.muted};border-top:1px solid #E7EFEA">
        ${escHtml(emp.nombre)} · <a href="https://${escHtml(emp.web)}" style="color:${THEME.primaryHi};text-decoration:none">${escHtml(emp.web)}</a>
      </div>
    </div>
  </div>`;
}

function enviarCorreoEstadoYFactura_(rowNum, nuevoEstado, enviarCorreo, forzarFactura) {
  const sh = getSheet();
  ensurePedidosExtraCols_(sh);
  const r = sh.getRange(rowNum, 1, 1, HEADERS_PEDIDO.length).getValues()[0];
  const email = str(r[COL_PEDIDO.EMAIL - 1]);
  const nombre = str(r[COL_PEDIDO.NOMBRE - 1]);
  const codigo = str(r[COL_PEDIDO.CODIGO - 1]);
  const entrega = str(r[COL_PEDIDO.ENTREGA - 1]);
  const punto = str(r[COL_PEDIDO.PUNTO_RECOGIDA - 1]);
  let numFact = str(r[COL_PEDIDO.NUM_FACTURA - 1]);

  const debeFacturar = forzarFactura || nuevoEstado === 'Pago recibido';
  if (debeFacturar && !numFact) {
    numFact = nextInvoiceNumber_();
    sh.getRange(rowNum, COL_PEDIDO.NUM_FACTURA).setValue(numFact);
  }

  let pdfLog = 'Sin PDF';
  if (enviarCorreo && email) {
    const emp = getEmpresa();
    let att = null;
    if (debeFacturar) {
      try {
        att = generarFacturaPDF({
          codigo, num_factura: numFact, fecha: r[0], nombre, email,
          telefono: str(r[COL_PEDIDO.TELEFONO - 1]),
          direccion: str(r[COL_PEDIDO.DIRECCION - 1]),
          punto_recogida: punto,
          metodo_pago: str(r[COL_PEDIDO.METODO_PAGO - 1]),
          total: parseTotal(r[COL_PEDIDO.TOTAL - 1]),
          articulos_texto: str(r[COL_PEDIDO.ARTICULOS - 1]),
          items: parseOrderItemsFromRow_(r)
        }, true);
        pdfLog = 'Factura PDF ' + numFact + ' OK';
      } catch (e) {
        pdfLog = 'PDF ERROR: ' + e.message;
      }
    }
    const opts = {
      to: email,
      subject: forzarFactura
        ? `Factura ${numFact} · Pedido ${codigo} — ${emp.nombre}`
        : `${codigo} · ${nuevoEstado} — ${emp.nombre}`,
      htmlBody: emailEstado({ codigo, nombre, email, estado: nuevoEstado, entrega, punto_recogida: punto, conFactura: !!att, num_factura: numFact }),
      name: emp.nombre
    };
    if (att) opts.attachments = [att];
    MailApp.sendEmail(opts);
    registrarNotificacion(codigo, email, nuevoEstado, forzarFactura ? 'factura' : 'estado', 'OK', pdfLog);
  }
  return { numFact, pdfLog };
}

// ============================================================================
// TRIGGERS Y EDICIÓN EN SHEETS
// ============================================================================
function borrarTriggersDuplicados() {
  ScriptApp.getProjectTriggers().forEach(t => {
    if (t.getHandlerFunction() === 'onEdit') ScriptApp.deleteTrigger(t);
  });
}

function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const sh = e.range.getSheet();
    const row = e.range.getRow(), col = e.range.getColumn();
    if (row < 2) return;

    if (sh.getName() === SHEET_NAME && col === COL_PEDIDO.ESTADO) {
      const nuevo = str(e.value), anterior = str(e.oldValue);
      if (!nuevo || nuevo === anterior) return;
      if (ESTADOS.indexOf(nuevo) === -1) { e.range.setNote('⚠️ Estado no válido.'); return; }

      const cfg = getConfigParams();
      if (nuevo === 'En fabricación' && cfg.descontarStockAuto) {
        try { descontarStockPedido_(row); } catch (err) { Logger.log('Auto stock: ' + err); }
      }

      if (!hasUI()) return;
      const r = sh.getRange(row, 1, 1, Math.min(sh.getLastColumn(), HEADERS_PEDIDO.length)).getValues()[0];
      const email = str(r[COL_PEDIDO.EMAIL - 1]);
      const nombre = str(r[COL_PEDIDO.NOMBRE - 1]);
      const codigo = str(r[COL_PEDIDO.CODIGO - 1]);
      if (!email) return;

      const ui = SpreadsheetApp.getUi();
      const extraFact = nuevo === 'Pago recibido' ? '\n📎 Se adjuntará automáticamente la Factura simplificada PDF.' : '';
      const resp = ui.alert(
        '📧 Avisar al cliente',
        `Pedido: ${codigo}\nNuevo estado: ${nuevo}\nCliente: ${nombre} (${email})${extraFact}\n\n¿Enviar correo ahora?`,
        ui.ButtonSet.YES_NO
      );

      if (resp === ui.Button.YES) {
        const res = enviarCorreoEstadoYFactura_(row, nuevo, true, false);
        e.range.setNote('📧 Enviado · ' + res.pdfLog + ' · ' + fmtDateEs(new Date(), true));
      } else {
        if (nuevo === 'Pago recibido') enviarCorreoEstadoYFactura_(row, nuevo, false, false);
        registrarNotificacion(codigo, email, nuevo, 'estado', 'NO', 'Usuario decidió no enviar');
      }
      return;
    }

    if (sh.getName() === PRODUCTOS_SHEET && col <= PROD_COL.MULT) {
      recalcProductRow(sh, row);
    }
    if (sh.getName() === PACKS_SHEET && col <= 8) {
      // Si escribe un pack nuevo en A o B, auto-crear ID, checkbox Activo y valores por defecto
      if ((col === 1 || col === 2) && str(e.value)) {
        const idCell = sh.getRange(row, 1), nmCell = sh.getRange(row, 2), chkCell = sh.getRange(row, 5);
        if (col === 2 && !str(idCell.getValue())) idCell.setValue(slugify(e.value));
        if (chkCell.getValue() === '' || chkCell.getValue() == null) {
          chkCell.clearDataValidations().insertCheckboxes().setValue(true);
        }
        sh.getRange(row, 1, 1, 2).setFontWeight('bold');
      }
      if (col === 6 && str(e.value)) {
        if (!str(sh.getRange(row, 7).getValue())) sh.getRange(row, 7).setValue(1);
        if (!str(sh.getRange(row, 8).getValue())) sh.getRange(row, 8).setValue('S');
      }
      recalcPacksSheet_();
    }
  } catch (err) {
    Logger.log('onEdit: ' + err);
  }
}

function registrarNotificacion(codigo, email, estado, tipo, resultado, detalle) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NOTIF_SHEET);
  if (!sh) {
    sh = ss.insertSheet(NOTIF_SHEET);
    sh.appendRow(['Fecha', 'Código', 'Email', 'Estado', 'Tipo', 'Resultado', 'Detalle / PDF']);
    sh.getRange(1, 1, 1, 7).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    sh.setTabColor(TAB_COLORS[NOTIF_SHEET]);
  }
  sh.appendRow([new Date(), codigo, email, estado, tipo, resultado, detalle || '']);
}

// ============================================================================
// GITHUB SYNC
// ============================================================================
function getGitHubConfig() {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('GITHUB_TOKEN');
  const owner = props.getProperty('GITHUB_OWNER');
  const repo = props.getProperty('GITHUB_REPO');
  const branch = props.getProperty('GITHUB_BRANCH') || 'main';
  if (!token || !owner || !repo) throw new Error('Falta configurar GITHUB_TOKEN, GITHUB_OWNER o GITHUB_REPO en Propiedades del script.');
  return { token, owner, repo, branch };
}
function getGitHubFile(path) {
  const cfg = getGitHubConfig();
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}?ref=${cfg.branch}`;
  const resp = UrlFetchApp.fetch(url, {
    headers: { 'Authorization': 'token ' + cfg.token, 'Accept': 'application/vnd.github.v3+json' },
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) throw new Error('GitHub GET ' + path + ' → ' + resp.getResponseCode());
  const data = JSON.parse(resp.getContentText());
  const content = Utilities.newBlob(Utilities.base64Decode(data.content.replace(/\s/g, ''))).getDataAsString();
  return { content, sha: data.sha };
}
function pushToGitHub(path, content, message) {
  const cfg = getGitHubConfig();
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`;
  const existing = getGitHubFile(path);
  const payload = {
    message,
    content: Utilities.base64Encode(content, Utilities.Charset.UTF_8),
    sha: existing.sha,
    branch: cfg.branch
  };
  const resp = UrlFetchApp.fetch(url, {
    method: 'PUT',
    headers: { 'Authorization': 'token ' + cfg.token, 'Accept': 'application/vnd.github.v3+json' },
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  const code = resp.getResponseCode();
  if (code !== 200 && code !== 201) throw new Error('GitHub PUT ' + path + ' → ' + code);
}

function pushBinaryToGitHub_(path, base64Clean, message) {
  const cfg = getGitHubConfig();
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${path}`;
  let existingSha = '';
  const check = UrlFetchApp.fetch(url + '?ref=' + encodeURIComponent(cfg.branch), {
    headers: { 'Authorization': 'token ' + cfg.token, 'Accept': 'application/vnd.github.v3+json' },
    muteHttpExceptions: true
  });
  if (check.getResponseCode() === 200) {
    try { existingSha = JSON.parse(check.getContentText()).sha || ''; } catch (e) {}
  }
  const payload = { message, content: base64Clean, branch: cfg.branch };
  if (existingSha) payload.sha = existingSha;
  const resp = UrlFetchApp.fetch(url, {
    method: 'PUT',
    headers: { 'Authorization': 'token ' + cfg.token, 'Accept': 'application/vnd.github.v3+json' },
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  const code = resp.getResponseCode();
  if (code !== 200 && code !== 201) throw new Error('Error subiendo imagen a GitHub (' + code + ').');
}

// ============================================================================
// CREAR / ACTUALIZAR HOJAS SIN BORRAR DATOS + MIGRACIÓN SEGURA DE PACKS v21
// ============================================================================
function actualizarHojasSinBorrar() {
  showAlert('✅ Hojas actualizadas', actualizarHojasSinBorrar_(false));
}
function actualizarHojasSinBorrar_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const creadas = [];

  // 1. Config
  let cfg = ss.getSheetByName(CONFIG_SHEET);
  const yearNow = String(new Date().getFullYear());
  if (!cfg) {
    cfg = ss.insertSheet(CONFIG_SHEET);
    cfg.getRange('A1:C1').setValues([['Parámetro', 'Valor', 'Ayuda']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    cfg.getRange('A2:C10').setValues([
      ['Coste por hora de trabajo (€)', 5, 'Mano de obra/impresora por hora'],
      ['Embalaje por pieza (€)', 0.30, 'Bolsa, caja o etiqueta por unidad'],
      ['Buffer para IRPF (0.20 = 20%)', 0.20, 'Colchón fiscal'],
      ['IVA (0.21 = 21%)', 0.21, 'IVA aplicable'],
      ['Modo de redondeo de precios', '.50 / .90', 'Exacto · .50 / .90 · .90 · .50 · Entero'],
      ['Alerta stock bajo filamento (g)', 250, 'Avisa si baja de estos gramos'],
      ['Serie factura', yearNow, 'Prefijo de facturas (ej: 2026-0001)'],
      ['Siguiente nº factura', 1, 'Se incrementa automáticamente'],
      ['Descontar stock al fabricar', false, 'Si es TRUE, descuenta al pasar a "En fabricación"']
    ]);
    cfg.setFrozenRows(1);
    cfg.setColumnWidth(1, 290).setColumnWidth(2, 130).setColumnWidth(3, 300);
    creadas.push(CONFIG_SHEET);
  } else {
    const keys = cfg.getRange(1, 1, Math.max(2, cfg.getLastRow()), 1).getValues().flat().map(normText);
    if (!keys.some(k => k.includes('redondeo'))) cfg.appendRow(['Modo de redondeo de precios', '.50 / .90', 'Exacto · .50 / .90 · .90 · .50 · Entero']);
    if (!keys.some(k => k.includes('alerta'))) cfg.appendRow(['Alerta stock bajo filamento (g)', 250, 'Avisa si baja de estos gramos']);
    if (!keys.some(k => k.includes('serie factura'))) cfg.appendRow(['Serie factura', yearNow, 'Prefijo de facturas (ej: 2026-0001)']);
    if (!keys.some(k => k.includes('siguiente') && k.includes('factura'))) cfg.appendRow(['Siguiente nº factura', 1, 'Se incrementa automáticamente']);
    if (!keys.some(k => k.includes('descontar stock'))) cfg.appendRow(['Descontar stock al fabricar', true, 'TRUE = descuenta al pasar a "En fabricación"']);
  }
  const cfgRows = cfg.getDataRange().getValues();
  for (let i = 1; i < cfgRows.length; i++) {
    const k = normText(cfgRows[i][0]);
    if (k.includes('redondeo')) {
      cfg.getRange(i + 1, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Exacto', '.50 / .90', '.90', '.50', 'Entero'], true).build());
    }
    if (k.includes('descontar stock')) cfg.getRange(i + 1, 2).insertCheckboxes();
  }
  cfg.setTabColor(TAB_COLORS[CONFIG_SHEET]);

  // 2. Pedidos (añadir columnas nuevas sin tocar datos)
  const ped = ss.getSheetByName(SHEET_NAME);
  if (ped) {
    ensurePedidosExtraCols_(ped);
    ped.setTabColor(TAB_COLORS[SHEET_NAME]);
  }

  // 3. Categorias
  let cat = ss.getSheetByName(CATEGORIAS_SHEET);
  if (!cat) {
    cat = ss.insertSheet(CATEGORIAS_SHEET);
    cat.getRange('A1:C1').setValues([['ID', 'Nombre', 'Activo']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    cat.getRange(2, 1, 5, 3).setValues([
      ['navidad', 'Navidad', true], ['decoracion', 'Decoración', true],
      ['llaveros', 'Llaveros', true], ['personalizable', 'Personalizable', true],
      ['miniaturas', 'Miniaturas', true]
    ]);
    cat.getRange(2, 3, 20, 1).insertCheckboxes();
    cat.setFrozenRows(1);
    creadas.push(CATEGORIAS_SHEET);
  }
  cat.setTabColor(TAB_COLORS[CATEGORIAS_SHEET]);

  // 4. StockFilamento (añade columna Proveedor/Enlace si falta)
  let stock = ss.getSheetByName(STOCK_SHEET);
  if (!stock) {
    stock = ss.insertSheet(STOCK_SHEET);
    stock.getRange('A1:F1').setValues([['ID', 'Material', 'Color', 'Gramos disponibles', 'Precio por kg (€)', 'Proveedor / Enlace']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    stock.setFrozenRows(1);
    stock.getRange('D2:D200').setNumberFormat('#,##0" g"');
    stock.getRange('E2:E200').setNumberFormat('#,##0.00" €"');
    creadas.push(STOCK_SHEET);
  } else if (stock.getLastColumn() < 6) {
    stock.getRange(1, 6).setValue('Proveedor / Enlace').setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    stock.setColumnWidth(6, 200);
  }
  stock.setTabColor(TAB_COLORS[STOCK_SHEET]);

  // 5. Productos (nota útil sobre *)
  const prod = ss.getSheetByName(PRODUCTOS_SHEET);
  if (prod) {
    prod.getRange(1, PROD_COL.FIL1).setNote('💡 Añade un * al final (ej: PLA-VERDE*) si este filamento cambia al color que elija el cliente.');
    prod.setTabColor(TAB_COLORS[PRODUCTOS_SHEET]);
  }

  // 6. Packs (vertical ilimitado · migra si existía el formato horizontal v21)
  let pk = ss.getSheetByName(PACKS_SHEET);
  if (!pk) {
    writePacksSheet_([
      {
        id: 'pack-mesa-navidena', nombre: 'Pack Mesa Navideña', descuento: 10, activo: true,
        descripcion: 'Todo lo que necesitas para una mesa de Navidad con carácter, en un solo pedido y con descuento.',
        items: [
          { id: 'Aro-para-Servilleta', cantidad: 4, talla: 'S' },
          { id: 'cuenco-de-caramelo', cantidad: 1, talla: 'S' },
          { id: 'Arbol-de-Navidad', cantidad: 1, talla: 'S' }
        ]
      },
      {
        id: 'pack-bolas-navidad', nombre: 'Pack Bolas y Lazo', descuento: 15, activo: true,
        descripcion: 'Decora tu árbol con tres piezas divertidas y ahorra comprándolas juntas.',
        items: [
          { id: 'Bola-de-Stich', cantidad: 1, talla: 'S' },
          { id: 'Bola-de-Snoopy', cantidad: 1, talla: 'S' },
          { id: 'Lazo-Navideño', cantidad: 1, talla: 'S' }
        ]
      }
    ]);
    creadas.push(PACKS_SHEET + ' (vertical)');
  } else {
    const h5 = normText(pk.getRange(1, 5).getValue());
    if (h5.includes('prod 1')) {
      // Migrar automáticamente de v21 horizontal a v22 vertical guardando copia
      if (!ss.getSheetByName('Packs_backup_v21')) {
        const bak = pk.copyTo(ss);
        bak.setName('Packs_backup_v21');
        bak.hideSheet();
      }
      const oldRows = pk.getDataRange().getValues().slice(1);
      const migrated = [];
      oldRows.forEach(r => {
        const nombre = str(r[1]);
        if (!str(r[0]) && !nombre) return;
        const items = [];
        [[4,5,6],[7,8,9],[10,11,12],[13,14,15]].forEach(([ci,cc,ct]) => {
          if (str(r[ci])) items.push({ id: str(r[ci]), cantidad: Math.max(1, parseInt(r[cc], 10) || 1), talla: str(r[ct]) || 'S' });
        });
        migrated.push({ id: str(r[0]) || slugify(nombre), nombre, descuento: num(r[2]), descripcion: str(r[3]), activo: r[16] === true, items });
      });
      writePacksSheet_(migrated);
      creadas.push('Packs (migrado a vertical)');
    } else {
      // Re-escribe manteniendo todos tus packs para limpiar desplegables rotos de v21 y recalcular
      writePacksSheet_(readPacksSheet_());
      creadas.push('Packs (validaciones reparadas)');
    }
  }

  // 7. Gastos (nueva hoja para beneficio neto real)
  let gas = ss.getSheetByName(GASTOS_SHEET);
  if (!gas) {
    gas = ss.insertSheet(GASTOS_SHEET);
    gas.getRange('A1:F1').setValues([['Fecha', 'Concepto', 'Categoría', 'Importe (€)', 'Proveedor', 'Notas']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    gas.setFrozenRows(1);
    gas.getRange('A2:A500').setNumberFormat('dd/MM/yyyy');
    gas.getRange('D2:D500').setNumberFormat('#,##0.00" €"');
    const gRule = SpreadsheetApp.newDataValidation().requireValueInList(CATEGORIAS_GASTO, true).setAllowInvalid(true).build();
    gas.getRange('C2:C500').setDataValidation(gRule);
    [105, 220, 155, 105, 150, 220].forEach((w, i) => gas.setColumnWidth(i + 1, w));
    creadas.push(GASTOS_SHEET);
  }
  gas.setTabColor(TAB_COLORS[GASTOS_SHEET]);

  // 8. InicioWeb
  let ini = ss.getSheetByName(INICIO_SHEET);
  if (!ini) {
    ini = ss.insertSheet(INICIO_SHEET);
    ini.getRange('A1:C1').setValues([['Clave (no tocar)', 'Valor (edita aquí)', 'Dónde aparece']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
    const filasIni = [
      ['marca_nombre', 'Estudio Terra', 'Logo, pie, correos y factura PDF'],
      ['marca_email', 'hola@estudioterra.com', 'Correo público de contacto y pie'],
      ['marca_nif', 'TU_NIF_AQUI', 'Factura simplificada PDF'],
      ['marca_direccion', 'TU_DIRECCION_AQUI', 'Factura PDF y pie de correos'],
      ['marca_web', 'lafabricadeangel.sesionesocus.workers.dev', 'Enlaces en correos'],
      ['anuncio_1_titulo', 'Envío gratis siempre', 'Barra superior · slide 1 (negrita)'],
      ['anuncio_1_texto', 'Recogida en tu punto de entrega', 'Barra superior · slide 1'],
      ['anuncio_2_titulo', 'Encarga antes del 15/12', 'Barra superior · slide 2 (negrita)'],
      ['anuncio_2_texto', 'Y llega a tiempo a Navidad', 'Barra superior · slide 2'],
      ['anuncio_3_titulo', 'Reserva sin pagar ahora', 'Barra superior · slide 3 (negrita)'],
      ['anuncio_3_texto', 'Te enviamos el enlace de pago al revisar tu pedido', 'Barra superior · slide 3'],
      ['hero_titulo', 'Impresión 3D | hecha para ti', 'Título portada (usa | para salto de línea)'],
      ['hero_subtitulo', 'Regalos y piezas únicas bajo demanda. Personaliza y reserva sin pagar ahora.', 'Subtítulo portada'],
      ['mas_pedidos_1', 'Cuenco-de-Papa-Noel', '1º en "Los más pedidos"'],
      ['mas_pedidos_2', 'Bola-de-Stich', '2º en "Los más pedidos"'],
      ['mas_pedidos_3', 'Casa-Navideña-Kit', '3º en "Los más pedidos"'],
      ['navidad_etiqueta', '🎄 Colección Navidad', 'Etiqueta bloque Navidad'],
      ['navidad_titulo', 'Regalos para esta Navidad', 'Título bloque Navidad'],
      ['navidad_subtitulo', 'Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.', 'Subtítulo bloque Navidad'],
      ['navidad_prod_1', '', 'Opcional · 1º en bloque Navidad'],
      ['navidad_prod_2', '', 'Opcional · 2º en bloque Navidad'],
      ['navidad_prod_3', '', 'Opcional · 3º en bloque Navidad'],
      ['inicio_cats', 'navidad, packs, decoracion, llaveros', 'Hasta 4 IDs de categoría en inicio']
    ];
    ini.getRange(2, 1, filasIni.length, 3).setValues(filasIni);
    ini.getRange(2, 1, filasIni.length, 1).setBackground('#F1F5F3').setFontColor('#4E5E57').setFontSize(9);
    ini.setFrozenRows(1);
    ini.setColumnWidth(1, 185).setColumnWidth(2, 340).setColumnWidth(3, 290);
    creadas.push(INICIO_SHEET);
  }
  // Estilizar InicioWeb visualmente por secciones + desplegables de producto (sin borrar valores)
  ini.setHiddenGridlines(true);
  ini.getRange(1, 1, 1, 3).setBackground(THEME.dark).setFontColor('#FFFFFF').setFontWeight('bold').setVerticalAlignment('middle');
  ini.setRowHeight(1, 30);
  const iniVals = ini.getDataRange().getValues();
  const prodRuleIni = prod ? SpreadsheetApp.newDataValidation().requireValueInRange(prod.getRange('A2:A500'), true).setAllowInvalid(true).build() : null;
  for (let i = 1; i < iniVals.length; i++) {
    const k = str(iniVals[i][0]);
    const r = i + 1;
    let tint = '#FFFFFF';
    if (k.startsWith('marca_')) tint = '#EFF6FF';
    else if (k.startsWith('anuncio_')) tint = '#FEFCE8';
    else if (k.startsWith('hero_') || k.startsWith('mas_pedidos_')) tint = '#ECFDF5';
    else if (k.startsWith('navidad_')) tint = '#FEF2F2';
    else if (k.startsWith('inicio_')) tint = '#F5F3FF';
    ini.getRange(r, 1).setBackground(tint).setFontColor('#4E5E57').setFontSize(9).setVerticalAlignment('middle');
    ini.getRange(r, 2).setBackground('#FFFFFF').setFontWeight('bold').setWrap(true).setVerticalAlignment('middle')
      .setBorder(true, true, true, true, false, false, '#CBD5CE', SpreadsheetApp.BorderStyle.SOLID);
    ini.getRange(r, 3).setBackground(tint).setFontColor('#4E5E57').setFontSize(9.5).setVerticalAlignment('middle');
    ini.setRowHeight(r, 26);
    if (prodRuleIni && (k.startsWith('mas_pedidos_') || k.startsWith('navidad_prod_'))) {
      ini.getRange(r, 2).setDataValidation(prodRuleIni);
    }
  }
  ini.setTabColor(TAB_COLORS[INICIO_SHEET]);

  // 9. Guias (1 punto por línea con Alt+Enter — ya NO hace falta poner ;)
  let gui = ss.getSheetByName(GUIAS_SHEET);
  if (!gui) {
    gui = ss.insertSheet(GUIAS_SHEET);
    gui.getRange('A1:F1').setValues([['ID', 'Etiqueta', 'Título', 'Introducción', 'Puntos clave (1 por línea)', 'Activo']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setVerticalAlignment('middle');
    gui.getRange(2, 1, 4, 6).setValues([
      ['litofania', 'Litofanías', 'Cómo elegir la foto perfecta para tu litofanía',
        'Una litofanía convierte una foto en relieve que se ve al trasluz. El resultado depende mucho de la imagen de partida.',
        '• Elige fotos con buen contraste entre luces y sombras.\n• Los retratos de cerca y con fondo sencillo funcionan mejor.\n• Evita fotos borrosas o muy oscuras.\n• Envíanos el archivo original, no una captura de WhatsApp.\n• Necesitará una luz detrás para lucir al máximo.', true],
      ['materiales', 'Materiales', 'Material y acabado: cómo elegir',
        'Cada material se comporta distinto. Si dudas, escríbelo en las notas y te recomendamos.',
        '• PLA: el más habitual en decoración, rígido y con buen acabado.\n• PETG: más resistente a golpes y humedad para uso diario.\n• Resina: más detalle en miniaturas pequeñas, pero más frágil.\n• Los acabados mates disimulan mejor las líneas de capa.', true],
      ['cuidado', 'Cuidado', 'Cómo cuidar tus piezas impresas en 3D',
        'Con unos mínimos cuidados una pieza impresa dura años.',
        '• Límpiala con un paño suave seco o ligeramente húmedo.\n• No uses lavavajillas ni agua caliente.\n• Mantenla lejos de radiadores y del sol directo prolongado.\n• Evita golpes o tirones en partes finas.', true],
      ['a-medida', 'A medida', 'Cómo preparar tu pedido a medida',
        'Cuanta más información nos des, más rápido y mejor te podemos proponer una pieza.',
        '• Cuéntanos para qué la quieres y dónde va a estar.\n• Indica medidas aproximadas.\n• Adjunta fotos, bocetos o referencias.\n• Si lleva texto, escríbelo exactamente como lo quieres.\n• Dinos colores y presupuesto orientativo.', true]
    ]);
    gui.getRange(2, 6, 50, 1).insertCheckboxes();
    gui.setFrozenRows(1);
    creadas.push(GUIAS_SHEET);
  } else {
    gui.getRange(1, 5).setValue('Puntos clave (1 por línea)');
  }
  // Formato tipo tarjeta limpia (sin cuadrícula, texto envuelto y filas cómodas)
  gui.setHiddenGridlines(true);
  gui.setRowHeight(1, 32);
  [105, 110, 225, 250, 410, 62].forEach((w, i) => gui.setColumnWidth(i + 1, w));
  const gLast = Math.max(2, gui.getLastRow());
  for (let r = 2; r <= gLast; r++) {
    const bg = r % 2 === 0 ? '#FFFFFF' : '#F4F7F5';
    gui.getRange(r, 1, 1, 6).setBackground(bg).setWrap(true).setVerticalAlignment('top')
      .setBorder(true, false, true, false, false, false, '#CBD5CE', SpreadsheetApp.BorderStyle.SOLID);
    gui.getRange(r, 3).setFontWeight('bold');
    gui.setRowHeight(r, 105);
  }
  gui.setTabColor(TAB_COLORS[GUIAS_SHEET]);
  // Columnas extra opcionales en Guias para soportar artículos de Blog sin romper guías previas
  if (gui.getLastColumn() < 9) {
    const extraH = ['Tipo (guia/blog)', 'Fecha', 'Portada / Secciones JSON'];
    for (let c = 7; c <= 9; c++) {
      if (!str(gui.getRange(1, c).getValue())) {
        gui.getRange(1, c).setValue(extraH[c - 7]).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setVerticalAlignment('middle');
      }
    }
    gui.setColumnWidth(7, 92).setColumnWidth(8, 105).setColumnWidth(9, 170);
  }

  // 10. CasosExito (proyectos a medida detallados → contenido.js)
  let cas = ss.getSheetByName(CASOS_SHEET);
  if (!cas) {
    cas = ss.insertSheet(CASOS_SHEET);
    const ch = ['ID', 'Título', 'Fecha', 'Portada (img/...)', 'Resumen', 'Material', 'Medidas', 'Plazo', 'El encargo', 'Proceso', 'Resultado', 'Fotos extra (1/línea)', 'Activo'];
    cas.getRange(1, 1, 1, ch.length).setValues([ch]).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setVerticalAlignment('middle');
    cas.getRange(2, 1, 1, ch.length).setValues([[
      'virgen-medalla', 'Diseño de una Virgen para una medalla grande', '', 'img/caso-virgen-medalla.jpg',
      '', '', '', '', '', '', '',
      'img/caso-virgen-medalla-1.jpg\nimg/caso-virgen-medalla-2.jpg\nimg/caso-virgen-medalla-3.jpg', true
    ]]);
    cas.getRange(2, 13, 50, 1).insertCheckboxes();
    cas.setFrozenRows(1);
    cas.setHiddenGridlines(true);
    [120, 210, 100, 170, 210, 110, 100, 90, 210, 210, 210, 190, 62].forEach((w, i) => cas.setColumnWidth(i + 1, w));
    creadas.push(CASOS_SHEET);
  }
  cas.setTabColor(TAB_COLORS[CASOS_SHEET]);

  // 11. GaleriaMedida (fotos rápidas de trabajos → contenido.js)
  let gal = ss.getSheetByName(GALERIA_SHEET);
  if (!gal) {
    gal = ss.insertSheet(GALERIA_SHEET);
    gal.getRange('A1:D1').setValues([['Foto (img/...)', 'Título', 'Descripción corta', 'Activo']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setVerticalAlignment('middle');
    gal.getRange(2, 1, 3, 4).setValues([
      ['img/a-medida-1.jpg', 'Título del trabajo 1', 'Una frase sobre este encargo.', true],
      ['img/a-medida-2.jpg', 'Título del trabajo 2', '', true],
      ['img/a-medida-3.jpg', 'Título del trabajo 3', '', true]
    ]);
    gal.getRange(2, 4, 50, 1).insertCheckboxes();
    gal.setFrozenRows(1);
    gal.setHiddenGridlines(true);
    [210, 210, 300, 62].forEach((w, i) => gal.setColumnWidth(i + 1, w));
    creadas.push(GALERIA_SHEET);
  }
  gal.setTabColor(TAB_COLORS[GALERIA_SHEET]);

  // 12. PlantillasCorreo (respuestas listas para A medida, Generadores y Pedidos)
  let plt = ss.getSheetByName(PLANTILLAS_SHEET);
  if (!plt) {
    plt = ss.insertSheet(PLANTILLAS_SHEET);
    const ph = ['ID', 'Categoría', 'Nombre plantilla', 'Asunto', 'Cuerpo (usa {nombre} {codigo} {precio} {plazo} {punto} {extra})', 'Estado sugerido'];
    plt.getRange(1, 1, 1, ph.length).setValues([ph]).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setVerticalAlignment('middle');
    plt.getRange(2, 1, 7, 6).setValues(defaultEmailTemplates_());
    plt.setFrozenRows(1);
    plt.setHiddenGridlines(true);
    [130, 105, 220, 260, 420, 155].forEach((w, i) => plt.setColumnWidth(i + 1, w));
    plt.getRange(2, 5, 20, 1).setWrap(true);
    creadas.push(PLANTILLAS_SHEET);
  }
  plt.setTabColor(TAB_COLORS[PLANTILLAS_SHEET]);

  // 13. Mermas (impresiones fallidas / purgas que restan stock real)
  let mer = ss.getSheetByName(MERMAS_SHEET);
  if (!mer) {
    mer = ss.insertSheet(MERMAS_SHEET);
    mer.getRange('A1:F1').setValues([['Fecha', 'Filamento (ID)', 'Gramos perdidos', 'Coste aprox (€)', 'Motivo / Pieza', 'Pedido']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setVerticalAlignment('middle');
    mer.setFrozenRows(1);
    mer.getRange('A2:A500').setNumberFormat('dd/MM/yyyy HH:mm');
    mer.getRange('C2:C500').setNumberFormat('#,##0" g"');
    mer.getRange('D2:D500').setNumberFormat('#,##0.00" €"');
    [130, 150, 115, 110, 260, 110].forEach((w, i) => mer.setColumnWidth(i + 1, w));
    creadas.push(MERMAS_SHEET);
  }
  mer.setTabColor(TAB_COLORS[MERMAS_SHEET]);

  // 14. InventariosStock (recuentos reales de filamento y desfases)
  let inv = ss.getSheetByName(INVENTARIO_SHEET);
  if (!inv) {
    inv = ss.insertSheet(INVENTARIO_SHEET);
    inv.getRange('A1:J1').setValues([['Fecha', 'ID Inventario', 'Filamento (ID)', 'Material / Color', 'Teórico (g)', 'Real (g)', 'Diferencia (g)', 'Precio/kg (€)', 'Impacto (€)', 'Notas']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setVerticalAlignment('middle');
    inv.setFrozenRows(1);
    inv.getRange('A2:A1000').setNumberFormat('dd/MM/yyyy HH:mm');
    inv.getRange('E2:G1000').setNumberFormat('#,##0" g"');
    inv.getRange('H2:I1000').setNumberFormat('#,##0.00" €"');
    [125, 130, 125, 160, 88, 82, 95, 92, 92, 220].forEach((w, i) => inv.setColumnWidth(i + 1, w));
    creadas.push(INVENTARIO_SHEET);
  }
  inv.setTabColor(TAB_COLORS[INVENTARIO_SHEET]);

  // 15. Colecciones (temporadas autogestionables: activar/desactivar sin borrar)
  let colSh = ss.getSheetByName(COLECCIONES_SHEET);
  if (!colSh) {
    colSh = ss.insertSheet(COLECCIONES_SHEET);
    colSh.getRange('A1:I1').setValues([['ID', 'Etiqueta', 'Título', 'Subtítulo', 'Categoría', 'Productos (IDs coma)', 'Texto botón', 'Color fondo', 'Activa']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF').setVerticalAlignment('middle');
    colSh.setFrozenRows(1);
    const im = getInicioMap();
    const seedIds = [im['navidad_prod_1'], im['navidad_prod_2'], im['navidad_prod_3']].filter(Boolean).join(', ');
    colSh.getRange('A2:I2').setValues([[
      'navidad',
      im['navidad_etiqueta'] || '🎄 Colección Navidad',
      im['navidad_titulo'] || 'Regalos para esta Navidad',
      im['navidad_subtitulo'] || 'Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.',
      'navidad',
      seedIds,
      'Ver la colección →',
      '#0C1F19',
      true
    ]]);
    colSh.getRange('I2:I100').insertCheckboxes();
    [120, 175, 220, 280, 125, 220, 155, 105, 72].forEach((w, i) => colSh.setColumnWidth(i + 1, w));
    creadas.push(COLECCIONES_SHEET);
  }
  colSh.setTabColor(TAB_COLORS[COLECCIONES_SHEET]);

  // Colores de pestañas secundarias
  [CLIENTES_SHEET, NOTIF_SHEET, FINANZAS_SHEET].forEach(n => {
    const s = ss.getSheetByName(n);
    if (s) s.setTabColor(TAB_COLORS[n]);
  });

  actualizarDashboard();
  return creadas.length
    ? 'Actualizado: ' + creadas.join(', ') + '. Tus datos anteriores siguen intactos.'
    : 'Todas las hojas estaban listas. Pestañas, colores y Dashboard actualizados.';
}

function defaultEmailTemplates_() {
  return [
    ['presupuesto-medida', 'A medida', '💰 Presupuesto cerrado (A medida)',
      'Propuesta y presupuesto {codigo} — {marca}',
      '¡Hola {nombre}!\n\nHemos revisado tu idea ({codigo}) y nos encanta el proyecto. Te pasamos nuestro presupuesto cerrado:\n\n{extra}\n\nSi te encaja, solo tienes que completar el pago en el botón de abajo (o responder a este correo si prefieres ajustar algún detalle) y nos ponemos a diseñarla e imprimirla.',
      'Enlace de pago enviado'],
    ['generador-preview', 'Generador', '🎨 Confirmar diseño antes de imprimir',
      '¿Te gusta cómo queda tu pieza {codigo}? — {marca}',
      '¡Hola {nombre}!\n\nYa tenemos preparado el archivo 3D de tu pedido personalizado ({codigo}). Antes de lanzarlo a la impresora queremos confirmar contigo estos detalles:\n\n{extra}\n\nRespóndenos con un «OK» si lo ves perfecto o dinos cualquier cambio que quieras hacer.',
      ''],
    ['generador-foto', 'Generador', '📷 Pedir foto con más calidad (Litofanía)',
      'Necesitamos otra foto para tu litofanía {codigo} — {marca}',
      '¡Hola {nombre}!\n\nAl preparar tu litofanía ({codigo}) hemos visto que la imagen tiene poca resolución o contraste y no quedaría tan nítida como nos gustaría.\n\n{extra}\n\n¿Nos podrías responder a este mismo correo adjuntando la foto original (sin pasar por WhatsApp) o una con mejor luz? Así te garantizamos un resultado espectacular.',
      ''],
    ['enlace-pago', 'Pedido', '💳 Enviar enlace de pago',
      'Enlace de pago para tu pedido {codigo} — {marca}',
      '¡Hola {nombre}!\n\nHemos revisado tu reserva ({codigo}) y está todo listo para fabricarla.\n\n{extra}\n\nEn cuanto completes el pago en el botón de abajo, recibirás tu factura simplificada en PDF y pondremos tus piezas en marcha.',
      'Enlace de pago enviado'],
    ['listo-recoger', 'Pedido', '📍 ¡Listo para recoger!',
      '¡Tu pedido {codigo} ya está listo! — {marca}',
      '¡Hola {nombre}!\n\n¡Buenas noticias! Tu pedido ({codigo}) ha salido genial de la impresora y ya está empaquetado.\n\nPunto de recogida: {punto}\n{extra}\n\nRespóndenos para cuadrar el día y la hora que mejor te vengan. ¡Muchas gracias!',
      'Enviado'],
    ['duda-color', 'Pedido', '🧵 Confirmar color / detalle',
      'Una consulta rápida sobre tu pedido {codigo} — {marca}',
      '¡Hola {nombre}!\n\nAntes de empezar a imprimir tu pedido ({codigo}), queríamos confirmarte un pequeño detalle:\n\n{extra}\n\nEn cuanto nos respondas lo ponemos en marcha.',
      ''],
    ['mensaje-libre', 'General', '✉️ Mensaje libre con diseño de marca',
      'Sobre tu pedido {codigo} — {marca}',
      '¡Hola {nombre}!\n\n{extra}\n\nCualquier duda, solo tienes que responder a este correo.',
      '']
  ];
}

function getDashboardAnalytics_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const byStatus = {};
  ESTADOS.forEach(e => { byStatus[e] = 0; });
  const prodCount = {};
  const clientsSet = {};
  let pedidosValidos = 0, totalHistorico = 0;

  const ped = ss.getSheetByName(SHEET_NAME);
  if (ped && ped.getLastRow() > 1) {
    ped.getDataRange().getValues().slice(1).forEach(r => {
      const est = str(r[COL_PEDIDO.ESTADO - 1]) || 'Reserva recibida';
      if (Object.prototype.hasOwnProperty.call(byStatus, est)) byStatus[est]++;
      const tipo = str(r[COL_PEDIDO.TIPO - 1]);
      if (tipo === 'Contacto') return;
      const email = str(r[COL_PEDIDO.EMAIL - 1]).toLowerCase();
      if (email) clientsSet[email] = true;
      if (est !== 'Cancelado') {
        pedidosValidos++;
        totalHistorico += parseTotal(r[COL_PEDIDO.TOTAL - 1]);
        parseOrderItemsFromRow_(r).forEach(it => {
          const nm = str(it.name);
          if (!nm) return;
          prodCount[nm] = (prodCount[nm] || 0) + (Number(it.qty) || 1);
        });
      }
    });
  }
  const topProductos = Object.entries(prodCount)
    .sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([nombre, unidades]) => ({ nombre, unidades }));
  const ticketMedio = pedidosValidos ? r2(totalHistorico / pedidosValidos) : 0;
  return {
    byStatus, topProductos, ticketMedio,
    totalClientes: Object.keys(clientsSet).length,
    pedidosValidos, totalHistorico: r2(totalHistorico)
  };
}

function actualizarDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(DASH_SHEET);
  if (!sh) sh = ss.insertSheet(DASH_SHEET, 0);
  sh.clear();
  sh.setHiddenGridlines(true);
  sh.setTabColor(TAB_COLORS[DASH_SHEET]);

  const emp = getEmpresa();
  const cfg = getConfigParams();
  const st = getQuickStats();
  const an = getDashboardAnalytics_();

  sh.setColumnWidth(1, 18);
  [180, 175, 165, 155, 22, 185, 95].forEach((w, i) => sh.setColumnWidth(i + 2, w));

  // Banner principal
  sh.getRange('B2:H3').merge()
    .setValue(`⚡  ${emp.nombre}   ·   Centro de control`)
    .setBackground(THEME.dark).setFontColor('#FFFFFF').setFontFamily('Georgia')
    .setFontSize(18).setFontWeight('bold').setVerticalAlignment('middle');
  sh.getRange('B4:H4').merge()
    .setValue('Actualizado: ' + fmtDateEs(new Date(), true) + '   ·   Menú ⚡ > "🖥️ Abrir Mini-App aquí" para gestionar todo de forma visual.')
    .setBackground(THEME.soft).setFontColor(THEME.primaryHi).setFontSize(9.5).setVerticalAlignment('middle');
  sh.setRowHeight(2, 24); sh.setRowHeight(3, 24); sh.setRowHeight(4, 24);

  // Fila 1 de KPIs (Finanzas & Activos)
  const kpiCard = (r, c, lbl, val, colr, bg) => {
    sh.getRange(r, c).setValue(lbl).setFontSize(7.5).setFontWeight('bold').setFontColor(THEME.muted).setBackground(bg || '#FFFFFF').setHorizontalAlignment('center').setVerticalAlignment('bottom');
    sh.getRange(r + 1, c).setValue(val).setFontSize(16).setFontWeight('bold').setFontColor(colr).setBackground(bg || '#FFFFFF').setHorizontalAlignment('center').setVerticalAlignment('middle');
    sh.getRange(r, c, 2, 1).setBorder(true, true, true, true, false, false, '#CBD5CE', SpreadsheetApp.BorderStyle.SOLID);
  };
  kpiCard(6, 2, 'PEDIDOS ACTIVOS', st.pendientes, '#059669');
  kpiCard(6, 3, 'INGRESOS MES', formatEur(st.totalMes), '#047857');
  kpiCard(6, 4, 'GASTOS MES', formatEur(st.gastosMes), '#B45309');
  kpiCard(6, 5, 'BENEFICIO NETO MES', formatEur(st.netoMes), st.netoMes >= 0 ? '#059669' : '#B91C1C', st.netoMes >= 0 ? '#ECFDF5' : '#FEF2F2');
  sh.setRowHeight(6, 18); sh.setRowHeight(7, 32);

  // Fila 2 de KPIs (Negocio)
  kpiCard(9, 2, 'EN FABRICACIÓN', st.enFab, '#9A3412');
  kpiCard(9, 3, 'TICKET MEDIO', formatEur(an.ticketMedio), '#0F172A');
  kpiCard(9, 4, 'CLIENTES TOTALES', an.totalClientes, '#1E40AF');
  kpiCard(9, 5, 'FILAMENTOS BAJOS', st.stockBajo, st.stockBajo > 0 ? '#B45309' : '#059669', st.stockBajo > 0 ? '#FFFBEB' : '#FFFFFF');
  sh.setRowHeight(9, 18); sh.setRowHeight(10, 30);

  // Panel lateral derecho: Resumen por estado
  sh.getRange('G6:H6').merge().setValue('📊 Pedidos por estado').setFontWeight('bold').setFontSize(9.5).setBackground(THEME.dark2).setFontColor('#FFFFFF').setVerticalAlignment('middle');
  ESTADOS.forEach((est, i) => {
    const r = 7 + i;
    const c = COLORES_ESTADO[est] || { bg: '#F3F4F6', fg: '#111' };
    sh.getRange(r, 7).setValue(est).setBackground(c.bg).setFontColor(c.fg).setFontSize(8.5).setFontWeight('bold');
    sh.getRange(r, 8).setValue(an.byStatus[est] || 0).setBackground('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center').setFontSize(9.5);
    sh.getRange(r, 7, 1, 2).setBorder(true, true, true, true, true, false, '#E2EAE5', SpreadsheetApp.BorderStyle.SOLID);
  });

  // Panel lateral derecho: Top productos más pedidos
  let rSide = 15;
  sh.getRange(rSide, 7, 1, 2).merge().setValue('🏆 Top productos').setFontWeight('bold').setFontSize(9.5).setBackground(THEME.dark2).setFontColor('#FFFFFF');
  rSide++;
  if (an.topProductos.length) {
    an.topProductos.forEach(tp => {
      sh.getRange(rSide, 7).setValue(tp.nombre).setFontSize(8.5).setBackground('#FFFFFF');
      sh.getRange(rSide, 8).setValue(tp.unidades + ' uds').setFontSize(8.5).setFontWeight('bold');
      sh.getRange(rSide, 8).setHorizontalAlignment('right').setFontColor(THEME.primaryHi).setBackground('#F7FAF8');
      sh.getRange(rSide, 7, 1, 2).setBorder(false, true, true, true, false, false, '#E2EAE5', SpreadsheetApp.BorderStyle.SOLID);
      rSide++;
    });
  } else {
    sh.getRange(rSide, 7, 1, 2).merge().setValue('Sin ventas aún').setFontColor(THEME.muted).setFontSize(8.5).setFontStyle('italic');
  }

  // Izquierda: Cola de pedidos pendientes
  sh.getRange('B12:E12').merge().setValue('🏭 Cola de pedidos activos (pendientes de entregar)')
    .setFontWeight('bold').setFontSize(10).setBackground(THEME.dark2).setFontColor('#FFFFFF');
  sh.getRange('B13:E13').setValues([['Código', 'Cliente', 'Estado', 'Total']])
    .setFontWeight('bold').setBackground(THEME.soft).setFontColor(THEME.ink).setFontSize(8.5);

  const ped = ss.getSheetByName(SHEET_NAME);
  let row = 14;
  if (ped && ped.getLastRow() > 1) {
    const pend = ped.getDataRange().getValues().slice(1)
      .filter(r => { const e = str(r[COL_PEDIDO.ESTADO - 1]); return e && e !== 'Entregado' && e !== 'Cancelado'; })
      .reverse().slice(0, 12);
    if (pend.length) {
      pend.forEach(r => {
        const est = str(r[COL_PEDIDO.ESTADO - 1]);
        const c = COLORES_ESTADO[est] || { bg: '#F3F4F6', fg: '#111' };
        sh.getRange(row, 2, 1, 4).setValues([[r[COL_PEDIDO.CODIGO - 1], r[COL_PEDIDO.NOMBRE - 1], est, parseTotal(r[COL_PEDIDO.TOTAL - 1])]]).setFontSize(9);
        sh.getRange(row, 4).setBackground(c.bg).setFontColor(c.fg).setFontWeight('bold').setHorizontalAlignment('center');
        sh.getRange(row, 5).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right');
        sh.getRange(row, 2, 1, 4).setBorder(false, false, true, false, false, false, '#E7EFEA', SpreadsheetApp.BorderStyle.SOLID);
        row++;
      });
    } else {
      sh.getRange(row, 2, 1, 4).merge().setValue('🎉 ¡Todo al día! No hay pedidos pendientes.').setFontColor(THEME.muted).setFontStyle('italic');
      row++;
    }
  }

  // Evolución financiera (últimos 6 meses)
  row += 1;
  sh.getRange(row, 2, 1, 4).merge().setValue('💰 Evolución financiera (últimos 6 meses)')
    .setFontWeight('bold').setFontSize(10).setBackground(THEME.dark2).setFontColor('#FFFFFF');
  row++;
  sh.getRange(row, 2, 1, 4).setValues([['Mes', 'Ingresos', 'Gastos', 'Beneficio neto']])
    .setFontWeight('bold').setBackground(THEME.soft).setFontSize(8.5);
  row++;
  const fins = getFinanzasData_().slice(-6).reverse();
  if (fins.length) {
    fins.forEach(m => {
      sh.getRange(row, 2, 1, 4).setValues([[m.mes, m.ingresos, m.gastos, m.beneficio]]).setFontSize(9);
      sh.getRange(row, 3, 1, 3).setNumberFormat('#,##0.00" €"').setHorizontalAlignment('right');
      sh.getRange(row, 5).setFontWeight('bold').setFontColor(m.beneficio >= 0 ? THEME.primaryHi : '#B91C1C');
      row++;
    });
  } else {
    sh.getRange(row, 2, 1, 4).merge().setValue('Sin movimientos registrados aún.').setFontColor(THEME.muted).setFontStyle('italic');
    row++;
  }

  // Alertas de stock bajo con barra visual
  row += 1;
  sh.getRange(row, 2, 1, 4).merge().setValue(`🧵 Filamentos bajos (≤ ${cfg.stockAlerta} g) · Total bobinas: ${getStockList_().length}`)
    .setFontWeight('bold').setFontSize(10).setBackground(THEME.dark2).setFontColor('#FFFFFF');
  row++;
  const bajos = getStockList_().filter(s => s.gramos <= cfg.stockAlerta);
  if (bajos.length) {
    bajos.forEach(s => {
      const blocks = Math.max(0, Math.min(8, Math.round((s.gramos / 1000) * 8)));
      const barTxt = '█'.repeat(blocks) + '░'.repeat(8 - blocks);
      sh.getRange(row, 2, 1, 4).setValues([[s.id, `${s.material} ${s.color}`, barTxt, Math.round(s.gramos) + ' g']])
        .setBackground(s.gramos <= 50 ? '#FEE2E2' : '#FEF3C7').setFontColor(s.gramos <= 50 ? '#991B1B' : '#92400E').setFontSize(9);
      sh.getRange(row, 5).setHorizontalAlignment('right').setFontWeight('bold');
      row++;
    });
  } else {
    sh.getRange(row, 2, 1, 4).merge().setValue('✅ Stock correcto en todos los filamentos.').setFontColor(THEME.primaryHi);
  }
}

// ============================================================================
// CÁLCULO DE PRECIOS (soporta * en filamentos y gramos)
// ============================================================================
function recalcProductRow(sh, row) {
  const rowData = sh.getRange(row, 1, 1, NUM_PROD_COLS).getValues()[0];
  const id = str(rowData[PROD_COL.ID - 1]);
  if (!id) {
    sh.getRange(row, PROD_COL.S_COSTE, 1, 12).clearContent();
    return;
  }

  const cfg = getConfigParams();
  const priceMap = {};
  getStockList_().forEach(s => { priceMap[s.id] = s.precioKg; });

  const tallasRaw = str(rowData[PROD_COL.TALLAS - 1]);
  const sizesLabels = tallasRaw ? splitSemis(tallasRaw) : ['Único'];
  const nSizes = Math.min(sizesLabels.length, 3);

  const fils = [
    stripStar(rowData[PROD_COL.FIL1 - 1]),
    stripStar(rowData[PROD_COL.FIL2 - 1]),
    stripStar(rowData[PROD_COL.FIL3 - 1]),
    stripStar(rowData[PROD_COL.FIL4 - 1])
  ];
  const grams = [
    splitSemis(rowData[PROD_COL.GRAMOS1 - 1]),
    splitSemis(rowData[PROD_COL.GRAMOS2 - 1]),
    splitSemis(rowData[PROD_COL.GRAMOS3 - 1]),
    splitSemis(rowData[PROD_COL.GRAMOS4 - 1])
  ];
  const mins = splitSemis(rowData[PROD_COL.MINUTOS - 1]);
  const mults = splitSemis(rowData[PROD_COL.MULT - 1]);
  const mS = num(mults[0]) || 2;
  const multsArr = [mS, num(mults[1]) || mS, num(mults[2]) || mS];

  const res = { S: {}, M: {}, L: {} };
  const keys = ['S', 'M', 'L'];

  for (let k = 0; k < nSizes; k++) {
    let matCost = 0;
    for (let f = 0; f < 4; f++) {
      const g = k < grams[f].length ? num(grams[f][k]) : 0;
      if (fils[f] && g > 0 && priceMap[fils[f]]) matCost += g * priceMap[fils[f]] / 1000;
    }
    const min = k < mins.length ? num(mins[k]) : 0;
    const costeTotal = r2(matCost + (min / 60) * cfg.costoHora + cfg.embalaje);
    const baseBruta = (costeTotal * multsArr[k]) / (1 - cfg.bufferIRPF);
    const precioFinal = applyRounding(baseBruta * (1 + cfg.ivaRate), cfg.redondeo);
    const precioBase = r2(precioFinal / (1 + cfg.ivaRate));
    res[keys[k]] = { coste: costeTotal, base: precioBase, iva: r2(precioFinal - precioBase), total: precioFinal };
  }

  sh.getRange(row, PROD_COL.S_COSTE, 1, 12).setValues([[
    res.S.coste || '', res.S.base || '', res.S.iva || '', res.S.total || '',
    res.M.coste || '', res.M.base || '', res.M.iva || '', res.M.total || '',
    res.L.coste || '', res.L.base || '', res.L.iva || '', res.L.total || ''
  ]]);
}

function recalcAllProducts() { showAlert('✅ Recalculados', recalcAllProducts_(false)); }
function recalcAllProducts_(silent) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PRODUCTOS_SHEET);
  if (!sh) throw new Error('No existe la hoja Productos.');
  const data = sh.getDataRange().getValues();
  let count = 0;
  for (let r = 1; r < data.length; r++) {
    const id = str(data[r][PROD_COL.ID - 1]), nombre = str(data[r][PROD_COL.NOMBRE - 1]);
    if (!id && nombre) sh.getRange(r + 1, PROD_COL.ID).setValue(slugify(nombre));
    recalcProductRow(sh, r + 1);
    if (id || nombre) count++;
  }
  const nPacks = recalcPacksSheet_();
  return `${count} productos y ${nPacks} packs recalculados (redondeo: ${getConfigParams().redondeo}).`;
}

function generarIds() { showAlert('✅ IDs', generarIds_(false)); }
function generarIds_(silent) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PRODUCTOS_SHEET);
  if (!sh) throw new Error('No existe la hoja Productos.');
  const data = sh.getDataRange().getValues();
  let count = 0;
  for (let r = 1; r < data.length; r++) {
    if (!str(data[r][PROD_COL.ID - 1]) && str(data[r][PROD_COL.NOMBRE - 1])) {
      sh.getRange(r + 1, PROD_COL.ID).setValue(slugify(str(data[r][PROD_COL.NOMBRE - 1])));
      count++;
    }
  }
  return count + ' IDs generados.';
}

// ============================================================================
// PUBLICAR A GITHUB
// ============================================================================
function sincronizarTodo() {
  if (!askConfirm('🚀 Publicar TODO', 'Se actualizarán productos, categorías, inicio, guías y packs en GitHub.\n\n¿Continuar?')) return;
  try { showAlert('✅ Publicado', sincronizarTodo_(true)); } catch (e) { showAlert('❌ Error', e.message); }
}
function sincronizarTodo_(silent) {
  const parts = [];
  const file = getGitHubFile(GITHUB_APPJS_PATH);
  let appJs = file.content;

  const prodRes = buildProductsAndCats_();
  appJs = replaceBlock(appJs, 'PRODUCTS', prodRes.jsProducts);
  appJs = replaceBlock(appJs, 'CATS', prodRes.jsCats);
  parts.push(`${prodRes.count} productos`);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss.getSheetByName(INICIO_SHEET)) {
    appJs = replaceBlock(appJs, 'HOME', generateHomeJS_());
    parts.push('inicio/marca');
  }
  if (ss.getSheetByName(GUIAS_SHEET)) {
    const g = generateGuidesJS_();
    if (g.count > 0) {
      appJs = replaceBlock(appJs, 'GUIDES', g.js);
      parts.push(`${g.count} guías`);
    }
  }
  pushToGitHub(GITHUB_APPJS_PATH, appJs, 'Sync v23 · ' + parts.join(', ') + ' · ' + fmtDateEs(new Date(), true));

  if (ss.getSheetByName(PACKS_SHEET)) parts.push(sincronizarPacks_(true));
  if (ss.getSheetByName(CASOS_SHEET) || ss.getSheetByName(GALERIA_SHEET)) {
    parts.push(sincronizarContenido_(true));
  }
  return 'Publicado: ' + parts.join(' · ');
}

function sincronizarProductos() {
  try {
    const r = buildProductsAndCats_();
    if (!askConfirm('📤 Publicar productos', `Productos activos a publicar: ${r.count}\n\n¿Continuar?`)) return;
    showAlert('✅ Sincronizado', sincronizarProductos_(true));
  } catch (e) { showAlert('❌ Error', e.message); }
}
function sincronizarProductos_(silent) {
  const r = buildProductsAndCats_();
  const file = getGitHubFile(GITHUB_APPJS_PATH);
  let appJs = replaceBlock(file.content, 'PRODUCTS', r.jsProducts);
  appJs = replaceBlock(appJs, 'CATS', r.jsCats);
  pushToGitHub(GITHUB_APPJS_PATH, appJs, `Sync productos (${r.count}) · ` + fmtDateEs(new Date(), true));
  return `${r.count} productos publicados (IDs nuevos: ${r.idsAuto}).`;
}

function sincronizarPacks() {
  try { showAlert('✅ Packs publicados', sincronizarPacks_(true)); } catch (e) { showAlert('❌ Error', e.message); }
}
function sincronizarPacks_(silent) {
  const packs = readPacksSheet_().filter(p => p.activo && p.items.length > 0);
  const blocks = packs.map(p => {
    const items = p.items.map(it =>
      `      { id: '${escJs(it.id)}', cantidad: ${it.cantidad}, talla: '${escJs(it.talla)}' }`
    );
    return `  {\n    id: '${escJs(p.id)}',\n    nombre: '${escJs(p.nombre)}',\n    descuento: ${p.descuento},\n    productos: [\n${items.join(',\n')}\n    ],\n    descripcion: '${escJs(p.descripcion)}'\n  }`;
  });
  const js = `const PACKS_CONFIG = [\n${blocks.join(',\n')}\n];`;
  const file = getGitHubFile(GITHUB_PACKSJS_PATH);
  pushToGitHub(GITHUB_PACKSJS_PATH, replaceBlock(file.content, 'PACKS', js), `Sync packs (${packs.length}) · ` + fmtDateEs(new Date(), true));
  return `${packs.length} packs`;
}

function sincronizarInicioYGuias() {
  try { showAlert('✅ Inicio y guías publicados', sincronizarInicioYGuias_(true)); } catch (e) { showAlert('❌ Error', e.message); }
}
function sincronizarInicioYGuias_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const file = getGitHubFile(GITHUB_APPJS_PATH);
  let appJs = file.content;
  const done = [];
  if (ss.getSheetByName(INICIO_SHEET)) { appJs = replaceBlock(appJs, 'HOME', generateHomeJS_()); done.push('inicio/marca'); }
  if (ss.getSheetByName(GUIAS_SHEET)) {
    const g = generateGuidesJS_();
    if (g.count > 0) { appJs = replaceBlock(appJs, 'GUIDES', g.js); done.push(`${g.count} guías`); }
  }
  if (!done.length) throw new Error('Crea primero las hojas InicioWeb y Guias.');
  pushToGitHub(GITHUB_APPJS_PATH, appJs, 'Sync ' + done.join(' + ') + ' · ' + fmtDateEs(new Date(), true));
  return 'Actualizado: ' + done.join(' y ') + '.';
}

function readCollectionsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(COLECCIONES_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  const vals = sh.getDataRange().getValues();
  const out = [];
  for (let i = 1; i < vals.length; i++) {
    const r = vals[i];
    const id = str(r[0]);
    const titulo = str(r[2]);
    if (!id && !titulo) continue;
    const activa = r[8] === true || /^s[ií]|^true|^1|^x$/i.test(str(r[8]));
    out.push({
      row: i + 1,
      id: id || slugify(titulo) || ('col-' + (i + 1)),
      etiqueta: str(r[1]),
      titulo,
      subtitulo: str(r[3]),
      cat: str(r[4]),
      ids: splitCommas(str(r[5])),
      idsText: str(r[5]),
      btnText: str(r[6]) || 'Ver la colección →',
      color: /^#[0-9a-fA-F]{6}$/.test(str(r[7])) ? str(r[7]) : '#0C1F19',
      activa
    });
  }
  return out;
}

function generateHomeJS_() {
  const m = getInicioMap();
  const nombre = m['marca_nombre'] || EMPRESA_DEFAULT.nombre;
  const email = m['marca_email'] || EMPRESA_DEFAULT.email;
  const ann = [];
  for (let i = 1; i <= 3; i++) {
    const t = m[`anuncio_${i}_titulo`], x = m[`anuncio_${i}_texto`];
    if (t || x) ann.push(`['${escJs(t || '')}', '${escJs(x || '')}']`);
  }
  if (!ann.length) ann.push(`['Envío gratis siempre', 'Recogida en tu punto de entrega']`);
  const hero = [m['mas_pedidos_1'], m['mas_pedidos_2'], m['mas_pedidos_3']].filter(Boolean);
  const legacyXmas = [m['navidad_prod_1'], m['navidad_prod_2'], m['navidad_prod_3']].filter(Boolean);
  const cats = splitCommas(m['inicio_cats'] || 'navidad, packs, decoracion, llaveros');

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const hasColSheet = !!ss.getSheetByName(COLECCIONES_SHEET);
  let activeCols = [];
  if (hasColSheet) {
    activeCols = readCollectionsSheet_().filter(c => c.activa).map(c => ({
      id: c.id,
      eyebrow: c.etiqueta,
      title: c.titulo.replace(/\s*\|\s*/g, '\n'),
      lead: c.subtitulo,
      cat: c.cat,
      ids: c.ids,
      btnText: c.btnText || 'Ver la colección →',
      color: c.color || '#0C1F19'
    }));
  } else {
    activeCols = [{
      id: 'navidad',
      eyebrow: m['navidad_etiqueta'] || '🎄 Colección Navidad',
      title: (m['navidad_titulo'] || 'Regalos para esta Navidad').replace(/\s*\|\s*/g, '\n'),
      lead: m['navidad_subtitulo'] || 'Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.',
      cat: 'navidad',
      ids: legacyXmas,
      btnText: 'Ver la colección →',
      color: '#0C1F19'
    }];
  }
  const primaryCol = activeCols[0] || null;
  const xmas = primaryCol && primaryCol.ids.length ? primaryCol.ids : (hasColSheet ? [] : legacyXmas);
  const safeColsJson = JSON.stringify(activeCols).replace(/</g, '\\u003c');

  return [
    `const SITE = { name: '${escJs(nombre)}', email: '${escJs(email)}',`,
    `  announce: [${ann.join(', ')}] };`,
    `const HERO = [${hero.map(x => `'${escJs(x)}'`).join(', ')}];`,
    `const XMAS_IDS = [${xmas.map(x => `'${escJs(x)}'`).join(', ')}];`,
    `const COLLECTIONS = ${safeColsJson};`,
    `const HOME_CATS = [${cats.map(x => `'${escJs(x)}'`).join(', ')}];`,
    `const HOME_TEXTS = {`,
    `  heroTitle: '${escJs((m['hero_titulo'] || 'Impresión 3D | hecha para ti').replace(/\s*\|\s*/g, '\n'))}',`,
    `  heroLead: '${escJs(m['hero_subtitulo'] || 'Regalos y piezas únicas bajo demanda. Personaliza y reserva sin pagar ahora.')}',`,
    `  xmasEyebrow: '${escJs(primaryCol ? primaryCol.eyebrow : (m['navidad_etiqueta'] || '🎄 Colección Navidad'))}',`,
    `  xmasTitle: '${escJs(primaryCol ? primaryCol.title : (m['navidad_titulo'] || 'Regalos para esta Navidad').replace(/\s*\|\s*/g, '\n'))}',`,
    `  xmasLead: '${escJs(primaryCol ? primaryCol.lead : (m['navidad_subtitulo'] || 'Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.'))}'`,
    `};`
  ].join('\n');
}

function splitGuidePoints_(raw) {
  const s = str(raw);
  if (!s) return [];
  // Soporta 1 punto por línea (Alt+Enter) O separados por ";"
  const parts = s.includes('\n') ? s.split(/\r?\n/) : s.split(';');
  return parts.map(x => x.replace(/^[•\-–—*]\s*/, '').trim()).filter(Boolean);
}
function parseGuideMeta_(raw) {
  const s = str(raw);
  if (!s) return { cover: '', sections: [] };
  if (s.startsWith('{')) {
    try {
      const o = JSON.parse(s);
      return { cover: str(o.cover), sections: Array.isArray(o.sections) ? o.sections : [] };
    } catch (e) {}
  }
  return { cover: s, sections: [] };
}
function generateGuidesJS_() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GUIAS_SHEET);
  if (!sh) return { count: 0, js: '' };
  const lines = [];
  sh.getDataRange().getValues().slice(1).forEach(r => {
    if (r[5] !== true || !str(r[2])) return;
    const id = str(r[0]) || slugify(r[2]);
    const tag = str(r[1]) || 'Guía';
    const title = str(r[2]);
    const intro = str(r[3]);
    const tipo = normText(r[6]) === 'blog' ? 'blog' : 'guia';
    const fecha = str(r[7]);
    const meta = parseGuideMeta_(r[8]);
    if (tipo === 'blog' && meta.sections.length) {
      const secs = meta.sections.map(x => `{ sub: '${escJs(str(x.sub))}', body: '${escJs(str(x.body))}' }`).join(', ');
      const coverPart = meta.cover ? `, cover: '${escJs(meta.cover)}'` : '';
      const datePart = fecha ? `, date: '${escJs(fecha)}'` : '';
      lines.push(`  { id: '${escJs(id)}', type: 'blog', tag: '${escJs(tag)}'${datePart}${coverPart}, title: '${escJs(title)}', intro: '${escJs(intro)}',\n    sections: [${secs}], points: [] }`);
    } else {
      const pts = splitGuidePoints_(r[4]).map(x => `'${escJs(x)}'`).join(', ');
      const coverPart = meta.cover ? `, cover: '${escJs(meta.cover)}'` : '';
      const datePart = fecha ? `, date: '${escJs(fecha)}'` : '';
      lines.push(`  { id: '${escJs(id)}', tag: '${escJs(tag)}'${datePart}${coverPart}, title: '${escJs(title)}', intro: '${escJs(intro)}',\n    points: [${pts}] }`);
    }
  });
  return { count: lines.length, js: `const GUIDES = [\n${lines.join(',\n')}\n];` };
}

function sincronizarContenido_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const file = getGitHubFile(GITHUB_CONTENIDOJS_PATH);
  let src = file.content;
  const done = [];

  const galSh = ss.getSheetByName(GALERIA_SHEET);
  if (galSh && galSh.getLastRow() > 1) {
    const tLines = [];
    galSh.getDataRange().getValues().slice(1).forEach(r => {
      if (r[3] !== true || !str(r[0])) return;
      tLines.push(`  { img: '${escJs(str(r[0]))}', titulo: '${escJs(str(r[1]))}', texto: '${escJs(str(r[2]))}' }`);
    });
    const tJs = `const TRABAJOS_A_MEDIDA = [\n${tLines.join(',\n')}\n];`;
    src = replaceBlock(src, 'TRABAJOS', tJs);
    done.push(`${tLines.length} fotos galería`);
  }

  const casSh = ss.getSheetByName(CASOS_SHEET);
  if (casSh && casSh.getLastRow() > 1) {
    const cLines = [];
    casSh.getDataRange().getValues().slice(1).forEach(r => {
      if (r[12] !== true || !str(r[1])) return;
      const fotos = splitGuidePoints_(r[11]).map(f => `'${escJs(f)}'`).join(', ');
      cLines.push([
        `  {`,
        `    id: '${escJs(str(r[0]) || slugify(r[1]))}',`,
        `    titulo: '${escJs(str(r[1]))}',`,
        `    fecha: '${escJs(str(r[2]))}',`,
        `    portada: '${escJs(str(r[3]))}',`,
        `    resumen: '${escJs(str(r[4]))}',`,
        `    material: '${escJs(str(r[5]))}',`,
        `    medidas: '${escJs(str(r[6]))}',`,
        `    plazo: '${escJs(str(r[7]))}',`,
        `    encargo: '${escJs(str(r[8]))}',`,
        `    proceso: '${escJs(str(r[9]))}',`,
        `    resultado: '${escJs(str(r[10]))}',`,
        `    fotos: [${fotos}]`,
        `  }`
      ].join('\n'));
    });
    const cJs = `const CASOS_EXITO = [\n${cLines.join(',\n')}\n];`;
    src = replaceBlock(src, 'CASOS', cJs);
    done.push(`${cLines.length} casos`);
  }

  if (done.length) {
    pushToGitHub(GITHUB_CONTENIDOJS_PATH, src, 'Sync contenido.js (' + done.join(', ') + ') · ' + fmtDateEs(new Date(), true));
  }
  return done.length ? done.join(' · ') : 'contenido sin cambios';
}

function buildProductsAndCats_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const prod = ss.getSheetByName(PRODUCTOS_SHEET);
  const cats = ss.getSheetByName(CATEGORIAS_SHEET);
  if (!prod || !cats) throw new Error('Faltan las hojas Productos o Categorias.');

  const data = prod.getDataRange().getValues();
  const activeCats = cats.getDataRange().getValues().slice(1)
    .filter(r => r[2] === true && str(r[0]))
    .map(r => ({ id: str(r[0]), name: str(r[1]) || str(r[0]) }));

  let idsAuto = 0, count = 0;
  for (let r = 1; r < data.length; r++) {
    if (!str(data[r][PROD_COL.ID - 1]) && str(data[r][PROD_COL.NOMBRE - 1])) {
      const newId = slugify(str(data[r][PROD_COL.NOMBRE - 1]));
      prod.getRange(r + 1, PROD_COL.ID).setValue(newId);
      data[r][PROD_COL.ID - 1] = newId;
      idsAuto++;
    }
    if (data[r][PROD_COL.ACTIVO - 1] === true && str(data[r][PROD_COL.NOMBRE - 1])) count++;
  }
  if (count === 0) throw new Error('No hay productos marcados como Activo.');
  return { count, idsAuto, jsProducts: generateProductsJS(data), jsCats: generateCatsJS(activeCats) };
}

function replaceBlock(source, constName, newContent) {
  const startMarker = `// AUTO-${constName}-START`;
  const endMarker = `// AUTO-${constName}-END`;
  if (source.includes(startMarker) && source.includes(endMarker)) {
    const s = source.indexOf(startMarker);
    const e = source.indexOf(endMarker) + endMarker.length;
    return source.slice(0, s) + `${startMarker}\n${newContent}\n${endMarker}` + source.slice(e);
  }
  const startPattern = `const ${constName === 'PACKS' ? 'PACKS_CONFIG' : constName} = [`;
  const s = source.indexOf(startPattern);
  if (s === -1) return source;
  let depth = 0, i = s + startPattern.length - 1;
  for (; i < source.length; i++) {
    if (source[i] === '[') depth++;
    if (source[i] === ']') { depth--; if (depth === 0) break; }
  }
  return source.slice(0, s) + `${startMarker}\n${newContent}\n${endMarker}` + source.slice(i + 2);
}

function generateProductsJS(data) {
  const lines = [];
  for (let r = 1; r < data.length; r++) {
    const row = data[r];
    if (row[PROD_COL.ACTIVO - 1] !== true) continue;
    const id = str(row[PROD_COL.ID - 1]), nombre = str(row[PROD_COL.NOMBRE - 1]);
    if (!id || !nombre) continue;

    const desc = str(row[PROD_COL.DESC - 1]);
    const cat = str(row[PROD_COL.CAT - 1]) || 'decoracion';
    const cat2 = str(row[PROD_COL.CAT2 - 1]);
    const badge = str(row[PROD_COL.BADGE - 1]);
    const destacado = row[PROD_COL.DESTACADO - 1] === true || str(row[PROD_COL.DESTACADO - 1]).toUpperCase() === 'TRUE';
    const personalizable = row[PROD_COL.PERSONALIZABLE - 1] === true || str(row[PROD_COL.PERSONALIZABLE - 1]).toUpperCase() === 'TRUE';

    const preciosK = [num(row[PROD_COL.S_TOTAL - 1]), num(row[PROD_COL.M_TOTAL - 1]), num(row[PROD_COL.L_TOTAL - 1])];
    const precioBase = preciosK[0] || preciosK[1] || preciosK[2] || 0;
    const sizeRaw = str(row[PROD_COL.TALLAS - 1]) ? splitSemis(row[PROD_COL.TALLAS - 1]) : ['Único'];

    const opts = [];
    if (destacado) opts.push('featured: 1');
    if (badge) opts.push(`badge: "${escJsDq(badge)}"`);
    if (desc) opts.push(`desc: "${escJsDq(desc)}"`);
    if (personalizable) opts.push('personalizable: true');

    const coloresArr = str(row[PROD_COL.COLORES - 1]) ? splitCommas(row[PROD_COL.COLORES - 1]) : ['Único'];
    opts.push(`colors: [${coloresArr.map(c => `"${escJsDq(c)}"`).join(', ')}]`);

    const sizesObj = sizeRaw.map((raw, k) => {
      const t = splitTalla(raw);
      const pk = preciosK[k] || 0;
      const delta = pk > 0 ? r2(pk - precioBase) : 0;
      return `{label:"${escJsDq(t.label)}",delta:${delta},dims:"${escJsDq(t.dims)}"}`;
    });
    opts.push(`sizes: [${sizesObj.join(', ')}]`);

    if (cat2) opts.push(`cats: ["${escJsDq(cat)}", "${escJsDq(cat2)}"]`);
    lines.push(`  P('${escJs(id)}', '${escJs(nombre)}', ${precioBase}, '📦', '${escJs(cat)}', { ${opts.join(', ')} })`);
  }
  return `const PRODUCTS = [\n${lines.join(',\n')}\n];`;
}
function generateCatsJS(activeCats) {
  return `const CATS = [\n${activeCats.map(c => `  { id: '${escJs(c.id)}', name: '${escJs(c.name)}', blurb: '' }`).join(',\n')}\n];`;
}

// ============================================================================
// CONFIGURAR PEDIDOS, CLIENTES Y FINANZAS (con Gastos y Beneficio Neto)
// ============================================================================
function configurarHoja() { configurarHoja_(false); }
function configurarHoja_(silent) {
  borrarTriggersDuplicados();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  setupHeaders(sh);
  sh.getRange(2, 1, MAX, HEADERS_PEDIDO.length).setNumberFormat('@');
  sh.getRange(2, COL_PEDIDO.FECHA, MAX, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  sh.getRange(2, COL_PEDIDO.TOTAL, MAX, 1).setNumberFormat('#,##0.00" €"');
  sh.setTabColor(TAB_COLORS[SHEET_NAME]);

  const rule = SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build();
  const range = sh.getRange(2, COL_PEDIDO.ESTADO, MAX, 1);
  range.setDataValidation(rule);

  const existing = sh.getConditionalFormatRules().filter(r => !r.getRanges().some(rg => rg.getColumn() === COL_PEDIDO.ESTADO));
  const newRules = Object.entries(COLORES_ESTADO).map(([est, c]) =>
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(est).setBackground(c.bg).setFontColor(c.fg).setBold(true).setRanges([range]).build()
  );
  sh.setConditionalFormatRules(existing.concat(newRules));
  ScriptApp.newTrigger('onEdit').forSpreadsheet(ss).onEdit().create();
  if (!silent) showAlert('✅ Pedidos', 'Desplegable, colores y trigger único configurados.');
}

function crearClientes() { showAlert('✅ Clientes', crearClientes_(false)); }
function crearClientes_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const src = ss.getSheetByName(SHEET_NAME);
  if (!src) throw new Error('No existe la hoja Pedidos.');
  const map = {};
  src.getDataRange().getValues().slice(1).forEach(r => {
    const email = str(r[COL_PEDIDO.EMAIL - 1]).toLowerCase();
    if (!email) return;
    if (!map[email]) map[email] = { email, nombre: r[COL_PEDIDO.NOMBRE - 1], telefono: r[COL_PEDIDO.TELEFONO - 1], direccion: r[COL_PEDIDO.DIRECCION - 1], pedidos: 0, total: 0, ultimo: null };
    if (str(r[COL_PEDIDO.ESTADO - 1]) !== 'Cancelado') {
      map[email].pedidos++;
      map[email].total += parseTotal(r[COL_PEDIDO.TOTAL - 1]);
    }
    const f = r[0];
    if (f && (!map[email].ultimo || new Date(f) > new Date(map[email].ultimo))) map[email].ultimo = f;
  });
  let sh = ss.getSheetByName(CLIENTES_SHEET);
  if (!sh) sh = ss.insertSheet(CLIENTES_SHEET);
  sh.clear();
  const h = ['Email', 'Nombre', 'Teléfono', 'Dirección/Punto', 'Nº pedidos', 'Total gastado', 'Ticket medio', 'Último pedido'];
  sh.appendRow(h);
  sh.getRange(1, 1, 1, h.length).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  sh.setTabColor(TAB_COLORS[CLIENTES_SHEET]);
  const rows = Object.values(map).sort((a, b) => b.total - a.total);
  rows.forEach(c => sh.appendRow([c.email, c.nombre, c.telefono, c.direccion, c.pedidos, c.total, c.pedidos ? r2(c.total / c.pedidos) : 0, c.ultimo || '']));
  if (rows.length) {
    sh.getRange(2, 6, rows.length, 2).setNumberFormat('#,##0.00" €"');
    sh.getRange(2, 8, rows.length, 1).setNumberFormat('dd/MM/yyyy');
  }
  return rows.length + ' clientes actualizados.';
}

function buildOrderCostEngine_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = getConfigParams();
  const stockList = getStockList_();
  const stockById = {};
  stockList.forEach(s => { stockById[s.id] = s; });

  const prodById = {}, prodByName = {};
  const pSh = ss.getSheetByName(PRODUCTOS_SHEET);
  if (pSh && pSh.getLastRow() > 1) {
    pSh.getDataRange().getValues().slice(1).forEach(r => {
      const id = str(r[PROD_COL.ID - 1]);
      const nm = normText(r[PROD_COL.NOMBRE - 1]);
      if (id) prodById[id] = r;
      if (nm) prodByName[nm] = r;
    });
  }

  const packs = readPacksSheet_();
  const pkById = {}, pkByName = {};
  packs.forEach(p => {
    pkById[normText(p.id)] = p;
    pkByName[normText(p.nombre)] = p;
  });

  const FILS = [
    [PROD_COL.FIL1, PROD_COL.GRAMOS1],
    [PROD_COL.FIL2, PROD_COL.GRAMOS2],
    [PROD_COL.FIL3, PROD_COL.GRAMOS3],
    [PROD_COL.FIL4, PROD_COL.GRAMOS4]
  ];

  const expandFast = (items) => {
    const out = [];
    (items || []).forEach(it => {
      const qty = Number(it.qty) || 1;
      const pk = pkById[normText(it.id)] || pkByName[normText(it.name)];
      if (pk && pk.items.length) {
        const parsedCols = parsePackColorMap_(it.color);
        const totalUnits = pk.items.reduce((a, s) => a + s.cantidad, 0) || 1;
        const unitShare = parseTotal(it.price) / totalUnits;
        pk.items.forEach((s, idx) => {
          const pRow = prodById[s.id];
          const pName = pRow ? str(pRow[PROD_COL.NOMBRE - 1]) : s.id;
          const itemColor = parsedCols.map[normText(pName)] || parsedCols.map[normText(s.id)] || parsedCols.ordered[idx] || '';
          out.push({
            id: s.id, name: pName, size: s.talla || 'S', color: itemColor,
            qty: s.cantidad * qty, price: unitShare, fromPack: pk.nombre
          });
        });
      } else {
        out.push(it);
      }
    });
    return out;
  };

  const calcOrder = (items) => {
    let costeMat = 0, costeEmb = 0, costeTrabajo = 0, sinCoste = 0, gramosTotal = 0;
    const itemBreak = [];
    const filUsage = [];
    expandFast(items).forEach(it => {
      const qty = Math.max(1, Number(it.qty) || 1);
      const row = prodById[str(it.id)] || prodByName[normText(it.name)];
      const lineRev = parseTotal(it.price) * qty;
      if (!row) {
        sinCoste += qty;
        itemBreak.push({
          id: str(it.id), nombre: str(it.name) || 'Artículo personalizado',
          cat: 'otros', qty, ingresos: r2(lineRev), costeMat: 0, costeEmb: 0, costeTrabajo: 0, found: false
        });
        return;
      }
      const tallasRaw = str(row[PROD_COL.TALLAS - 1]);
      const labels = (tallasRaw ? splitSemis(tallasRaw) : ['Único']).map(t => splitTalla(t).label);
      let k = labels.map(normText).indexOf(normText(it.size));
      if (k < 0) k = 0;

      let mat = 0;
      FILS.forEach(([cf, cg]) => {
        const filRaw = str(row[cf - 1]);
        const gramsRaw = str(row[cg - 1]);
        if (!filRaw && !gramsRaw) return;
        const gl = splitSemis(gramsRaw);
        const gCell = k < gl.length ? gl[k] : (gl[0] || '');
        const g = num(gCell) * qty;
        if (g <= 0) return;
        const baseId = stripStar(filRaw);
        const baseObj = stockById[baseId] || null;
        let usedId = baseId, usedLabel = baseObj ? `${baseObj.material} ${baseObj.color}`.trim() : baseId;
        let priceKg = baseObj ? (baseObj.precioKg || 0) : 0;
        if (isDynamicFil(filRaw, gramsRaw)) {
          const res = resolveFilamentForColor_(filRaw, it.color, stockList);
          usedId = res.stockId || baseId;
          usedLabel = res.label || usedLabel;
          if (res.stockId && stockById[res.stockId] && stockById[res.stockId].precioKg > 0) {
            priceKg = stockById[res.stockId].precioKg;
          }
        }
        const cFil = (g / 1000) * priceKg;
        mat += cFil;
        gramosTotal += g;
        filUsage.push({ key: usedId || normText(usedLabel) || 'SIN_FIL', label: usedLabel || usedId || 'Sin definir', gramos: g, coste: cFil });
      });

      const mins = splitSemis(row[PROD_COL.MINUTOS - 1]);
      const minUnit = k < mins.length ? num(mins[k]) : (num(mins[0]) || 0);
      const trab = (minUnit / 60) * cfg.costoHora * qty;
      const emb = cfg.embalaje * qty;

      // Fallback si no tenía filamentos detallados pero sí S_COSTE/M_COSTE/L_COSTE en la hoja Productos
      if (mat === 0 && trab === 0) {
        const sc = [num(row[PROD_COL.S_COSTE - 1]), num(row[PROD_COL.M_COSTE - 1]), num(row[PROD_COL.L_COSTE - 1])];
        const fallbackC = (sc[k] || sc[0] || 0) * qty;
        if (fallbackC > emb) mat = fallbackC - emb;
      }

      const fallbackPvp = [num(row[PROD_COL.S_TOTAL - 1]), num(row[PROD_COL.M_TOTAL - 1]), num(row[PROD_COL.L_TOTAL - 1])];
      const estRev = lineRev > 0 ? lineRev : (fallbackPvp[k] || fallbackPvp[0] || 0) * qty;

      costeMat += mat;
      costeEmb += emb;
      costeTrabajo += trab;
      itemBreak.push({
        id: str(row[PROD_COL.ID - 1]),
        nombre: str(row[PROD_COL.NOMBRE - 1]) || str(it.name),
        cat: str(row[PROD_COL.CAT - 1]) || 'decoracion',
        qty, ingresos: r2(estRev),
        costeMat: r2(mat), costeEmb: r2(emb), costeTrabajo: r2(trab), found: true
      });
    });
    return {
      costeMat: r2(costeMat), costeEmb: r2(costeEmb), costeDirecto: r2(costeMat + costeEmb),
      costeTrabajo: r2(costeTrabajo), costeProd: r2(costeMat + costeEmb + costeTrabajo),
      gramosTotal: Math.round(gramosTotal), sinCoste, itemBreak, filUsage
    };
  };

  return { cfg, stockList, calcOrder };
}

function getFinanzasData_(withReports) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const engine = buildOrderCostEngine_();
  const cfg = engine.cfg;
  const map = {};
  const ensureMonth = (key) => {
    if (!map[key]) {
      map[key] = {
        mes: key, pedidos: 0, ingresos: 0,
        costeMat: 0, costeEmb: 0, costeTrabajo: 0, gramos: 0, sinCoste: 0,
        gastos: 0, gastosFijos: 0, gastosStock: 0, mermasCoste: 0, mermasG: 0
      };
    }
    return map[key];
  };

  const catMap = {}, prodMap = {}, filMap = {}, tipoMap = {};
  let totalSinCoste = 0;

  const ped = ss.getSheetByName(SHEET_NAME);
  if (ped && ped.getLastRow() > 1) {
    ped.getDataRange().getValues().slice(1).forEach(r => {
      const f = r[0];
      const est = str(r[COL_PEDIDO.ESTADO - 1]);
      const tipo = str(r[COL_PEDIDO.TIPO - 1]) || 'Reserva';
      if (!f || est === 'Cancelado' || tipo === 'Contacto') return;
      const d = new Date(f);
      if (isNaN(d.getTime())) return;
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      const m = ensureMonth(key);
      const tot = parseTotal(r[COL_PEDIDO.TOTAL - 1]);
      m.pedidos++;
      m.ingresos += tot;

      const items = parseOrderItemsFromRow_(r);
      const co = engine.calcOrder(items);
      m.costeMat += co.costeMat;
      m.costeEmb += co.costeEmb;
      m.costeTrabajo += co.costeTrabajo;
      m.gramos += co.gramosTotal;
      m.sinCoste += co.sinCoste;
      totalSinCoste += co.sinCoste;

      if (withReports) {
        if (!tipoMap[tipo]) tipoMap[tipo] = { tipo, pedidos: 0, ingresos: 0 };
        tipoMap[tipo].pedidos++;
        tipoMap[tipo].ingresos = r2(tipoMap[tipo].ingresos + tot);

        const rawSum = co.itemBreak.reduce((a, x) => a + x.ingresos, 0);
        const scale = (tot > 0 && rawSum > 0) ? (tot / rawSum) : 1;
        co.itemBreak.forEach(ib => {
          const revAdj = ib.ingresos * scale;
          const baseAdj = revAdj / (1 + cfg.ivaRate);
          const cDir = ib.costeMat + ib.costeEmb;
          const ck = ib.cat || 'otros';
          if (!catMap[ck]) catMap[ck] = { cat: ck, unidades: 0, ingresos: 0, base: 0, costeDir: 0 };
          catMap[ck].unidades += ib.qty;
          catMap[ck].ingresos += revAdj;
          catMap[ck].base += baseAdj;
          catMap[ck].costeDir += cDir;

          const pk = ib.id || normText(ib.nombre);
          if (!prodMap[pk]) prodMap[pk] = { nombre: ib.nombre, cat: ck, unidades: 0, ingresos: 0, base: 0, costeMat: 0, costeEmb: 0, costeTrabajo: 0, found: ib.found };
          prodMap[pk].unidades += ib.qty;
          prodMap[pk].ingresos += revAdj;
          prodMap[pk].base += baseAdj;
          prodMap[pk].costeMat += ib.costeMat;
          prodMap[pk].costeEmb += ib.costeEmb;
          prodMap[pk].costeTrabajo += ib.costeTrabajo;
        });

        co.filUsage.forEach(fu => {
          if (!filMap[fu.key]) filMap[fu.key] = { label: fu.label, gramos: 0, coste: 0 };
          filMap[fu.key].gramos += fu.gramos;
          filMap[fu.key].coste += fu.coste;
        });
      }
    });
  }

  const gas = ss.getSheetByName(GASTOS_SHEET);
  if (gas && gas.getLastRow() > 1) {
    gas.getDataRange().getValues().slice(1).forEach(r => {
      const f = r[0];
      if (!f) return;
      const d = new Date(f);
      if (isNaN(d.getTime())) return;
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      const m = ensureMonth(key);
      const imp = parseTotal(r[3]);
      const catN = normText(r[2]);
      m.gastos += imp;
      // Filamento y Embalaje ya se descuentan por consumo real (COGS) en cada pedido para no duplicar gasto
      if (catN.includes('filamento') || catN.includes('embalaje')) {
        m.gastosStock += imp;
      } else {
        m.gastosFijos += imp;
      }
    });
  }

  const mer = ss.getSheetByName(MERMAS_SHEET);
  if (mer && mer.getLastRow() > 1) {
    mer.getDataRange().getValues().slice(1).forEach(r => {
      const f = r[0];
      if (!f) return;
      const d = new Date(f);
      if (isNaN(d.getTime())) return;
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      const m = ensureMonth(key);
      m.mermasG += Math.round(num(r[2]));
      m.mermasCoste += parseTotal(r[3]);
    });
  }

  const list = Object.values(map).sort((a, b) => a.mes.localeCompare(b.mes)).map(m => {
    const ingresos = r2(m.ingresos);
    const base = r2(ingresos / (1 + cfg.ivaRate));
    const iva = r2(ingresos - base);
    const costeMat = r2(m.costeMat);
    const costeEmb = r2(m.costeEmb);
    const costeDirecto = r2(costeMat + costeEmb);
    const costeTrabajo = r2(m.costeTrabajo);
    const costeProd = r2(costeDirecto + costeTrabajo);
    const mermasCoste = r2(m.mermasCoste);
    const gastos = r2(m.gastos);
    const gastosFijos = r2(m.gastosFijos);
    const gastosStock = r2(m.gastosStock);
    const beneficioBruto = r2(base - costeDirecto - mermasCoste);
    const beneficio = r2(beneficioBruto - gastosFijos);
    const beneficioConManoObra = r2(beneficio - costeTrabajo);
    const irpfEst = r2(Math.max(0, beneficio * (cfg.bufferIRPF || 0)));
    const flujoCaja = r2(ingresos - gastos);
    const [y, mo] = m.mes.split('-');
    return {
      mes: m.mes, pedidos: m.pedidos, ingresos, base, iva,
      costeMat, costeEmb, costeDirecto, costeTrabajo, costeProd,
      mermasCoste, mermasG: m.mermasG, gramos: Math.round(m.gramos), sinCoste: m.sinCoste,
      gastos, gastosFijos, gastosStock,
      beneficioBruto, beneficio, beneficioConManoObra, irpfEst, flujoCaja,
      trimestre: y + ' T' + Math.ceil(parseInt(mo, 10) / 3)
    };
  });

  if (!withReports) return list;

  const totalStockG = Math.round(engine.stockList.reduce((a, s) => a + (s.gramos || 0), 0));
  const valorStockEur = r2(engine.stockList.reduce((a, s) => a + ((s.gramos || 0) / 1000) * (s.precioKg || 0), 0));

  const ventasPorCat = Object.values(catMap).map(x => {
    const margen = r2(x.base - x.costeDir);
    return {
      cat: x.cat, unidades: x.unidades, ingresos: r2(x.ingresos),
      base: r2(x.base), costeDir: r2(x.costeDir), margen,
      margenPct: x.base > 0 ? Math.round((margen / x.base) * 100) : 0
    };
  }).sort((a, b) => b.ingresos - a.ingresos);

  const margenPorProd = Object.values(prodMap).map(x => {
    const cDir = r2(x.costeMat + x.costeEmb);
    const margen = r2(x.base - cDir);
    return {
      nombre: x.nombre, cat: x.cat, unidades: x.unidades,
      ingresos: r2(x.ingresos), base: r2(x.base), costeDir: cDir,
      costeTrabajo: r2(x.costeTrabajo), margen,
      margenPct: x.base > 0 ? Math.round((margen / x.base) * 100) : 0,
      found: x.found
    };
  }).sort((a, b) => b.margen - a.margen).slice(0, 20);

  const filamentoConsumido = Object.values(filMap).map(x => ({
    label: x.label, gramos: Math.round(x.gramos), coste: r2(x.coste)
  })).sort((a, b) => b.gramos - a.gramos).slice(0, 15);

  const pedidosPorTipo = Object.values(tipoMap).sort((a, b) => b.ingresos - a.ingresos);

  return {
    list,
    reports: {
      totalStockG, valorStockEur, totalSinCoste,
      ventasPorCat, margenPorProd, filamentoConsumido, pedidosPorTipo
    }
  };
}

function crearFinanzas() { showAlert('✅ Finanzas', crearFinanzas_(false)); }
function crearFinanzas_(silent) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = getConfigParams();
  const list = getFinanzasData_();
  let sh = ss.getSheetByName(FINANZAS_SHEET);
  if (!sh) sh = ss.insertSheet(FINANZAS_SHEET);
  sh.clear();
  const h = [
    'Mes', 'Nº pedidos', 'Ingresos (IVA inc.)', 'Base imp.', `IVA ${Math.round(cfg.ivaRate * 100)}%`,
    'Coste filamento', 'Coste embalaje', 'Mermas 3D', 'Otros gastos fijos',
    'Beneficio neto real', 'IRPF est.', 'Compras/Gastos caja', 'Flujo caja', 'Trimestre'
  ];
  sh.appendRow(h);
  sh.getRange(1, 1, 1, h.length).setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
  sh.setFrozenRows(1);
  sh.setTabColor(TAB_COLORS[FINANZAS_SHEET]);
  list.forEach(m => sh.appendRow([
    m.mes, m.pedidos, m.ingresos, m.base, m.iva,
    m.costeMat, m.costeEmb, m.mermasCoste, m.gastosFijos,
    m.beneficio, m.irpfEst, m.gastos, m.flujoCaja, m.trimestre
  ]));
  if (list.length) {
    sh.getRange(2, 3, list.length, 11).setNumberFormat('#,##0.00" €"');
    sh.getRange(2, 10, list.length, 1).setFontWeight('bold').setBackground('#ECFDF5');
  }
  return 'Finanzas actualizadas con costes reales COGS (' + list.length + ' meses).';
}

function testGitHub() { showAlert('Test GitHub', testGitHub_(false)); }
function testGitHub_(silent) {
  const cfg = getGitHubConfig();
  const r1 = UrlFetchApp.fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${GITHUB_APPJS_PATH}?ref=${cfg.branch}`, {
    headers: { 'Authorization': 'token ' + cfg.token }, muteHttpExceptions: true
  });
  const r2 = UrlFetchApp.fetch(`https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${GITHUB_PACKSJS_PATH}?ref=${cfg.branch}`, {
    headers: { 'Authorization': 'token ' + cfg.token }, muteHttpExceptions: true
  });
  return `Repo: ${cfg.owner}/${cfg.repo} (${cfg.branch}) · app.js: ${r1.getResponseCode() === 200 ? 'OK' : r1.getResponseCode()} · packs.js: ${r2.getResponseCode() === 200 ? 'OK' : r2.getResponseCode()}`;
}

function jsonResponse(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function jsonp(cb, obj) {
  const clean = /^[a-zA-Z_$][0-9a-zA-Z_$.]{0,60}$/.test(String(cb || '')) ? cb : 'callback';
  return ContentService.createTextOutput(clean + '(' + JSON.stringify(obj) + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
}

// ============================================================================
// API AUTENTICADA PARA LA MINI-APP ADMIN (todos los métodos validan sesión)
// ============================================================================
function adminCall(token, action, payload) {
  requireAdminToken_(token);
  const p = payload || {};
  switch (action) {
    case 'bootstrap': return apiBootstrap_();
    case 'orderStatus': return apiOrderStatus_(p);
    case 'orderSaveNote': return apiOrderSaveNote_(p);
    case 'orderSendInvoice': return apiOrderSendInvoice_(p);
    case 'orderDeductStock': return descontarStockPedido_(parseInt(p.row, 10));
    case 'createOrder': return apiCreateOrder_(p);
    case 'deleteOrder': return apiDeleteOrder_(p);
    case 'saveProduct': return apiSaveProduct_(p);
    case 'duplicateProduct': return apiDuplicateProduct_(p);
    case 'toggleProduct': return apiToggleProduct_(p);
    case 'deleteProduct': return apiDeleteProduct_(p);
    case 'saveCategory': return apiSaveCategory_(p);
    case 'deleteCategory': return apiDeleteCategory_(p);
    case 'savePack': return apiSavePack_(p);
    case 'deletePack': return apiDeletePack_(p);
    case 'adjustStock': return apiAdjustStock_(p);
    case 'saveStockItem': return apiSaveStockItem_(p);
    case 'deleteStockItem': return apiDeleteStockItem_(p);
    case 'saveStockAudit': return apiSaveStockAudit_(p);
    case 'deleteStockAudit': return apiDeleteStockAudit_(p);
    case 'logMerma': return apiLogMerma_(p);
    case 'deleteMerma': return apiDeleteMerma_(p);
    case 'addExpense': return apiSaveExpense_(p);
    case 'saveExpense': return apiSaveExpense_(p);
    case 'deleteExpense': return apiDeleteExpense_(p);
    case 'saveConfig': return apiSaveConfig_(p);
    case 'saveInicio': return apiSaveInicio_(p);
    case 'saveCollection': return apiSaveCollection_(p);
    case 'toggleCollection': return apiToggleCollection_(p);
    case 'deleteCollection': return apiDeleteCollection_(p);
    case 'saveGuide': return apiSaveGuide_(p);
    case 'deleteGuide': return apiDeleteGuide_(p);
    case 'saveCaso': return apiSaveCaso_(p);
    case 'deleteCaso': return apiDeleteCaso_(p);
    case 'saveTrabajo': return apiSaveTrabajo_(p);
    case 'deleteTrabajo': return apiDeleteTrabajo_(p);
    case 'uploadImage': return apiUploadImage_(p);
    case 'listImages': return apiListImages_();
    case 'sendTemplateEmail': return apiSendTemplateEmail_(p);
    case 'saveTemplate': return apiSaveTemplate_(p);
    case 'deleteTemplate': return apiDeleteTemplate_(p);
    case 'syncTodo': return { msg: sincronizarTodo_(true) };
    case 'syncProds': return { msg: sincronizarProductos_(true) };
    case 'syncPacks': return { msg: sincronizarPacks_(true) };
    case 'syncInicio': return { msg: sincronizarInicioYGuias_(true) };
    case 'syncContenido': return { msg: sincronizarInicioYGuias_(true) + ' · ' + sincronizarContenido_(true) };
    case 'recalcAll': return { msg: recalcAllProducts_(true) };
    case 'upgradeSheets': return { msg: actualizarHojasSinBorrar_(true) };
    case 'testGitHub': return { msg: testGitHub_(true) };
    case 'refreshFinanzas': return { msg: crearFinanzas_(true) + ' · ' + crearClientes_(true) };
    default: throw new Error('Acción desconocida: ' + action);
  }
}

function apiBootstrap_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cfg = getConfigParams();
  const emp = getEmpresa();
  const finPack = getFinanzasData_(true);
  const stats = getQuickStats(finPack.list);

  // Pedidos (más recientes primero, últimos 120)
  const pedidos = [];
  const pedSh = ss.getSheetByName(SHEET_NAME);
  if (pedSh && pedSh.getLastRow() > 1) {
    const vals = pedSh.getDataRange().getValues();
    const start = Math.max(1, vals.length - 120);
    for (let i = vals.length - 1; i >= start; i--) {
      const r = vals[i];
      if (!str(r[COL_PEDIDO.CODIGO - 1]) && !str(r[COL_PEDIDO.NOMBRE - 1])) continue;
      const items = parseOrderItemsFromRow_(r);
      const prodInfo = (str(r[COL_PEDIDO.TIPO - 1]) !== 'Contacto' && items.length)
        ? calcularProduccion_(items)
        : { totalMin: 0, lines: [], totales: [] };
      pedidos.push({
        row: i + 1,
        fecha: fmtDateEs(r[0], true),
        codigo: str(r[COL_PEDIDO.CODIGO - 1]),
        tipo: str(r[COL_PEDIDO.TIPO - 1]),
        nombre: str(r[COL_PEDIDO.NOMBRE - 1]),
        email: str(r[COL_PEDIDO.EMAIL - 1]),
        telefono: str(r[COL_PEDIDO.TELEFONO - 1]),
        direccion: str(r[COL_PEDIDO.DIRECCION - 1]),
        articulos: str(r[COL_PEDIDO.ARTICULOS - 1]),
        total: parseTotal(r[COL_PEDIDO.TOTAL - 1]),
        notas: str(r[COL_PEDIDO.NOTAS - 1]),
        estado: str(r[COL_PEDIDO.ESTADO - 1]) || 'Reserva recibida',
        metodo_pago: str(r[COL_PEDIDO.METODO_PAGO - 1]),
        entrega: str(r[COL_PEDIDO.ENTREGA - 1]),
        punto_recogida: str(r[COL_PEDIDO.PUNTO_RECOGIDA - 1]),
        num_factura: str(r[COL_PEDIDO.NUM_FACTURA - 1]),
        stock_desc: str(r[COL_PEDIDO.STOCK_DESC - 1]),
        nota_interna: str(r[COL_PEDIDO.NOTA_INTERNA - 1]),
        items,
        produccion: prodInfo
      });
    }
  }

  // Categorías (con número de fila para editar/borrar desde la app)
  const categorias = [];
  const catSh = ss.getSheetByName(CATEGORIAS_SHEET);
  if (catSh && catSh.getLastRow() > 1) {
    catSh.getDataRange().getValues().slice(1).forEach((r, idx) => {
      if (str(r[0])) categorias.push({ row: idx + 2, id: str(r[0]), name: str(r[1]) || str(r[0]), activo: r[2] === true });
    });
  }

  // Productos
  const productos = [];
  const pSh = ss.getSheetByName(PRODUCTOS_SHEET);
  if (pSh && pSh.getLastRow() > 1) {
    const vals = pSh.getDataRange().getValues();
    for (let i = 1; i < vals.length; i++) {
      const r = vals[i];
      if (!str(r[PROD_COL.ID - 1]) && !str(r[PROD_COL.NOMBRE - 1])) continue;
      productos.push({
        row: i + 1,
        id: str(r[PROD_COL.ID - 1]),
        nombre: str(r[PROD_COL.NOMBRE - 1]),
        desc: str(r[PROD_COL.DESC - 1]),
        cat: str(r[PROD_COL.CAT - 1]),
        cat2: str(r[PROD_COL.CAT2 - 1]),
        colores: str(r[PROD_COL.COLORES - 1]),
        tallas: str(r[PROD_COL.TALLAS - 1]),
        fil1: stripStar(r[PROD_COL.FIL1 - 1]), dyn1: isDynamicFil(r[PROD_COL.FIL1 - 1], r[PROD_COL.GRAMOS1 - 1]), g1: stripStar(r[PROD_COL.GRAMOS1 - 1]),
        fil2: stripStar(r[PROD_COL.FIL2 - 1]), dyn2: isDynamicFil(r[PROD_COL.FIL2 - 1], r[PROD_COL.GRAMOS2 - 1]), g2: stripStar(r[PROD_COL.GRAMOS2 - 1]),
        fil3: stripStar(r[PROD_COL.FIL3 - 1]), dyn3: isDynamicFil(r[PROD_COL.FIL3 - 1], r[PROD_COL.GRAMOS3 - 1]), g3: stripStar(r[PROD_COL.GRAMOS3 - 1]),
        fil4: stripStar(r[PROD_COL.FIL4 - 1]), dyn4: isDynamicFil(r[PROD_COL.FIL4 - 1], r[PROD_COL.GRAMOS4 - 1]), g4: stripStar(r[PROD_COL.GRAMOS4 - 1]),
        minutos: str(r[PROD_COL.MINUTOS - 1]),
        duracion: str(r[PROD_COL.DURACION - 1]),
        mult: str(r[PROD_COL.MULT - 1]),
        sCoste: num(r[PROD_COL.S_COSTE - 1]), sTotal: num(r[PROD_COL.S_TOTAL - 1]),
        mTotal: num(r[PROD_COL.M_TOTAL - 1]), lTotal: num(r[PROD_COL.L_TOTAL - 1]),
        badge: str(r[PROD_COL.BADGE - 1]),
        destacado: r[PROD_COL.DESTACADO - 1] === true,
        personalizable: r[PROD_COL.PERSONALIZABLE - 1] === true,
        activo: r[PROD_COL.ACTIVO - 1] === true
      });
    }
  }

  // Packs (verticales)
  const prodStats = getProductPriceCostMap_();
  const packs = readPacksSheet_().map(pk => {
    let coste = 0, sinDto = 0;
    pk.items.forEach(it => {
      const s = lookupProdSizeStats_(prodStats, it.id, it.talla);
      coste += s.coste * it.cantidad;
      sinDto += s.precio * it.cantidad;
    });
    return {
      id: pk.id, nombre: pk.nombre, descuento: pk.descuento, descripcion: pk.descripcion, activo: pk.activo,
      items: pk.items, coste: r2(coste), sinDto: r2(sinDto), precioFinal: r2(sinDto * (1 - pk.descuento / 100))
    };
  });

  // Stock
  const stock = getStockList_().map(s => ({ ...s, proveedor: safeHttpUrl(s.proveedor) || s.proveedor }));

  // Gastos (últimos 80)
  const gastos = [];
  const gSh = ss.getSheetByName(GASTOS_SHEET);
  if (gSh && gSh.getLastRow() > 1) {
    const vals = gSh.getDataRange().getValues();
    for (let i = vals.length - 1; i >= Math.max(1, vals.length - 80); i--) {
      const r = vals[i];
      if (!r[0] && !str(r[1])) continue;
      gastos.push({
        row: i + 1, fecha: fmtDateEs(r[0], false), concepto: str(r[1]),
        categoria: str(r[2]), importe: parseTotal(r[3]), proveedor: str(r[4]), notas: str(r[5])
      });
    }
  }

  // InicioWeb & Guías
  const inicio = [];
  const iSh = ss.getSheetByName(INICIO_SHEET);
  if (iSh && iSh.getLastRow() > 1) {
    iSh.getDataRange().getValues().slice(1).forEach(r => {
      if (str(r[0])) inicio.push({ k: str(r[0]), v: str(r[1]), help: str(r[2]) });
    });
  }
  const guias = [];
  const guiSh = ss.getSheetByName(GUIAS_SHEET);
  if (guiSh && guiSh.getLastRow() > 1) {
    guiSh.getDataRange().getValues().slice(1).forEach((r, idx) => {
      if (str(r[2]) || str(r[0])) {
        const meta = parseGuideMeta_(r[8]);
        guias.push({
          row: idx + 2, id: str(r[0]), tag: str(r[1]), title: str(r[2]), intro: str(r[3]),
          points: str(r[4]), activo: r[5] === true,
          tipo: normText(r[6]) === 'blog' ? 'blog' : 'guia',
          fecha: str(r[7]), cover: meta.cover, sections: meta.sections
        });
      }
    });
  }

  // Casos de éxito (contenido.js)
  const casos = [];
  const casSh = ss.getSheetByName(CASOS_SHEET);
  if (casSh && casSh.getLastRow() > 1) {
    casSh.getDataRange().getValues().slice(1).forEach((r, idx) => {
      if (str(r[1]) || str(r[0])) {
        casos.push({
          row: idx + 2, id: str(r[0]), titulo: str(r[1]), fecha: str(r[2]), portada: str(r[3]),
          resumen: str(r[4]), material: str(r[5]), medidas: str(r[6]), plazo: str(r[7]),
          encargo: str(r[8]), proceso: str(r[9]), resultado: str(r[10]),
          fotos: str(r[11]), activo: r[12] === true
        });
      }
    });
  }

  // Galería rápida a medida (contenido.js)
  const trabajos = [];
  const galSh = ss.getSheetByName(GALERIA_SHEET);
  if (galSh && galSh.getLastRow() > 1) {
    galSh.getDataRange().getValues().slice(1).forEach((r, idx) => {
      if (str(r[0]) || str(r[1])) {
        trabajos.push({ row: idx + 2, img: str(r[0]), titulo: str(r[1]), texto: str(r[2]), activo: r[3] === true });
      }
    });
  }

  // Plantillas de correo (usa las de defecto si aún no se creó la hoja)
  const plantillas = [];
  const pltSh = ss.getSheetByName(PLANTILLAS_SHEET);
  if (pltSh && pltSh.getLastRow() > 1) {
    pltSh.getDataRange().getValues().slice(1).forEach((r, idx) => {
      if (str(r[2]) || str(r[0])) {
        plantillas.push({
          row: idx + 2, id: str(r[0]), cat: str(r[1]) || 'General',
          nombre: str(r[2]), asunto: str(r[3]), cuerpo: str(r[4]), estadoSug: str(r[5])
        });
      }
    });
  } else {
    defaultEmailTemplates_().forEach(t => {
      plantillas.push({ row: 0, id: t[0], cat: t[1], nombre: t[2], asunto: t[3], cuerpo: t[4], estadoSug: t[5] });
    });
  }

  // Historial de correos / notificaciones (últimos 80)
  const notificaciones = [];
  const nSh = ss.getSheetByName(NOTIF_SHEET);
  if (nSh && nSh.getLastRow() > 1) {
    const nVals = nSh.getDataRange().getValues();
    for (let i = nVals.length - 1; i >= Math.max(1, nVals.length - 80); i--) {
      const r = nVals[i];
      if (!r[0] && !str(r[1])) continue;
      notificaciones.push({
        fecha: fmtDateEs(r[0], true), codigo: str(r[1]), email: str(r[2]),
        estado: str(r[3]), tipo: str(r[4]), resultado: str(r[5]), detalle: str(r[6])
      });
    }
  }

  // Mermas / impresiones fallidas (últimas 50)
  const mermas = [];
  const mSh = ss.getSheetByName(MERMAS_SHEET);
  if (mSh && mSh.getLastRow() > 1) {
    const mVals = mSh.getDataRange().getValues();
    for (let i = mVals.length - 1; i >= Math.max(1, mVals.length - 50); i--) {
      const r = mVals[i];
      if (!r[0] && !str(r[1])) continue;
      mermas.push({
        row: i + 1,
        fecha: fmtDateEs(r[0], true), filamento: str(r[1]), gramos: Math.round(num(r[2])),
        coste: parseTotal(r[3]), motivo: str(r[4]), pedido: str(r[5])
      });
    }
  }

  // CRM Clientes en vivo (calculado desde Pedidos)
  const cliMap = {};
  if (pedSh && pedSh.getLastRow() > 1) {
    pedSh.getDataRange().getValues().slice(1).forEach(r => {
      const em = str(r[COL_PEDIDO.EMAIL - 1]).toLowerCase();
      const tipo = str(r[COL_PEDIDO.TIPO - 1]);
      if (!em || tipo === 'Contacto') return;
      if (!cliMap[em]) {
        cliMap[em] = {
          email: em, nombre: str(r[COL_PEDIDO.NOMBRE - 1]), telefono: str(r[COL_PEDIDO.TELEFONO - 1]),
          direccion: str(r[COL_PEDIDO.PUNTO_RECOGIDA - 1]) !== '—' && str(r[COL_PEDIDO.PUNTO_RECOGIDA - 1])
            ? str(r[COL_PEDIDO.PUNTO_RECOGIDA - 1]) : str(r[COL_PEDIDO.DIRECCION - 1]),
          pedidos: 0, total: 0, ultimoTs: 0, ultimo: '', codigos: []
        };
      }
      const c = cliMap[em];
      const est = str(r[COL_PEDIDO.ESTADO - 1]);
      if (est !== 'Cancelado') {
        c.pedidos++;
        c.total = r2(c.total + parseTotal(r[COL_PEDIDO.TOTAL - 1]));
      }
      const cod = str(r[COL_PEDIDO.CODIGO - 1]);
      if (cod) c.codigos.push({ codigo: cod, estado: est || 'Reserva recibida', total: parseTotal(r[COL_PEDIDO.TOTAL - 1]), fecha: fmtDateEs(r[0], false) });
      const ts = r[0] ? new Date(r[0]).getTime() : 0;
      if (ts > c.ultimoTs) { c.ultimoTs = ts; c.ultimo = fmtDateEs(r[0], false); }
    });
  }
  const clientes = Object.values(cliMap).sort((a, b) => b.total - a.total).map(c => ({
    email: c.email, nombre: c.nombre, telefono: c.telefono, direccion: c.direccion,
    pedidos: c.pedidos, total: c.total, ticketMedio: c.pedidos ? r2(c.total / c.pedidos) : 0,
    ultimo: c.ultimo, tier: c.total >= 60 || c.pedidos >= 3 ? 'VIP' : (c.pedidos >= 2 ? 'Recurrente' : 'Nuevo'),
    codigos: c.codigos.slice(-10).reverse()
  }));

  // Demanda real de filamento de TODA la cola activa (sin descontar aún)
  const stockById = {};
  stock.forEach(s => { stockById[s.id] = s; });
  const demandMap = {};
  let totalMinCola = 0, pedidosSinStockDesc = 0;
  pedidos.forEach(o => {
    if (o.estado === 'Entregado' || o.estado === 'Cancelado' || o.tipo === 'Contacto') return;
    if (o.stock_desc && o.stock_desc.toLowerCase().startsWith('sí')) return;
    pedidosSinStockDesc++;
    totalMinCola += (o.produccion && o.produccion.totalMin) || 0;
    ((o.produccion && o.produccion.totales) || []).forEach(t => {
      const k = t.stockId || ('CUSTOM:' + normText(t.label));
      if (!demandMap[k]) {
        const sObj = t.stockId ? stockById[t.stockId] : null;
        demandMap[k] = {
          stockId: t.stockId || '', label: t.label, gramosNec: 0,
          gramosDisp: sObj ? Math.round(sObj.gramos) : 0,
          matched: !!sObj, pedidos: []
        };
      }
      demandMap[k].gramosNec = Math.round(demandMap[k].gramosNec + (t.gramos || 0));
      if (o.codigo && demandMap[k].pedidos.indexOf(o.codigo) === -1) demandMap[k].pedidos.push(o.codigo);
    });
  });
  const tallerQueue = {
    pedidosPend: pedidosSinStockDesc,
    totalMin: totalMinCola,
    filamentos: Object.values(demandMap).map(x => ({
      ...x, faltaG: Math.max(0, x.gramosNec - x.gramosDisp)
    })).sort((a, b) => b.faltaG - a.faltaG || b.gramosNec - a.gramosNec)
  };

  // Gastos por categoría + Resumen trimestral (T1..T4) con COGS real
  const finanzas = finPack.list;
  const reports = finPack.reports;
  const catGasMap = {};
  if (gSh && gSh.getLastRow() > 1) {
    gSh.getDataRange().getValues().slice(1).forEach(r => {
      if (!r[0] && !str(r[1])) return;
      const c = str(r[2]) || 'Otros';
      catGasMap[c] = r2((catGasMap[c] || 0) + parseTotal(r[3]));
    });
  }
  const gastosPorCat = Object.entries(catGasMap).sort((a, b) => b[1] - a[1]).map(([categoria, total]) => ({ categoria, total }));

  const trimMap = {};
  finanzas.forEach(m => {
    const t = m.trimestre;
    if (!trimMap[t]) {
      trimMap[t] = {
        trimestre: t, pedidos: 0, ingresos: 0, base: 0, iva: 0,
        costeMat: 0, costeEmb: 0, costeDirecto: 0, costeTrabajo: 0, mermasCoste: 0,
        gastos: 0, gastosFijos: 0, beneficioBruto: 0, beneficio: 0, irpfEst: 0, flujoCaja: 0
      };
    }
    const x = trimMap[t];
    x.pedidos += m.pedidos;
    x.ingresos = r2(x.ingresos + m.ingresos);
    x.base = r2(x.base + m.base);
    x.iva = r2(x.iva + m.iva);
    x.costeMat = r2(x.costeMat + m.costeMat);
    x.costeEmb = r2(x.costeEmb + m.costeEmb);
    x.costeDirecto = r2(x.costeDirecto + m.costeDirecto);
    x.costeTrabajo = r2(x.costeTrabajo + m.costeTrabajo);
    x.mermasCoste = r2(x.mermasCoste + m.mermasCoste);
    x.gastos = r2(x.gastos + m.gastos);
    x.gastosFijos = r2(x.gastosFijos + m.gastosFijos);
    x.beneficioBruto = r2(x.base - x.costeDirecto - x.mermasCoste);
    x.beneficio = r2(x.beneficioBruto - x.gastosFijos);
    x.irpfEst = r2(Math.max(0, x.beneficio * (cfg.bufferIRPF || 0)));
    x.flujoCaja = r2(x.ingresos - x.gastos);
  });
  const trimestres = Object.values(trimMap).sort((a, b) => b.trimestre.localeCompare(a.trimestre));

  // Historial de inventarios / recuentos de stock (últimos 15)
  const invMap = {};
  const invSh = ss.getSheetByName(INVENTARIO_SHEET);
  if (invSh && invSh.getLastRow() > 1) {
    const iv = invSh.getDataRange().getValues();
    for (let i = Math.max(1, iv.length - 400); i < iv.length; i++) {
      const r = iv[i];
      const aid = str(r[1]);
      if (!aid) continue;
      if (!invMap[aid]) {
        invMap[aid] = { id: aid, fecha: fmtDateEs(r[0], true), nota: str(r[9]), totalBobinas: 0, conDesfase: 0, diffG: 0, impactoEur: 0, rows: [] };
      }
      const diffG = Math.round(num(r[6]));
      const impE = r2(num(r[8]));
      invMap[aid].totalBobinas++;
      if (diffG !== 0) invMap[aid].conDesfase++;
      invMap[aid].diffG += diffG;
      invMap[aid].impactoEur = r2(invMap[aid].impactoEur + impE);
      invMap[aid].rows.push({
        id: str(r[2]), label: str(r[3]), teoricoG: Math.round(num(r[4])),
        realG: Math.round(num(r[5])), diffG, precioKg: r2(num(r[7])), impactoEur: impE
      });
    }
  }
  const inventarios = Object.values(invMap).reverse().slice(0, 15);

  const colecciones = readCollectionsSheet_();

  return {
    empresa: emp, config: cfg, stats, analytics: getDashboardAnalytics_(), estados: ESTADOS, categoriasGasto: CATEGORIAS_GASTO,
    pedidos, clientes, categorias, productos, packs, stock, tallerQueue, mermas, inventarios,
    gastos, gastosPorCat, finanzas, trimestres, reports, inicio, colecciones, guias, casos, trabajos, plantillas, notificaciones
  };
}

function apiOrderStatus_(p) {
  const row = parseInt(p.row, 10);
  const nuevo = str(p.estado);
  if (!row || row < 2) throw new Error('Fila inválida.');
  if (ESTADOS.indexOf(nuevo) === -1) throw new Error('Estado no válido.');
  const sh = getSheet();
  ensurePedidosExtraCols_(sh);
  sh.getRange(row, COL_PEDIDO.ESTADO).setValue(nuevo);

  let stockMsg = '';
  if (p.descontarStock === true || (nuevo === 'En fabricación' && getConfigParams().descontarStockAuto)) {
    const sr = descontarStockPedido_(row);
    stockMsg = sr.ok ? ' · 🧵 ' + sr.msg : '';
  }
  const res = enviarCorreoEstadoYFactura_(row, nuevo, p.enviarCorreo === true, false);
  return {
    msg: `Estado actualizado a "${nuevo}"` + (p.enviarCorreo ? ` · 📧 Correo enviado (${res.pdfLog})` : '') + stockMsg,
    num_factura: res.numFact
  };
}

function apiOrderSendInvoice_(p) {
  const row = parseInt(p.row, 10);
  if (!row || row < 2) throw new Error('Fila inválida.');
  const sh = getSheet();
  const est = str(sh.getRange(row, COL_PEDIDO.ESTADO).getValue()) || 'Pago recibido';
  const res = enviarCorreoEstadoYFactura_(row, est, true, true);
  return { msg: `Factura ${res.numFact} enviada al cliente (${res.pdfLog}).`, num_factura: res.numFact };
}

function apiSaveProduct_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(PRODUCTOS_SHEET);
  if (!sh) throw new Error('No existe la hoja Productos.');
  const nombre = str(p.nombre);
  if (!nombre) throw new Error('El nombre es obligatorio.');
  const id = str(p.id) || slugify(nombre);

  const fVal = (fid, dyn) => {
    const clean = stripStar(fid);
    if (!clean) return dyn ? '*' : '';
    return dyn ? clean + '*' : clean;
  };

  let row = parseInt(p.row, 10);
  if (!row || row < 2) {
    row = sh.getLastRow() + 1;
    sh.getRange(row, PROD_COL.DESTACADO, 1, 3).insertCheckboxes();
  }
  sh.getRange(row, 1, 1, PROD_COL.MULT).setValues([[
    id, nombre, str(p.desc), str(p.cat) || 'decoracion', str(p.cat2), str(p.colores) || 'Único', str(p.tallas) || 'Único',
    fVal(p.fil1, p.dyn1), str(p.g1),
    fVal(p.fil2, p.dyn2), str(p.g2),
    fVal(p.fil3, p.dyn3), str(p.g3),
    fVal(p.fil4, p.dyn4), str(p.g4),
    str(p.minutos), str(p.duracion), str(p.mult) || '2'
  ]]);
  sh.getRange(row, PROD_COL.BADGE, 1, 4).setValues([[
    str(p.badge), p.destacado === true, p.personalizable === true, p.activo === true
  ]]);
  recalcProductRow(sh, row);
  recalcPacksSheet_();
  return { msg: `Producto "${nombre}" guardado y recalculado.`, id, row };
}

function apiToggleProduct_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PRODUCTOS_SHEET);
  if (!sh || !row || row < 2) throw new Error('Producto inválido.');
  sh.getRange(row, PROD_COL.ACTIVO).setValue(p.activo === true);
  return { msg: p.activo ? 'Producto activado.' : 'Producto desactivado.' };
}

function apiSavePack_(p) {
  const nombre = str(p.nombre);
  if (!nombre) throw new Error('El nombre del pack es obligatorio.');
  const id = str(p.id) || slugify(nombre);
  const items = (Array.isArray(p.items) ? p.items : [])
    .filter(x => str(x.id))
    .map(x => ({ id: str(x.id), cantidad: Math.max(1, parseInt(x.cantidad, 10) || 1), talla: str(x.talla) || 'S' }));
  if (!items.length) throw new Error('Añade al menos 1 producto al pack.');

  const packs = readPacksSheet_();
  const origId = str(p.origId);
  const newObj = { id, nombre, descuento: Math.min(90, Math.max(0, num(p.descuento))), descripcion: str(p.descripcion), activo: p.activo === true, items };
  const idx = packs.findIndex(x => x.id === (origId || id));
  if (idx >= 0) packs[idx] = newObj; else packs.push(newObj);
  writePacksSheet_(packs);
  return { msg: `Pack "${nombre}" guardado (${items.length} productos).` };
}

function apiDeletePack_(p) {
  const id = str(p.id);
  const packs = readPacksSheet_().filter(x => x.id !== id);
  writePacksSheet_(packs);
  return { msg: 'Pack eliminado.' };
}

function apiAdjustStock_(p) {
  const row = parseInt(p.row, 10);
  const delta = num(p.delta);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STOCK_SHEET);
  if (!sh || !row || row < 2) throw new Error('Filamento inválido.');
  const cur = num(sh.getRange(row, 4).getValue());
  const next = Math.max(0, Math.round(cur + delta));
  sh.getRange(row, 4).setValue(next);
  return { msg: `Stock actualizado: ${next} g`, gramos: next };
}

function apiSaveStockItem_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(STOCK_SHEET);
  if (!sh) { actualizarHojasSinBorrar_(true); sh = ss.getSheetByName(STOCK_SHEET); }
  const id = str(p.id) || slugify((str(p.material) + '-' + str(p.color))).toUpperCase();
  if (!id) throw new Error('Indica ID o Material + Color.');
  let row = parseInt(p.row, 10);
  if (!row || row < 2) row = sh.getLastRow() + 1;
  const prov = str(p.proveedor);
  sh.getRange(row, 1, 1, 6).setValues([[
    id, str(p.material) || 'PLA', str(p.color), Math.max(0, Math.round(num(p.gramos))), r2(num(p.precioKg)), prov
  ]]);
  sh.getRange(row, 4).setNumberFormat('#,##0" g"');
  sh.getRange(row, 5).setNumberFormat('#,##0.00" €"');
  return { msg: `Bobina "${id}" guardada.` };
}

function apiSaveStockAudit_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const stSh = ss.getSheetByName(STOCK_SHEET);
  if (!stSh) throw new Error('No existe la hoja StockFilamento.');
  let invSh = ss.getSheetByName(INVENTARIO_SHEET);
  if (!invSh) { actualizarHojasSinBorrar_(true); invSh = ss.getSheetByName(INVENTARIO_SHEET); }

  const items = Array.isArray(p.items) ? p.items : [];
  if (!items.length) throw new Error('No hay bobinas para inventariar.');

  const stockList = getStockList_();
  const byRow = {};
  stockList.forEach(s => { byRow[s.row] = s; });

  const now = new Date();
  const auditId = 'INV-' + Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyyMMdd-HHmm');
  const nota = str(p.nota);
  const outRows = [];
  const reportRows = [];
  let conDesfase = 0, diffGTotal = 0, impactoTotal = 0, perdidaEur = 0, perdidaG = 0;

  items.forEach(it => {
    const s = byRow[parseInt(it.row, 10)];
    if (!s) return;
    const teorico = Math.round(s.gramos || 0);
    const real = Math.max(0, Math.round(num(it.realG)));
    const diff = real - teorico;
    const imp = r2((diff / 1000) * (s.precioKg || 0));
    if (diff !== 0) {
      stSh.getRange(s.row, 4).setValue(real);
      conDesfase++;
    }
    diffGTotal += diff;
    impactoTotal = r2(impactoTotal + imp);
    if (diff < 0) {
      perdidaG += Math.abs(diff);
      perdidaEur = r2(perdidaEur + Math.abs(imp));
    }
    const label = `${s.material} ${s.color}`.trim();
    outRows.push([now, auditId, s.id, label, teorico, real, diff, r2(s.precioKg || 0), imp, nota]);
    reportRows.push({ id: s.id, label, teoricoG: teorico, realG: real, diffG: diff, precioKg: r2(s.precioKg || 0), impactoEur: imp });
  });

  if (!outRows.length) throw new Error('No se encontraron bobinas válidas.');
  const startR = invSh.getLastRow() + 1;
  invSh.getRange(startR, 1, outRows.length, 10).setValues(outRows);
  invSh.getRange(startR, 1, outRows.length, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  invSh.getRange(startR, 5, outRows.length, 3).setNumberFormat('#,##0" g"');
  invSh.getRange(startR, 8, outRows.length, 2).setNumberFormat('#,##0.00" €"');

  if (p.registrarMerma === true && perdidaG > 0) {
    let mSh = ss.getSheetByName(MERMAS_SHEET);
    if (!mSh) { actualizarHojasSinBorrar_(true); mSh = ss.getSheetByName(MERMAS_SHEET); }
    mSh.appendRow([now, auditId, perdidaG, perdidaEur, 'Desfase inventario' + (nota ? ': ' + nota : ''), '']);
    const lr = mSh.getLastRow();
    mSh.getRange(lr, 1).setNumberFormat('dd/MM/yyyy HH:mm');
    mSh.getRange(lr, 3).setNumberFormat('#,##0" g"');
    mSh.getRange(lr, 4).setNumberFormat('#,##0.00" €"');
  }

  return {
    msg: `Inventario ${auditId} guardado: ${conDesfase} bobinas con desfase (${diffGTotal >= 0 ? '+' : ''}${diffGTotal} g · ${formatEur(impactoTotal)}).`,
    audit: {
      id: auditId,
      fecha: fmtDateEs(now, true),
      nota,
      totalBobinas: reportRows.length,
      conDesfase,
      diffG: diffGTotal,
      impactoEur: impactoTotal,
      rows: reportRows
    }
  };
}

function apiSaveExpense_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(GASTOS_SHEET);
  if (!sh) { actualizarHojasSinBorrar_(true); sh = ss.getSheetByName(GASTOS_SHEET); }
  const concepto = str(p.concepto);
  const importe = r2(num(p.importe));
  if (!concepto || importe <= 0) throw new Error('Indica concepto e importe mayor que 0.');
  const fecha = p.fecha ? new Date(p.fecha + 'T12:00:00') : new Date();
  let row = parseInt(p.row, 10);
  if (row && row >= 2 && row <= sh.getLastRow()) {
    sh.getRange(row, 1, 1, 6).setValues([[fecha, concepto, str(p.categoria) || 'Otros', importe, str(p.proveedor), str(p.notas)]]);
    sh.getRange(row, 1).setNumberFormat('dd/MM/yyyy');
    sh.getRange(row, 4).setNumberFormat('#,##0.00" €"');
    return { msg: `Gasto "${concepto}" actualizado (${formatEur(importe)}).` };
  }
  sh.appendRow([fecha, concepto, str(p.categoria) || 'Otros', importe, str(p.proveedor), str(p.notas)]);
  const lr = sh.getLastRow();
  sh.getRange(lr, 1).setNumberFormat('dd/MM/yyyy');
  sh.getRange(lr, 4).setNumberFormat('#,##0.00" €"');
  return { msg: `Gasto "${concepto}" (${formatEur(importe)}) registrado.` };
}
function apiAddExpense_(p) { return apiSaveExpense_(p); }

function apiDeleteExpense_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GASTOS_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Fila inválida.');
  sh.deleteRow(row);
  return { msg: 'Gasto eliminado.' };
}

function apiSaveInicio_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(INICIO_SHEET);
  if (!sh) { actualizarHojasSinBorrar_(true); sh = ss.getSheetByName(INICIO_SHEET); }
  const kv = p.values || {};
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const k = str(rows[i][0]);
    if (Object.prototype.hasOwnProperty.call(kv, k)) {
      sh.getRange(i + 1, 2).setValue(str(kv[k]));
    }
  }
  return { msg: 'Textos y ajustes de InicioWeb guardados. Pulsa "Publicar inicio" para subirlos a la web.' };
}

function apiSaveGuide_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(GUIAS_SHEET);
  if (!sh) { actualizarHojasSinBorrar_(true); sh = ss.getSheetByName(GUIAS_SHEET); }
  if (sh.getLastColumn() < 9) {
    sh.getRange(1, 7, 1, 3).setValues([['Tipo (guia/blog)', 'Fecha', 'Portada / Secciones JSON']])
      .setFontWeight('bold').setBackground(THEME.dark).setFontColor('#FFFFFF');
  }
  const title = str(p.title);
  if (!title) throw new Error('El título es obligatorio.');
  const tipo = normText(p.tipo) === 'blog' ? 'blog' : 'guia';
  const sections = Array.isArray(p.sections) ? p.sections.filter(x => str(x.sub) || str(x.body)) : [];
  const metaJson = (str(p.cover) || sections.length) ? JSON.stringify({ cover: str(p.cover), sections }) : '';
  let row = parseInt(p.row, 10);
  if (!row || row < 2) { row = sh.getLastRow() + 1; sh.getRange(row, 6).insertCheckboxes(); }
  sh.getRange(row, 1, 1, 9).setValues([[
    str(p.id) || slugify(title), str(p.tag) || (tipo === 'blog' ? 'Blog' : 'Guía'),
    title, str(p.intro), str(p.points), p.activo === true,
    tipo, str(p.fecha), metaJson
  ]]);
  return { msg: `${tipo === 'blog' ? 'Artículo' : 'Guía'} "${title}" guardado.` };
}
function apiDeleteGuide_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GUIAS_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Fila inválida.');
  sh.deleteRow(row);
  return { msg: 'Elemento eliminado.' };
}

function apiSaveCaso_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CASOS_SHEET);
  if (!sh) { actualizarHojasSinBorrar_(true); sh = ss.getSheetByName(CASOS_SHEET); }
  const titulo = str(p.titulo);
  if (!titulo) throw new Error('El título es obligatorio.');
  let row = parseInt(p.row, 10);
  if (!row || row < 2) { row = sh.getLastRow() + 1; sh.getRange(row, 13).insertCheckboxes(); }
  sh.getRange(row, 1, 1, 13).setValues([[
    str(p.id) || slugify(titulo), titulo, str(p.fecha), str(p.portada), str(p.resumen),
    str(p.material), str(p.medidas), str(p.plazo), str(p.encargo), str(p.proceso),
    str(p.resultado), str(p.fotos), p.activo === true
  ]]);
  return { msg: `Caso de éxito "${titulo}" guardado.` };
}
function apiDeleteCaso_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CASOS_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Fila inválida.');
  sh.deleteRow(row);
  return { msg: 'Caso de éxito eliminado.' };
}

function apiSaveTrabajo_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(GALERIA_SHEET);
  if (!sh) { actualizarHojasSinBorrar_(true); sh = ss.getSheetByName(GALERIA_SHEET); }
  const img = str(p.img);
  if (!img) throw new Error('Indica o sube una foto.');
  let row = parseInt(p.row, 10);
  if (!row || row < 2) { row = sh.getLastRow() + 1; sh.getRange(row, 4).insertCheckboxes(); }
  sh.getRange(row, 1, 1, 4).setValues([[img, str(p.titulo), str(p.texto), p.activo === true]]);
  return { msg: 'Trabajo de galería guardado.' };
}
function apiDeleteTrabajo_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(GALERIA_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Fila inválida.');
  sh.deleteRow(row);
  return { msg: 'Foto eliminada de la galería.' };
}

function apiOrderSaveNote_(p) {
  const row = parseInt(p.row, 10);
  if (!row || row < 2) throw new Error('Fila inválida.');
  const sh = getSheet();
  ensurePedidosExtraCols_(sh);
  if (p.nota_interna !== undefined) sh.getRange(row, COL_PEDIDO.NOTA_INTERNA).setValue(str(p.nota_interna));
  if (p.total !== undefined && str(p.total) !== '') {
    sh.getRange(row, COL_PEDIDO.TOTAL).setValue(r2(num(p.total))).setNumberFormat('#,##0.00" €"');
  }
  return { msg: 'Datos internos del pedido guardados.' };
}

function apiDuplicateProduct_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PRODUCTOS_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Producto inválido.');
  const vals = sh.getRange(row, 1, 1, NUM_PROD_COLS).getValues()[0];
  const origName = str(vals[PROD_COL.NOMBRE - 1]) || 'Producto';
  const origId = str(vals[PROD_COL.ID - 1]) || slugify(origName);
  vals[PROD_COL.NOMBRE - 1] = origName + ' (copia)';
  vals[PROD_COL.ID - 1] = origId + '-copia-' + String(Date.now()).slice(-3);
  vals[PROD_COL.ACTIVO - 1] = false;
  const newRow = sh.getLastRow() + 1;
  sh.getRange(newRow, 1, 1, NUM_PROD_COLS).setValues([vals]);
  sh.getRange(newRow, PROD_COL.DESTACADO, 1, 3).insertCheckboxes();
  sh.getRange(newRow, PROD_COL.DESTACADO).setValue(vals[PROD_COL.DESTACADO - 1] === true);
  sh.getRange(newRow, PROD_COL.PERSONALIZABLE).setValue(vals[PROD_COL.PERSONALIZABLE - 1] === true);
  sh.getRange(newRow, PROD_COL.ACTIVO).setValue(false);
  recalcProductRow(sh, newRow);
  return { msg: `Duplicado como "${vals[PROD_COL.NOMBRE - 1]}" (oculto hasta que lo actives).` };
}

function apiSaveCategory_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(CATEGORIAS_SHEET);
  if (!sh) { actualizarHojasSinBorrar_(true); sh = ss.getSheetByName(CATEGORIAS_SHEET); }
  const name = str(p.name);
  if (!name) throw new Error('El nombre de la categoría es obligatorio.');
  const id = str(p.id) || slugify(name);
  let row = parseInt(p.row, 10);
  if (!row || row < 2) { row = sh.getLastRow() + 1; sh.getRange(row, 3).insertCheckboxes(); }
  sh.getRange(row, 1, 1, 3).setValues([[id, name, p.activo === true]]);
  return { msg: `Categoría "${name}" guardada.` };
}
function apiDeleteCategory_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CATEGORIAS_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Categoría inválida.');
  sh.deleteRow(row);
  return { msg: 'Categoría eliminada.' };
}

function apiLogMerma_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let mSh = ss.getSheetByName(MERMAS_SHEET);
  if (!mSh) { actualizarHojasSinBorrar_(true); mSh = ss.getSheetByName(MERMAS_SHEET); }
  const filId = str(p.filId);
  const gramos = Math.round(num(p.gramos));
  if (!filId || gramos <= 0) throw new Error('Elige filamento y gramos perdidos (> 0).');
  const stockList = getStockList_();
  const s = stockList.find(x => x.id === filId);
  let coste = 0;
  if (s) {
    coste = r2((gramos / 1000) * (s.precioKg || 0));
    const stSh = ss.getSheetByName(STOCK_SHEET);
    const next = Math.max(0, Math.round(s.gramos - gramos));
    stSh.getRange(s.row, 4).setValue(next);
  }
  const motivo = str(p.motivo) || 'Impresión fallida';
  const pedido = str(p.pedido);
  mSh.appendRow([new Date(), filId, gramos, coste, motivo, pedido]);
  const lr = mSh.getLastRow();
  mSh.getRange(lr, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  mSh.getRange(lr, 3).setNumberFormat('#,##0" g"');
  mSh.getRange(lr, 4).setNumberFormat('#,##0.00" €"');
  if (p.registrarGasto === true && coste > 0) {
    apiSaveExpense_({
      concepto: `Merma 3D: ${filId} (-${gramos} g)`,
      categoria: 'Filamento',
      importe: coste,
      notas: motivo + (pedido ? ' · Pedido ' + pedido : '')
    });
  }
  return { msg: `Merma registrada: -${gramos} g de ${filId} (~${formatEur(coste)}).` };
}

function apiCreateOrder_(p) {
  const sh = getSheet();
  const nombre = str(p.nombre);
  if (!nombre) throw new Error('El nombre del cliente es obligatorio.');
  const canal = str(p.canal) || 'Manual';
  const codigo = str(p.codigo) || ('MAN-' + Math.random().toString(36).slice(2, 6).toUpperCase());
  const rawItems = Array.isArray(p.items) ? p.items : [];
  const items = rawItems
    .filter(x => str(x.id) || str(x.name))
    .map(x => ({
      id: str(x.id),
      name: str(x.name) || str(x.id),
      size: str(x.size) || 'M',
      color: str(x.color) || 'Único',
      qty: Math.max(1, parseInt(x.qty, 10) || 1),
      price: Math.max(0, num(x.price))
    }));
  const artTxt = str(p.articulos) || items.map((it, i) =>
    `${i + 1}. ${it.name} | Cant: ${it.qty} | Color: ${it.color} | Talla: ${it.size} | ${formatEur(it.price * it.qty)}`
  ).join('\n');
  if (!artTxt) throw new Error('Añade al menos un producto o una descripción.');
  const sumItems = items.reduce((s, it) => s + it.price * it.qty, 0);
  const total = (p.total !== '' && p.total !== undefined && p.total !== null) ? Math.max(0, num(p.total)) : Math.round(sumItems * 100) / 100;
  const estado = str(p.estado) || 'Reserva recibida';
  const punto = str(p.punto_recogida) || 'Acordado';
  const notaInt = [canal ? `[${canal}]` : '', str(p.nota_interna)].filter(Boolean).join(' ');
  const rowVals = [
    new Date(),
    codigo,
    str(p.tipo) || (items.length ? 'Catálogo' : 'A medida'),
    nombre,
    str(p.email),
    str(p.telefono),
    str(p.direccion) || ('Recogida en: ' + punto),
    artTxt,
    total,
    str(p.notas),
    estado,
    str(p.metodo_pago) || 'efectivo',
    str(p.entrega) || 'recogida',
    punto,
    '',
    '',
    items.length ? JSON.stringify(items) : '',
    notaInt
  ];
  sh.appendRow(rowVals);
  const newRow = sh.getLastRow();
  if (p.descontarStock === true || (estado === 'En fabricación' && getConfig().descontarStockAuto)) {
    try { descontarStockPedido_(newRow); } catch (_) {}
  }
  try { refreshFinanzasYClientes_(); } catch (_) {}
  return { msg: `Pedido manual ${codigo} creado (${formatEur(total)}).`, codigo, row: newRow };
}

function apiDeleteOrder_(p) {
  const row = parseInt(p.row, 10);
  const sh = getSheet();
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Pedido inválido.');
  sh.deleteRow(row);
  return { msg: 'Pedido eliminado.' };
}

function apiDeleteProduct_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PRODUCTOS_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Producto inválido.');
  const name = str(sh.getRange(row, 2).getValue()) || str(sh.getRange(row, 1).getValue());
  sh.deleteRow(row);
  try { recalcPacksSheet_(); } catch (_) {}
  return { msg: `Producto "${name || 'seleccionado'}" eliminado.` };
}

function apiDeleteStockItem_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(STOCK_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Bobina inválida.');
  sh.deleteRow(row);
  return { msg: 'Bobina eliminada del stock.' };
}

function apiDeleteStockAudit_(p) {
  const aid = str(p.id);
  if (!aid) throw new Error('ID de inventario inválido.');
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(INVENTARIO_SHEET);
  if (!sh || sh.getLastRow() < 2) throw new Error('No hay inventarios.');
  const vals = sh.getDataRange().getValues();
  let removed = 0;
  for (let i = vals.length - 1; i >= 1; i--) {
    if (str(vals[i][1]) === aid) {
      sh.deleteRow(i + 1);
      removed++;
    }
  }
  if (!removed) throw new Error('No se encontró ese inventario.');
  return { msg: `Informe ${aid} eliminado (${removed} filas).` };
}

function apiDeleteMerma_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(MERMAS_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Merma inválida.');
  sh.deleteRow(row);
  return { msg: 'Registro de merma eliminado.' };
}

function ensureColeccionesSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(COLECCIONES_SHEET);
  if (!sh) {
    actualizarHojasSinBorrar_(true);
    sh = ss.getSheetByName(COLECCIONES_SHEET);
  }
  return sh;
}

function apiSaveCollection_(p) {
  const sh = ensureColeccionesSheet_();
  const titulo = str(p.titulo);
  if (!titulo) throw new Error('El título de la colección es obligatorio.');
  const id = str(p.id) || slugify(titulo) || ('col-' + Date.now());
  const etiqueta = str(p.etiqueta) || '✨ Colección';
  const subtitulo = str(p.subtitulo);
  const cat = str(p.cat);
  const idsText = splitCommas(str(p.idsText)).join(', ');
  const btnText = str(p.btnText) || 'Ver la colección →';
  const color = /^#[0-9a-fA-F]{6}$/.test(str(p.color)) ? str(p.color) : '#0C1F19';
  const activa = p.activa === true;
  let row = parseInt(p.row, 10);
  if (!row || row < 2 || row > sh.getLastRow()) {
    row = sh.getLastRow() + 1;
    sh.getRange(row, 9).insertCheckboxes();
  }
  sh.getRange(row, 1, 1, 9).setValues([[id, etiqueta, titulo, subtitulo, cat, idsText, btnText, color, activa]]);
  return { msg: `Colección "${titulo}" guardada. Pulsa «Publicar contenido» o «Publicar TODO» para verla en la web.` };
}

function apiToggleCollection_(p) {
  const row = parseInt(p.row, 10);
  const sh = ensureColeccionesSheet_();
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Colección inválida.');
  const activa = p.activa === true;
  sh.getRange(row, 9).setValue(activa);
  const titulo = str(sh.getRange(row, 3).getValue()) || 'Colección';
  return { msg: activa ? `"${titulo}" activada. Publica para mostrarla en la web.` : `"${titulo}" desactivada (guardada para la próxima temporada).` };
}

function apiDeleteCollection_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(COLECCIONES_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Colección inválida.');
  sh.deleteRow(row);
  return { msg: 'Colección eliminada.' };
}

function apiSaveConfig_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let cfg = ss.getSheetByName(CONFIG_SHEET);
  if (!cfg) { actualizarHojasSinBorrar_(true); cfg = ss.getSheetByName(CONFIG_SHEET); }
  const rows = cfg.getDataRange().getValues();
  const setByMatch = (fn, val, fallbackLabel, fallbackHelp) => {
    for (let i = 1; i < rows.length; i++) {
      if (fn(normText(rows[i][0]))) { cfg.getRange(i + 1, 2).setValue(val); return; }
    }
    cfg.appendRow([fallbackLabel, val, fallbackHelp]);
  };
  if (p.costoHora !== undefined) setByMatch(k => k.includes('hora'), r2(num(p.costoHora)), 'Coste por hora de trabajo (€)', '');
  if (p.embalaje !== undefined) setByMatch(k => k.includes('embalaje'), r2(num(p.embalaje)), 'Embalaje por pieza (€)', '');
  if (p.bufferIRPF !== undefined) setByMatch(k => k.includes('irpf'), num(p.bufferIRPF), 'Buffer para IRPF (0.20 = 20%)', '');
  if (p.ivaRate !== undefined) setByMatch(k => k.includes('iva'), num(p.ivaRate), 'IVA (0.21 = 21%)', '');
  if (p.redondeo !== undefined) setByMatch(k => k.includes('redondeo'), str(p.redondeo) || 'Exacto', 'Modo de redondeo de precios', '');
  if (p.stockAlerta !== undefined) setByMatch(k => k.includes('alerta'), Math.max(0, Math.round(num(p.stockAlerta))), 'Alerta stock bajo filamento (g)', '');
  if (p.serieFactura !== undefined) setByMatch(k => k.includes('serie factura'), str(p.serieFactura), 'Serie factura', '');
  if (p.sigFactura !== undefined) setByMatch(k => k.includes('siguiente') && k.includes('factura'), Math.max(1, parseInt(p.sigFactura, 10) || 1), 'Siguiente nº factura', '');
  if (p.descontarStockAuto !== undefined) setByMatch(k => k.includes('descontar stock'), p.descontarStockAuto === true, 'Descontar stock al fabricar', '');
  return { msg: 'Configuración guardada. Pulsa «Recalcular precios» si cambiaste costes, IVA o redondeo.' };
}

function apiUploadImage_(p) {
  const rawName = str(p.filename).replace(/^.*[\\/]/, '');
  const cleanName = rawName
    .replace(/\s+/g, '-')
    .replace(/\.{2,}/g, '.')
    .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ._-]/g, '');
  if (!/^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ][a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ._-]{0,90}\.(jpg|jpeg|png|webp|gif)$/i.test(cleanName)) {
    throw new Error('Nombre de imagen inválido. Usa .jpg, .png, .webp o .gif.');
  }
  const b64 = String(p.base64 || '').replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').replace(/\s+/g, '');
  if (!b64 || b64.length > 4200000) throw new Error('Imagen vacía o demasiado grande (máx. ~3 MB).');
  const fullPath = 'miwebdeimpresion10/img/' + encodeURIComponent(cleanName);
  pushBinaryToGitHub_(fullPath, b64, 'Upload img/' + cleanName + ' · ' + fmtDateEs(new Date(), true));
  return { path: 'img/' + cleanName, name: cleanName, msg: `Foto subida a GitHub: img/${cleanName}` };
}

function apiListImages_() {
  const cfg = getGitHubConfig();
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/miwebdeimpresion10/img?ref=${encodeURIComponent(cfg.branch)}`;
  const resp = UrlFetchApp.fetch(url, {
    headers: { 'Authorization': 'token ' + cfg.token, 'Accept': 'application/vnd.github.v3+json' },
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) throw new Error('No se pudo listar la carpeta img/ en GitHub (' + resp.getResponseCode() + ').');
  const arr = JSON.parse(resp.getContentText());
  const files = (Array.isArray(arr) ? arr : [])
    .filter(x => x && x.type === 'file' && /\.(jpg|jpeg|png|webp|gif)$/i.test(x.name))
    .map(x => ({
      name: x.name,
      path: 'img/' + x.name,
      size: x.size || 0,
      url: x.download_url || `https://raw.githubusercontent.com/${cfg.owner}/${cfg.repo}/${cfg.branch}/miwebdeimpresion10/img/${encodeURIComponent(x.name)}`
    }));
  return { files, total: files.length };
}

function apiSaveTemplate_(p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(PLANTILLAS_SHEET);
  if (!sh) { actualizarHojasSinBorrar_(true); sh = ss.getSheetByName(PLANTILLAS_SHEET); }
  const nombre = str(p.nombre);
  const asunto = str(p.asunto);
  const cuerpo = str(p.cuerpo);
  if (!nombre || !asunto || !cuerpo) throw new Error('Rellena nombre, asunto y cuerpo.');
  const id = str(p.id) || slugify(nombre);
  let row = parseInt(p.row, 10);
  if (!row || row < 2) row = sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, 6).setValues([[id, str(p.cat) || 'General', nombre, asunto, cuerpo, str(p.estadoSug)]]);
  sh.getRange(row, 5).setWrap(true);
  return { msg: `Plantilla "${nombre}" guardada.` };
}
function apiDeleteTemplate_(p) {
  const row = parseInt(p.row, 10);
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(PLANTILLAS_SHEET);
  if (!sh || !row || row < 2 || row > sh.getLastRow()) throw new Error('Plantilla inválida.');
  sh.deleteRow(row);
  return { msg: 'Plantilla eliminada.' };
}

function apiSendTemplateEmail_(p) {
  const to = str(p.to);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error('Email de destino no válido.');
  const subject = str(p.subject);
  const bodyText = str(p.body);
  if (!subject || !bodyText) throw new Error('Asunto y mensaje son obligatorios.');

  const emp = getEmpresa();
  const codigo = str(p.codigo);
  const precioNum = num(p.precio);
  const plazo = str(p.plazo);
  const payUrl = safeHttpUrl(p.enlacePago);
  const trackUrl = codigo ? trackingUrl_(emp, codigo, to) : '';
  const bodyHtml = escHtml(bodyText).replace(/\r?\n/g, '<br>');

  const infoBox = (precioNum > 0 || plazo)
    ? `<table style="width:100%;border-collapse:collapse;background:${THEME.soft};border:1px solid ${THEME.border};border-radius:10px;margin:18px 0">
        <tr>
          ${precioNum > 0 ? `<td style="padding:14px 16px;text-align:center"><div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:${THEME.muted};font-weight:700">Precio cerrado</div><div style="font-size:22px;font-weight:800;color:${THEME.primaryHi};margin-top:2px">${formatEur(precioNum)}</div><div style="font-size:10px;color:${THEME.muted}">IVA incluido</div></td>` : ''}
          ${plazo ? `<td style="padding:14px 16px;text-align:center${precioNum > 0 ? ';border-left:1px solid ' + THEME.border : ''}"><div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;color:${THEME.muted};font-weight:700">Plazo estimado</div><div style="font-size:16px;font-weight:700;color:${THEME.dark};margin-top:4px">${escHtml(plazo)}</div></td>` : ''}
        </tr>
      </table>` : '';

  const btnPay = payUrl
    ? `<div style="text-align:center;margin:22px 0 8px"><a href="${escHtml(payUrl)}" style="display:inline-block;background:${THEME.primary};color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-size:14.5px;font-weight:700">Completar pago seguro →</a></div>` : '';
  const btnTrack = trackUrl
    ? `<div style="text-align:center;margin:10px 0 0"><a href="${escHtml(trackUrl)}" style="font-size:12.5px;color:${THEME.primaryHi};text-decoration:none;font-weight:600">Ver seguimiento del pedido ${escHtml(codigo)} ↗</a></div>` : '';

  const htmlBody = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:600px;margin:auto;background:${THEME.bg};padding:20px">
    <div style="background:#fff;border-radius:14px;overflow:hidden;border:1px solid #DAE3DE">
      <div style="background:linear-gradient(135deg,${THEME.dark},${THEME.dark2});color:#fff;padding:24px;text-align:center">
        <div style="font-size:10.5px;letter-spacing:2px;color:${THEME.lime};font-weight:700;text-transform:uppercase">${escHtml(str(p.badge) || 'MENSAJE DEL TALLER')}</div>
        <div style="font-family:Georgia,serif;font-size:25px;font-weight:700;margin-top:5px">${escHtml(emp.nombre)}</div>
      </div>
      <div style="padding:26px 24px;font-size:14.5px;line-height:1.62;color:${THEME.ink}">
        ${codigo ? `<div style="font-size:11px;color:${THEME.primaryHi};font-weight:700;letter-spacing:1px;text-transform:uppercase;margin-bottom:10px">Referencia: ${escHtml(codigo)}</div>` : ''}
        <p style="margin:0">${bodyHtml}</p>
        ${infoBox}${btnPay}${btnTrack}
      </div>
      <div style="background:#F8FAF9;padding:16px;text-align:center;font-size:12px;color:${THEME.muted};border-top:1px solid #E7EFEA">
        <b>${escHtml(emp.nombre)}</b> · ${escHtml(emp.email)} · <a href="https://${escHtml(emp.web)}" style="color:${THEME.primaryHi};text-decoration:none">${escHtml(emp.web)}</a>
      </div>
    </div>
  </div>`;

  MailApp.sendEmail({ to, subject, htmlBody, name: emp.nombre, replyTo: emp.email || ADMIN_EMAIL });

  const row = parseInt(p.orderRow, 10);
  const extras = [];
  if (row && row >= 2) {
    const sh = getSheet();
    ensurePedidosExtraCols_(sh);
    if (p.actualizarPrecio === true && precioNum > 0) {
      sh.getRange(row, COL_PEDIDO.TOTAL).setValue(r2(precioNum)).setNumberFormat('#,##0.00" €"');
      extras.push('precio → ' + formatEur(precioNum));
    }
    const newEst = str(p.nuevoEstado);
    if (newEst && ESTADOS.indexOf(newEst) !== -1) {
      sh.getRange(row, COL_PEDIDO.ESTADO).setValue(newEst);
      extras.push('estado → ' + newEst);
    }
  }
  registrarNotificacion(codigo || '—', to, str(p.nuevoEstado) || 'plantilla', str(p.tplId) || 'manual', 'OK', subject.slice(0, 80));
  return { msg: `Correo enviado a ${to}` + (extras.length ? ' · ' + extras.join(', ') : '') };
}

// ============================================================================
// MINI-APP ADMIN WEB RESPONSIVE (MÓVIL + PC · ?page=admin)
// ============================================================================
function getAdminAppHtml_(brandName) {
  let execUrl = '';
  try { execUrl = ScriptApp.getService().getUrl() || ''; } catch (e) {}
  let isConfigured = false;
  try { isConfigured = isAdminPasswordSet_(); } catch (e) {}
  const rawBrand = String(brandName || EMPRESA_DEFAULT.nombre);
  const safeBrand = escHtml(rawBrand);
  const safeJson = v => JSON.stringify(v).replace(/</g, '\\u003c');
  const execUrlJson = safeJson(execUrl);
  const initAuthJson = safeJson({ configured: !!isConfigured, brand: rawBrand });
  const initSub = isConfigured
    ? 'Inicia sesión para gestionar pedidos, catálogo, stock y finanzas.'
    : 'Primera vez: crea tu contraseña de administrador.';
  const initLbl = isConfigured ? 'Contraseña' : 'Nueva contraseña';
  const initConfirmCls = isConfigured ? 'hide' : '';
  const initBtn = isConfigured ? 'Entrar' : 'Guardar clave y entrar';
  const tpl = [
'<!DOCTYPE html>',
'<html lang="es"><head><meta charset="utf-8">',
'<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">',
'<meta name="theme-color" content="#0C1F19">',
'<meta name="apple-mobile-web-app-capable" content="yes">',
'<title>Gestión · __BRAND__</title>',
'<style>',
':root{--dark:#0C1F19;--dark2:#14382C;--pri:#059669;--pri-hi:#047857;--soft:#E6F7F0;--bdr:#D8E2DC;--lime:#BEF264;--bg:#F3F6F4;--ink:#101916;--mut:#52635B;--warn:#B45309;--wbg:#FEF3C7;--err:#B91C1C;--ebg:#FEE2E2;--r:12px}',
'*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}',
'body{font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--ink);min-height:100vh}',
'button,input,select,textarea{font:inherit;color:inherit}',
'button{cursor:pointer;border:1px solid var(--bdr);background:#fff;border-radius:9px;padding:9px 13px;font-weight:600;transition:.13s}',
'button:hover{border-color:var(--pri);background:var(--soft)}',
'button:disabled{opacity:.5;cursor:wait}',
'button.pri{background:var(--pri);color:#fff;border-color:var(--pri)}',
'button.pri:hover{background:var(--pri-hi)}',
'button.dark{background:var(--dark);color:#fff;border-color:var(--dark)}',
'button.lime{background:var(--lime);color:var(--dark);border-color:var(--lime);font-weight:800}',
'button.danger{background:#fff;color:var(--err);border-color:#FECACA}',
'button.danger:hover{background:var(--ebg)}',
'button.sm{padding:6px 10px;font-size:12px;border-radius:7px}',
'input,select,textarea{width:100%;padding:9px 11px;border:1px solid var(--bdr);border-radius:9px;background:#fff;outline:none}',
'input:focus,select:focus,textarea:focus{border-color:var(--pri);box-shadow:0 0 0 3px rgba(5,150,105,.12)}',
'input[type=checkbox]{width:18px;height:18px;accent-color:var(--pri);cursor:pointer;flex:0 0 auto}',
'label.lbl{display:block;font-size:11.5px;font-weight:700;color:var(--mut);margin:10px 0 4px;text-transform:uppercase;letter-spacing:.4px}',
'.chk{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;cursor:pointer;user-select:none}',
'.muted{color:var(--mut);font-size:12.5px}',
'.hide{display:none!important}',

'/* LOGIN */',
'#authWrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(circle at 20% 0%,#184435,var(--dark) 65%)}',
'.authCard{width:100%;max-width:380px;background:#fff;border-radius:18px;padding:28px 24px;box-shadow:0 20px 50px rgba(0,0,0,.3)}',
'.authTag{display:inline-block;background:var(--soft);color:var(--pri-hi);font-size:10.5px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;padding:4px 9px;border-radius:6px}',
'.authCard h1{font:700 24px Georgia,serif;margin:10px 0 4px;color:var(--dark)}',
'.authErr{margin-top:10px;padding:9px 11px;border-radius:8px;background:var(--ebg);color:var(--err);font-size:12.5px;display:none}',

'/* APP SHELL */',
'#appWrap{display:flex;min-height:100vh}',
'.side{width:230px;background:var(--dark);color:#fff;padding:18px 12px;display:flex;flex-direction:column;gap:4px;position:sticky;top:0;height:100vh;flex:0 0 auto}',
'.brand{padding:6px 10px 16px;border-bottom:1px solid rgba(255,255,255,.1);margin-bottom:8px}',
'.brand small{color:var(--lime);font-size:10px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase}',
'.brand h2{font:700 19px Georgia,serif;margin-top:2px}',
'.navBtn{width:100%;text-align:left;background:transparent;border:none;color:#CFE2D9;padding:10px 12px;border-radius:9px;font-size:13.5px;font-weight:600;display:flex;align-items:center;gap:9px}',
'.navBtn:hover{background:rgba(255,255,255,.08);color:#fff}',
'.navBtn.act{background:var(--pri);color:#fff}',
'.sideFoot{margin-top:auto;padding-top:10px;border-top:1px solid rgba(255,255,255,.1);display:flex;flex-direction:column;gap:6px}',
'.main{flex:1;min-width:0;padding:18px 20px 88px;max-width:1180px;margin:0 auto;width:100%}',
'.topBar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:16px;flex-wrap:wrap}',
'.topBar h1{font:700 22px Georgia,serif;color:var(--dark)}',
'.topActs{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',

'/* MOBILE NAV */',
'.mobNav{display:none;position:fixed;left:0;right:0;bottom:0;background:var(--dark);border-top:1px solid rgba(255,255,255,.12);padding:6px 4px calc(6px + env(safe-area-inset-bottom));z-index:40;justify-content:space-around}',
'.mobNav button{background:transparent;border:none;color:#A8C5B8;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;padding:4px 5px;border-radius:7px;font-weight:600;min-width:44px}',
'.mobNav button span{font-size:17px;line-height:1}',
'.mobNav button.act{color:var(--lime)}',
'@media(max-width:860px){.side{display:none}.mobNav{display:flex}.main{padding:14px 12px 86px}.topBar h1{font-size:20px}}',

'/* CARDS, KPIS, LISTS */',
'.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin-bottom:16px}',
'.kpi{background:#fff;border:1px solid var(--bdr);border-radius:var(--r);padding:13px 14px}',
'.kpi small{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--mut);display:block}',
'.kpi b{font-size:22px;font-weight:800;color:var(--pri-hi);display:block;margin-top:3px}',
'.kpi.warn b{color:var(--warn)}.kpi.err b{color:var(--err)}',
'.card{background:#fff;border:1px solid var(--bdr);border-radius:var(--r);padding:14px;margin-bottom:10px}',
'.cardHd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap}',
'.cardHd h3{font-size:15px;font-weight:800;color:var(--dark)}',
'.row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
'.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
'.grid3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}',
'@media(max-width:600px){.grid2,.grid3{grid-template-columns:1fr}}',
'.pill{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:99px;font-size:11px;font-weight:700;background:#EEF2F0;color:var(--ink)}',
'.pill.ok{background:#D1FAE5;color:#065F46}.pill.warn{background:var(--wbg);color:var(--warn)}.pill.err{background:var(--ebg);color:var(--err)}.pill.info{background:#DBEAFE;color:#1E40AF}.pill.fab{background:#FED7AA;color:#9A3412}',
'.chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:10px}',
'.chips button{white-space:nowrap;border-radius:99px;padding:6px 12px;font-size:12px}',
'.chips button.act{background:var(--dark);color:#fff;border-color:var(--dark)}',
'.bar{height:8px;background:#E5ECE8;border-radius:99px;overflow:hidden;margin:6px 0}',
'.bar>i{display:block;height:100%;background:var(--pri);border-radius:99px}',
'.bar.warn>i{background:#D97706}.bar.err>i{background:#DC2626}',
'.tblWrap{overflow-x:auto}',
'table{width:100%;border-collapse:collapse;font-size:13px}',
'th,td{padding:9px 8px;border-bottom:1px solid #E7EEEA;text-align:left}',
'th{font-size:11px;text-transform:uppercase;color:var(--mut);background:#F7FAF8}',
'.r{text-align:right}.c{text-align:center}',
'.filRow{background:#F7FAF8;border:1px solid var(--bdr);border-radius:9px;padding:9px;margin-bottom:7px}',
'.pkItemRow{display:grid;grid-template-columns:1fr 68px 78px 36px;gap:6px;align-items:center;margin-bottom:6px}',
'@media(max-width:520px){.pkItemRow{grid-template-columns:1fr 56px 66px 34px}}',

'/* MODAL & TOAST */',
'.modalBg{position:fixed;inset:0;background:rgba(12,31,25,.55);z-index:60;display:flex;align-items:center;justify-content:center;padding:12px}',
'.modal{background:#fff;border-radius:16px;width:100%;max-width:620px;max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35)}',
'.modalHd{padding:14px 18px;background:var(--dark);color:#fff;display:flex;align-items:center;justify-content:space-between;gap:10px}',
'.modalHd h3{font:700 17px Georgia,serif}',
'.modalHd button{background:rgba(255,255,255,.14);color:#fff;border:none;padding:5px 10px}',
'.modalBd{padding:16px 18px;overflow-y:auto;flex:1}',
'.modalFt{padding:12px 18px;background:#F7FAF8;border-top:1px solid var(--bdr);display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}',
'#toast{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:90;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.22);display:none;max-width:92vw}',
'#toast.ok{display:block;background:#065F46;color:#fff}',
'#toast.err{display:block;background:#991B1B;color:#fff}',
'#toast.wait{display:block;background:#0C1F19;color:#BEF264}',
'.sideSec{font-size:9.5px;font-weight:800;letter-spacing:1.1px;text-transform:uppercase;color:#6E9B87;padding:10px 12px 3px}',
'.navBtn.compact{padding:8px 11px;font-size:13px}',
'.subTabs{display:flex;gap:6px;margin-bottom:14px;border-bottom:1px solid var(--bdr);padding-bottom:8px;flex-wrap:wrap}',
'.subTabs button{border-radius:99px;padding:7px 14px;font-size:12.5px}',
'.subTabs button.act{background:var(--pri);color:#fff;border-color:var(--pri)}',
'.typeGrid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
'@media(max-width:520px){.typeGrid{grid-template-columns:1fr}}',
'.typePick{text-align:left;padding:14px;border-radius:12px;border:1.5px solid var(--bdr);background:#FAFDFB;display:flex;flex-direction:column;gap:4px}',
'.typePick:hover{border-color:var(--pri);background:var(--soft)}',
'.typePick b{font-size:14.5px;color:var(--dark)}',
'.typePick small{font-size:12px;color:var(--mut);font-weight:400}',
'.upRow{display:flex;gap:6px;align-items:center}',
'.upRow input[type=text],.upRow input:not([type]){flex:1}',
'.upBtn{white-space:nowrap;font-size:12px;padding:8px 10px;border:1px solid var(--bdr);border-radius:9px;background:#F7FAF8;cursor:pointer;font-weight:700;display:inline-flex;align-items:center;gap:4px}',
'.upBtn:hover{border-color:var(--pri);background:var(--soft)}',
'.side{overflow-y:auto}',
'.modal.wide{max-width:860px}',
'.imgGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:10px}',
'.imgSlot{background:#FAFDFB;border:1px solid var(--bdr);border-radius:10px;padding:9px;display:flex;flex-direction:column;gap:6px}',
'.imgThumb{aspect-ratio:4/3;background:#EDF2EF;border-radius:7px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:26px;color:#7A8E84;position:relative}',
'.imgThumb img{width:100%;height:100%;object-fit:contain;display:block}',
'.imgSlot b{font-size:12.5px;color:var(--dark);line-height:1.2}',
'.imgSlot code{font-size:10.5px;color:var(--mut);word-break:break-all}',
'.kpi em{display:block;font-style:normal;font-size:10.5px;color:var(--mut);margin-top:2px}',
'.chartRow{display:grid;grid-template-columns:68px 1fr 78px;gap:8px;align-items:center;padding:5px 0;font-size:12px}',
'.chartBars{display:flex;flex-direction:column;gap:3px}',
'.chartBar{height:8px;border-radius:99px;min-width:2px}',
'.infoNote{background:#F0FDF4;border:1px solid #BBF7D0;color:#166534;border-radius:10px;padding:10px 12px;font-size:12px;margin-bottom:12px;line-height:1.45}',
'.hint{display:block;font-size:11px;color:var(--mut);margin-top:3px;line-height:1.35;font-weight:400}',
'.qBar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#FAFDFB;border:1px solid var(--bdr);border-radius:10px;padding:8px 12px;margin-bottom:10px;font-size:12px}',
'.qBar .qTag{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:99px;background:#EEF2F0;font-weight:600;font-size:11px}',
'.qBar .qTag.low{background:var(--ebg);color:var(--err)}',
'.ordDesk{display:none}.ordMob{display:block}',
'@media(min-width:900px){',
'  body{font-size:13px;line-height:1.4}',
'  .side{width:206px;padding:14px 9px;gap:2px}',
'  .brand{padding:4px 8px 12px;margin-bottom:6px}.brand h2{font-size:17px}',
'  .navBtn{padding:7px 10px;font-size:12.5px;border-radius:7px;gap:8px}',
'  .navBtn.compact{padding:6px 10px;font-size:12px}',
'  .sideSec{padding:8px 10px 2px;font-size:9px}',
'  .main{padding:14px 24px 56px;max-width:1380px}',
'  .topBar{margin-bottom:12px}.topBar h1{font-size:20px}',
'  .kpis{gap:8px;margin-bottom:12px;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))}',
'  .kpi{padding:10px 12px;border-radius:10px}.kpi small{font-size:10px}.kpi b{font-size:19px}',
'  .card{padding:12px 14px;border-radius:10px;margin-bottom:8px}',
'  .cardHd{margin-bottom:8px}.cardHd h3{font-size:13.5px}',
'  table{font-size:12px}th,td{padding:7px 8px}th{font-size:10px;letter-spacing:.35px}',
'  tbody tr.clickRow{cursor:pointer}tbody tr.clickRow:hover{background:#F4F9F6}',
'  button{padding:7px 11px;border-radius:7px;font-size:12.5px}button.sm{padding:4px 9px;font-size:11.5px}',
'  input,select,textarea{padding:7px 10px;border-radius:7px;font-size:12.5px}',
'  .chips{margin-bottom:8px;padding-bottom:2px}.chips button{padding:4px 10px;font-size:11.5px}',
'  .modal{max-width:660px;border-radius:12px}.modalHd{padding:11px 16px}.modalBd{padding:14px 16px}.modalFt{padding:10px 16px}',
'  .ordDesk{display:block}.ordMob{display:none}',
'}',
'@media(max-width:860px){.kpis{grid-template-columns:1fr 1fr;gap:8px}.kpi{padding:10px 11px}.kpi b{font-size:18px}.card{padding:12px}.topActs{width:100%;justify-content:flex-start}}',
'.manItemRow{display:grid;grid-template-columns:1fr 64px 54px 86px 32px;gap:6px;align-items:center;margin-bottom:6px}',
'@media(max-width:560px){.manItemRow{grid-template-columns:1fr 56px 48px 32px}.manItemRow input.mCol{display:none}}',
'</style></head><body>',
'<div id="toast"></div>',

'<!-- PANTALLA DE ACCESO -->',
'<div id="authWrap">',
'  <div class="authCard">',
'    <span class="authTag">Panel de gestión v24.3</span>',
'    <h1 id="authBrand">__BRAND__</h1>',
'    <p class="muted" id="authSub">__AUTH_SUB__</p>',
'    <form id="authForm" onsubmit="submitAuth(event)">',
'      <label class="lbl" id="authLbl">__AUTH_LBL__</label>',
'      <input id="authPass" type="password" autocomplete="current-password" placeholder="Mínimo 6 caracteres" required>',
'      <div id="authConfirmWrap" class="__AUTH_CONFIRM_CLS__">',
'        <label class="lbl">Repite la contraseña</label>',
'        <input id="authPass2" type="password" autocomplete="new-password" placeholder="Confirmar contraseña">',
'      </div>',
'      <button type="submit" class="pri" id="authBtn" style="width:100%;margin-top:14px;padding:11px">__AUTH_BTN__</button>',
'    </form>',
'    <div class="authErr" id="authErr"></div>',
'  </div>',
'</div>',

'<!-- APP PRINCIPAL -->',
'<div id="appWrap" class="hide">',
'  <aside class="side">',
'    <div class="brand"><small>ERP Taller 3D · v24</small><h2 id="sideBrand">__BRAND__</h2></div>',
'    <div class="sideSec">Control</div>',
'    <button class="navBtn compact act" data-v="dash" onclick="go(\'dash\')">📊 Inicio</button>',
'    <div class="sideSec">Ventas y clientes</div>',
'    <button class="navBtn compact" data-v="orders" onclick="go(\'orders\')">📦 Pedidos</button>',
'    <button class="navBtn compact" data-v="emails" onclick="go(\'emails\')">📧 Correos y plantillas</button>',
'    <button class="navBtn compact" data-v="clients" onclick="go(\'clients\')">👥 Clientes</button>',
'    <div class="sideSec">Catálogo</div>',
'    <button class="navBtn compact" data-v="products" onclick="go(\'products\')">🛍️ Productos</button>',
'    <button class="navBtn compact" data-v="packs" onclick="go(\'packs\')">🎁 Packs</button>',
'    <div class="sideSec">Taller 3D</div>',
'    <button class="navBtn compact" data-v="taller" onclick="go(\'taller\')">🏭 Taller y presupuestos</button>',
'    <button class="navBtn compact" data-v="stock" onclick="go(\'stock\')">🧵 Stock filamento</button>',
'    <div class="sideSec">Finanzas</div>',
'    <button class="navBtn compact" data-v="finance" onclick="go(\'finance\')">💰 Finanzas y gastos</button>',
'    <div class="sideSec">Web y sistema</div>',
'    <button class="navBtn compact" data-v="web" onclick="go(\'web\')">🏠 Web y contenido</button>',
'    <button class="navBtn compact" data-v="settings" onclick="go(\'settings\')">⚙️ Ajustes</button>',
'    <div class="sideFoot">',
'      <button class="lime sm" onclick="doAction(\'syncTodo\',{},\'Publicando toda la web…\')">🚀 Publicar TODO</button>',
'      <button class="navBtn compact" style="font-size:12px" onclick="reloadData()">🔄 Actualizar datos</button>',
'      <button class="navBtn compact" style="font-size:12px" onclick="doLogout()">🚪 Cerrar sesión</button>',
'    </div>',
'  </aside>',
'  <main class="main" id="view"></main>',
'</div>',

'<nav class="mobNav hide" id="mobNav">',
'  <button class="act" data-v="dash" onclick="go(\'dash\')"><span>📊</span>Inicio</button>',
'  <button data-v="orders" onclick="go(\'orders\')"><span>📦</span>Pedidos</button>',
'  <button data-v="emails" onclick="go(\'emails\')"><span>📧</span>Correos</button>',
'  <button data-v="taller" onclick="go(\'taller\')"><span>🏭</span>Taller</button>',
'  <button data-v="more" onclick="openMobMore()"><span>⋯</span>Más</button>',
'</nav>',

'<div id="modalRoot"></div>',

'<script>',
'window.__ADMIN_BOOTED__=false;',
'window.__BOOT_ERR__="";',
'window.__showBootErr=function(msg){',
'  var aw=document.getElementById("authWrap"),ae=document.getElementById("authErr");',
'  if(aw&&!aw.classList.contains("hide")&&ae){ae.textContent=msg;ae.style.display="block";}',
'};',
'window.addEventListener("error",function(ev){',
'  var m="Error JS: "+(ev&&ev.message?ev.message:"desconocido")+(ev&&ev.lineno?" (lín. "+ev.lineno+(ev.colno?":"+ev.colno:"")+")":"");',
'  if(!window.__BOOT_ERR__) window.__BOOT_ERR__=m;',
'  window.__showBootErr(window.__BOOT_ERR__);',
'});',
'window.addEventListener("unhandledrejection",function(ev){',
'  var r=ev&&ev.reason;var m=String(r&&r.message?r.message:(r||"Error inesperado"));',
'  if(!window.__BOOT_ERR__) window.__BOOT_ERR__=m;',
'  window.__showBootErr(m);',
'});',
'setTimeout(function(){',
'  if(!window.__ADMIN_BOOTED__&&!window.__BOOT_ERR__) window.__showBootErr("El script principal no terminó de cargar. Revisa que hayas copiado el archivo completo y publicado una Nueva versión.");',
'},1800);',
'</script>',
'<script>',
'const EXEC_URL = __EXEC_URL__;',
'const INIT_AUTH = __INIT_AUTH__;',
'let TOKEN = "";',
'let IS_SETUP = !(INIT_AUTH && INIT_AUTH.configured);',
'let DB = null;',
'let CUR_VIEW = "dash";',
'let ORD_FILTER = "activos";',
'let ORD_Q = "";',
'let CLI_Q = "";',
'let PROD_Q = "";',
'let PROD_CAT = "";',
'let MAIL_TAB = "compose";',
'let MAIL_ORDER_IDX = -1;',
'let MAIL_TPL_IDX = 0;',
'let WEB_TAB = "content";',
'let CONTENT_FILTER = "todos";',
'let FIN_TAB = "resumen";',
'let TALLER_TAB = "cola";',
'let STOCK_TAB = "bobinas";',
'let IMG_CACHE = null;',
'let IMG_LOADING = false;',
'let IMG_Q = "";',
'let USE_FETCH = false;',

'function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\'/g,"&#39;");}',
'function eur(n){const v=Number(n)||0;return v.toFixed(2).replace(".",",")+" €";}',
'function fmtMin(m){m=Number(m)||0;if(!m)return "—";const h=Math.floor(m/60),r=Math.round(m%60);return h?h+" h"+(r?" "+r+" min":""):r+" min";}',
'function safeUrl(u){const s=String(u||"").trim();return /^https?:\\/\\/[^\\s<>"]+$/i.test(s)?s:"";}',
'function estCls(e){if(e==="Pago recibido"||e==="Entregado")return "ok";if(e==="Reserva recibida")return "warn";if(e==="En fabricación")return "fab";if(e==="Cancelado")return "err";return "info";}',
'function slugClient(s){return String(s||"").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");}',
'function parseDateEsToIso(s){const m=String(s||"").match(/^(\\d{2})\\/(\\d{2})\\/(\\d{4})/);return m?(m[3]+"-"+m[2]+"-"+m[1]):new Date().toISOString().slice(0,10);}',
'function downloadCsv(filename,headers,rows){',
'  const cell=v=>"\\""+String(v==null?"":v).replace(/"/g,"\\"\\"")+"\\"";',
'  const csv="\\uFEFF"+[headers.map(cell).join(";")].concat(rows.map(r=>r.map(cell).join(";"))).join("\\r\\n");',
'  const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});',
'  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);',
'}',
'function downloadHtmlFile(filename,htmlStr){',
'  const blob=new Blob([htmlStr],{type:"text/html;charset=utf-8;"});',
'  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);',
'}',
'function sanitizeExactId(s){',
'  return String(s||"").trim().replace(/\\s+/g,"-").replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑüÜ_-]/g,"").replace(/-+/g,"-").replace(/^-|-$/g,"");',
'}',
'function fileToOptimizedJpg(file,maxSide,quality){',
'  return new Promise((resolve,reject)=>{',
'    const fr=new FileReader();',
'    fr.onerror=()=>reject(new Error("No se pudo leer la imagen."));',
'    fr.onload=()=>{',
'      const img=new Image();',
'      img.onerror=()=>resolve(fr.result);',
'      img.onload=()=>{',
'        try{',
'          const m=maxSide||1600;',
'          let w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;',
'          if(w>m||h>m){if(w>=h){h=Math.round(h*(m/w));w=m;}else{w=Math.round(w*(m/h));h=m;}}',
'          const cv=document.createElement("canvas");cv.width=w;cv.height=h;',
'          const cx=cv.getContext("2d");cx.fillStyle="#FFFFFF";cx.fillRect(0,0,w,h);cx.drawImage(img,0,0,w,h);',
'          resolve(cv.toDataURL("image/jpeg",quality||0.88));',
'        }catch(_){resolve(fr.result);}',
'      };',
'      img.src=fr.result;',
'    };',
'    fr.readAsDataURL(file);',
'  });',
'}',
'function uploadImgExact(fileEl,exactFilename,targetInputId,previewElId,onDone){',
'  const f=fileEl.files&&fileEl.files[0]; if(!f) return;',
'  if(f.size>15000000){toast("err","❌ Foto demasiado grande (máx. 15 MB antes de optimizar).",4500);fileEl.value="";return;}',
'  toast("wait","⏳ Optimizando y subiendo "+exactFilename+"…");',
'  fileToOptimizedJpg(f,1600,0.88).then(dataUrl=>{',
'    return api("uploadImage",{filename:exactFilename,base64:dataUrl}).then(r=>{',
'      if(targetInputId){const inp=document.getElementById(targetInputId);if(inp&&r.path){inp.value=r.path;inp.dispatchEvent(new Event("input"));}}',
'      if(previewElId){const box=document.getElementById(previewElId);if(box){box.innerHTML=`<img src="${dataUrl}" alt="">`;}}',
'      if(IMG_CACHE&&r.name){IMG_CACHE[r.name]={name:r.name,path:r.path,url:dataUrl,size:Math.round(dataUrl.length*0.75)};}',
'      toast("ok","✅ "+(r.msg||"Foto subida: "+exactFilename),4000);',
'      if(typeof onDone==="function") onDone(r,dataUrl);',
'    });',
'  }).catch(e=>toast("err","❌ "+e.message,5500)).finally(()=>{fileEl.value="";});',
'}',
'function uploadImgToInput(fileEl,targetId,suggestedBase,exactIdMode,suffix){',
'  const f=fileEl.files&&fileEl.files[0]; if(!f) return;',
'  const rawBase=exactIdMode?sanitizeExactId(suggestedBase):slugClient(suggestedBase||f.name.replace(/\\.[^.]+$/,""));',
'  if(exactIdMode&&!rawBase){toast("err","❌ Escribe primero el Nombre o ID del producto para autonombrar la foto.",4500);fileEl.value="";return;}',
'  const fname=(rawBase||("foto-"+Date.now()))+(suffix||"")+".jpg";',
'  uploadImgExact(fileEl,fname,targetId,"");',
'}',
'function openMobMore(){',
'  const items=[',
'    ["clients","👥 Clientes (CRM)"],["products","🛍️ Productos y categorías"],["packs","🎁 Packs"],',
'    ["stock","🧵 Stock de filamento"],["finance","💰 Finanzas, trimestres y gastos"],',
'    ["web","🏠 Web y Centro de Contenido"],["settings","⚙️ Ajustes del taller"]',
'  ];',
'  const body=`<div style="display:flex;flex-direction:column;gap:8px">${items.map(([k,l])=>`<button style="text-align:left;padding:12px" onclick="closeModal();go(\'${k}\')">${l}</button>`).join("")}',
'    <hr style="border:none;border-top:1px solid var(--bdr);margin:4px 0">',
'    <button class="lime" onclick="closeModal();doAction(\'syncTodo\',{},\'Publicando toda la web…\')">🚀 Publicar TODO a la web</button>',
'    <button class="sm" onclick="closeModal();reloadData()">🔄 Actualizar datos</button>',
'    <button class="danger sm" onclick="closeModal();doLogout()">🚪 Cerrar sesión</button>',
'  </div>`;',
'  openModal("Más secciones",body,"");',
'}',

'let toastTimer=null;',
'function toast(cls,msg,ms){',
'  const el=document.getElementById("toast");',
'  el.className=cls; el.textContent=msg;',
'  clearTimeout(toastTimer);',
'  if(cls!=="wait") toastTimer=setTimeout(()=>{el.className="";el.style.display="none";}, ms||3600);',
'  else el.style.display="block";',
'}',

'function rpcFetch(body){',
'  if(!EXEC_URL) return Promise.reject(new Error("Sin URL de aplicación web."));',
'  const hasAbort=typeof AbortController!=="undefined";',
'  const ctrl=hasAbort?new AbortController():null;',
'  const tm=setTimeout(()=>{if(ctrl)try{ctrl.abort();}catch(_){}},35000);',
'  return fetch(EXEC_URL,{method:"POST",redirect:"follow",signal:ctrl?ctrl.signal:undefined,headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({_adminRpc:true},body))})',
'    .then(r=>r.text()).then(txt=>{',
'      let j; try{j=JSON.parse(txt);}catch(_){throw new Error("Google devolvió una página HTML en vez de datos (suele pasar tras inactividad o con varias cuentas de Google abiertas). Pulsa «Reintentar» o abre la app en una pestaña de incógnito.");}',
'      if(!j.ok)throw new Error(j.error||"Error");',
'      return j.data;',
'    }).catch(err=>{',
'      if(err&&err.name==="AbortError") throw new Error("Google Apps Script tardó demasiado en responder (arranque en frío). Pulsa «Reintentar».");',
'      throw err;',
'    }).finally(()=>clearTimeout(tm));',
'}',
'function rpc(fnName,args,fetchBody){',
'  const hasGas=!!(window.google && google.script && google.script.run);',
'  if(USE_FETCH || !hasGas) return rpcFetch(fetchBody);',
'  return new Promise((resolve,reject)=>{',
'    let settled=false;',
'    const tryFetch=(reason,sticky)=>{',
'      if(settled) return; settled=true; clearTimeout(tm);',
'      if(EXEC_URL && fetchBody){',
'        if(sticky) USE_FETCH=true;',
'        rpcFetch(fetchBody).then(resolve,()=>reject(new Error(reason)));',
'      } else reject(new Error(reason));',
'    };',
'    const tm=setTimeout(()=>{',
'      if(settled) return; settled=true;',
'      reject(new Error("Google tardó más de 35 s en despertar el servidor. Pulsa «Reintentar» y cargará al instante."));',
'    },35000);',
'    try{',
'      const runner=google.script.run',
'        .withSuccessHandler(res=>{if(settled)return;settled=true;clearTimeout(tm);resolve(res);})',
'        .withFailureHandler(err=>{',
'          if(settled) return;',
'          const m=String(err&&err.message?err.message:err);',
'          if(/PERMISSION_DENIED|almacenamiento|403|401/i.test(m) && EXEC_URL && fetchBody){tryFetch(m,true);}',
'          else{settled=true;clearTimeout(tm);reject(new Error(m));}',
'        });',
'      if(typeof runner[fnName]!=="function"){tryFetch("Función no disponible: "+fnName,false);return;}',
'      runner[fnName](...(args||[]));',
'    }catch(ex){',
'      tryFetch(String(ex&&ex.message?ex.message:ex),false);',
'    }',
'  });',
'}',
'function api(action,payload){',
'  return rpc("adminCall",[TOKEN,action,payload||{}],{action,token:TOKEN,payload:payload||{}})',
'    .catch(err=>{',
'      if(String(err.message).includes("SESSION_EXPIRED")){TOKEN="";showAuth("Tu sesión caducó. Vuelve a entrar.");}',
'      throw err;',
'    });',
'}',

'function showAuth(msg){',
'  document.getElementById("appWrap").classList.add("hide");',
'  document.getElementById("mobNav").classList.add("hide");',
'  document.getElementById("authWrap").classList.remove("hide");',
'  const err=document.getElementById("authErr");',
'  if(msg){err.textContent=msg;err.style.display="block";}else{err.style.display="none";}',
'}',

'function applyAuthState(st){',
'  if(st&&st.brand){document.getElementById("authBrand").textContent=st.brand;document.getElementById("sideBrand").textContent=st.brand;}',
'  IS_SETUP=!(st&&st.configured);',
'  document.getElementById("authForm").classList.remove("hide");',
'  if(IS_SETUP){',
'    document.getElementById("authSub").textContent="Primera vez: crea tu contraseña de administrador.";',
'    document.getElementById("authLbl").textContent="Nueva contraseña";',
'    document.getElementById("authConfirmWrap").classList.remove("hide");',
'    document.getElementById("authBtn").textContent="Guardar clave y entrar";',
'  }else{',
'    document.getElementById("authSub").textContent="Inicia sesión para gestionar pedidos, catálogo, stock y finanzas.";',
'    document.getElementById("authLbl").textContent="Contraseña";',
'    document.getElementById("authConfirmWrap").classList.add("hide");',
'    document.getElementById("authBtn").textContent="Entrar";',
'  }',
'}',

'function initAuth(forceRemote){',
'  if(!forceRemote && INIT_AUTH && typeof INIT_AUTH.configured==="boolean"){',
'    applyAuthState(INIT_AUTH);',
'    return;',
'  }',
'  rpc("adminAuthStatus",[],{action:"authStatus"}).then(st=>{',
'    if(INIT_AUTH&&st&&typeof st.configured==="boolean"){INIT_AUTH.configured=st.configured;if(st.brand)INIT_AUTH.brand=st.brand;}',
'    applyAuthState(st);',
'  }).catch(e=>{',
'    document.getElementById("authSub").textContent="No se pudo conectar con el servidor.";',
'    showAuth(e.message);',
'  });',
'}',

'function submitAuth(ev){',
'  ev.preventDefault();',
'  const p1=document.getElementById("authPass").value.trim();',
'  const p2=document.getElementById("authPass2").value.trim();',
'  const err=document.getElementById("authErr"); err.style.display="none";',
'  if(IS_SETUP && p1!==p2){err.textContent="Las contraseñas no coinciden.";err.style.display="block";return;}',
'  const btn=document.getElementById("authBtn"); btn.disabled=true;',
'  const p=IS_SETUP?rpc("adminSetupPassword",[p1],{action:"setup",pass:p1}):rpc("adminLogin",[p1],{action:"login",pass:p1});',
'  p.then(res=>{',
'    TOKEN=res.token; IS_SETUP=false; if(INIT_AUTH) INIT_AUTH.configured=true;',
'    document.getElementById("authPass").value=""; document.getElementById("authPass2").value="";',
'    document.getElementById("authWrap").classList.add("hide");',
'    document.getElementById("appWrap").classList.remove("hide");',
'    document.getElementById("mobNav").classList.remove("hide");',
'    reloadData();',
'  }).catch(e=>{err.textContent=e.message;err.style.display="block";}).finally(()=>{btn.disabled=false;});',
'}',

'function doLogout(){',
'  const t=TOKEN; TOKEN=""; DB=null;',
'  rpc("adminLogout",[t],{action:"logout",token:t}).catch(()=>{});',
'  showAuth(""); initAuth();',
'}',

'function reloadData(){',
'  toast("wait","⏳ Cargando datos del taller…");',
'  return api("bootstrap").then(d=>{',
'    DB=d;',
'    document.getElementById("sideBrand").textContent=d.empresa.nombre;',
'    toast("ok","✅ Datos actualizados",1400);',
'    render();',
'  }).catch(e=>{',
'    toast("err","❌ "+e.message,6000);',
'    if(!DB && TOKEN){',
'      const el=document.getElementById("view");',
'      if(el) el.innerHTML=`<div class="card" style="max-width:520px;margin:40px auto;text-align:center;padding:28px 20px"><h3>⚠️ No se pudieron cargar los datos</h3><p class="muted" style="margin:10px 0 18px">${esc(e.message)}</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="pri" onclick="USE_FETCH=false;reloadData()">🔄 Reintentar ahora</button><button onclick="doLogout()">Volver a iniciar sesión</button></div></div>`;',
'    }',
'  });',
'}',

'function doAction(action,payload,waitMsg){',
'  toast("wait","⏳ "+(waitMsg||"Ejecutando…"));',
'  return api(action,payload).then(r=>{',
'    toast("ok","✅ "+(r&&r.msg?r.msg:"Hecho"),4200);',
'    return api("bootstrap").then(d=>{DB=d;render();return r;});',
'  }).catch(e=>toast("err","❌ "+e.message,5500));',
'}',

'function go(v){',
'  CUR_VIEW=v;',
'  document.querySelectorAll("[data-v]").forEach(b=>b.classList.toggle("act",b.dataset.v===v));',
'  render();',
'  window.scrollTo(0,0);',
'}',

'function closeModal(){document.getElementById("modalRoot").innerHTML="";}',
'function openModal(title,bodyHtml,footHtml,wide){',
'  document.getElementById("modalRoot").innerHTML=',
'    `<div class="modalBg" onclick="if(event.target===this)closeModal()"><div class="modal${wide?" wide":""}"><div class="modalHd"><h3>${esc(title)}</h3><button onclick="closeModal()">✕</button></div><div class="modalBd">${bodyHtml}</div>${footHtml?`<div class="modalFt">${footHtml}</div>`:""}</div></div>`;',
'}',

'function render(){',
'  if(!DB)return;',
'  const el=document.getElementById("view");',
'  if(CUR_VIEW==="dash") el.innerHTML=viewDash();',
'  else if(CUR_VIEW==="orders") el.innerHTML=viewOrders();',
'  else if(CUR_VIEW==="emails") { el.innerHTML=viewEmails(); if(MAIL_TAB==="compose") refreshMailDraft(); }',
'  else if(CUR_VIEW==="clients") el.innerHTML=viewClients();',
'  else if(CUR_VIEW==="products") el.innerHTML=viewProducts();',
'  else if(CUR_VIEW==="packs") el.innerHTML=viewPacks();',
'  else if(CUR_VIEW==="taller") { el.innerHTML=viewTaller(); if(TALLER_TAB==="calc") runQuickCalc(); }',
'  else if(CUR_VIEW==="stock") el.innerHTML=viewStock();',
'  else if(CUR_VIEW==="finance") el.innerHTML=viewFinance();',
'  else if(CUR_VIEW==="web") { el.innerHTML=viewWeb(); if(WEB_TAB==="imagenes"&&!IMG_CACHE&&!IMG_LOADING) loadWebImages(false); }',
'  else if(CUR_VIEW==="settings") el.innerHTML=viewSettings();',
'}',

'/* === 1. DASHBOARD === */',
'function jumpOrdersByStatus(idx){',
'  const est=DB.estados[idx];',
'  if(!est) return;',
'  ORD_FILTER=est; go("orders");',
'}',
'function viewDash(){',
'  const s=DB.stats, alerta=DB.config.stockAlerta;',
'  const an=DB.analytics||{byStatus:{},topProductos:[],ticketMedio:0,totalClientes:0};',
'  const activos=DB.pedidos.filter(o=>o.estado!=="Entregado"&&o.estado!=="Cancelado"&&o.tipo!=="Contacto");',
'  const cola=activos.slice(0,8);',
'  const totalColaMin=activos.reduce((a,o)=>a+(o.produccion&&o.produccion.totalMin?o.produccion.totalMin:0),0);',
'  const enFab=an.byStatus["En fabricación"]||0;',
'  const bajos=DB.stock.filter(x=>x.gramos<=alerta);',
'  const ultMeses=(DB.finanzas||[]).slice(-6).reverse();',
'  const maxTop=an.topProductos.length?Math.max(1,an.topProductos[0].unidades):1;',
'  return `<div class="topBar"><h1>Inicio · ${esc(DB.empresa.nombre)}</h1><div class="topActs">',
'    <button class="sm" onclick="reloadData()">🔄</button>',
'    <button class="pri sm" onclick="doAction(\'syncTodo\',{},\'Publicando web en GitHub…\')">🚀 Publicar TODO</button>',
'  </div></div>',
'  <div class="kpis">',
'    <div class="kpi"><small>Pedidos activos</small><b>${s.pendientes}</b><em>${enFab} en fabricación</em></div>',
'    <div class="kpi"><small>Ingresos mes</small><b>${eur(s.totalMes)}</b><em>Base ${eur(s.baseMes||0)} · IVA ${eur(s.ivaMes||0)}</em></div>',
'    <div class="kpi warn"><small>Coste fab. mes</small><b>${eur(s.costeDirectoMes||0)}</b><em>Filamento ${eur(s.costeMatMes||0)} + Emb.</em></div>',
'    <div class="kpi ${s.netoMes<0?"err":""}"><small>Beneficio real mes</small><b>${eur(s.netoMes)}</b><em>Sin IVA ni coste · IRPF ~${eur(s.irpfMes||0)}</em></div>',
'    <div class="kpi warn"><small>Compras / Gastos</small><b>${eur(s.gastosMes)}</b><em>Caja: ${eur(s.flujoCajaMes||0)}</em></div>',
'    <div class="kpi"><small>Ticket medio</small><b>${eur(an.ticketMedio||0)}</b><em>${an.totalClientes||0} clientes</em></div>',
'    <div class="kpi"><small>Stock en taller</small><b>${eur(DB.reports?DB.reports.valorStockEur:0)}</b><em>${((DB.reports?DB.reports.totalStockG:0)/1000).toFixed(2)} kg</em></div>',
'    <div class="kpi ${s.stockBajo>0?"warn":""}"><small>Filamentos bajos</small><b>${s.stockBajo}</b><em>&le; ${alerta} g</em></div>',
'  </div>',
'  <div class="card"><div class="cardHd"><h3>📊 Pedidos por estado</h3><span class="muted">Toca un estado para filtrar</span></div>',
'    <div style="display:flex;gap:8px;flex-wrap:wrap">${DB.estados.map((e,i)=>{',
'      const n=an.byStatus[e]||0;',
'      return `<button class="sm" onclick="jumpOrdersByStatus(${i})" style="display:flex;align-items:center;gap:6px">',
'        <span class="pill ${estCls(e)}">${esc(e)}</span><b>${n}</b>',
'      </button>`;',
'    }).join("")}</div>',
'  </div>',
'  <div class="grid2">',
'    <div class="card"><div class="cardHd"><h3>🏭 Cola activa${totalColaMin?" · ⏱️ "+fmtMin(totalColaMin):""}</h3><button class="sm" onclick="go(\'orders\')">Ver todos</button></div>',
'      ${cola.length?cola.map(o=>{const idx=DB.pedidos.indexOf(o);return `<div class="row" style="padding:9px 0;border-bottom:1px solid #EDF2EF;cursor:pointer" onclick="openOrder(${idx})">',
'        <div><b>${esc(o.codigo)}</b> · ${esc(o.nombre)}<div class="muted">${esc(o.fecha)}${o.produccion.totalMin?" · ⏱️ "+fmtMin(o.produccion.totalMin):""}</div></div>',
'        <div class="r"><span class="pill ${estCls(o.estado)}">${esc(o.estado)}</span><div style="font-weight:800;margin-top:3px">${eur(o.total)}</div></div>',
'      </div>`;}).join(""):"<p class=\'muted\'>🎉 ¡Todo al día! No hay pedidos pendientes.</p>"}',
'    </div>',
'    <div class="card"><div class="cardHd"><h3>🏆 Top productos más pedidos</h3><button class="sm" onclick="go(\'products\')">Catálogo (${s.prodsActivos})</button></div>',
'      ${an.topProductos.length?an.topProductos.map(tp=>{',
'        const pct=Math.max(8,Math.round((tp.unidades/maxTop)*100));',
'        return `<div style="padding:7px 0;border-bottom:1px solid #EDF2EF">',
'          <div class="row"><b>${esc(tp.nombre)}</b><span style="font-weight:800;color:var(--pri-hi)">${tp.unidades} uds</span></div>',
'          <div style="height:6px;background:#EDF2EF;border-radius:99px;margin-top:5px;overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--pri);border-radius:99px"></div></div>',
'        </div>`;',
'      }).join(""):"<p class=\'muted\'>Aún no hay ventas registradas.</p>"}',
'    </div>',
'  </div>',
'  <div class="grid2">',
'    <div class="card"><div class="cardHd"><h3>💰 Últimos meses (beneficio real)</h3><button class="sm" onclick="go(\'finance\')">Ver informes</button></div>',
'      <div class="tblWrap"><table><thead><tr><th>Mes</th><th class="r">Ingresos</th><th class="r">Coste fab.</th><th class="r">Real neto</th></tr></thead>',
'      <tbody>${ultMeses.length?ultMeses.map(m=>`<tr><td><b>${esc(m.mes)}</b></td><td class="r">${eur(m.ingresos)}</td><td class="r">${eur(m.costeDirecto||0)}</td><td class="r" style="font-weight:800;color:${m.beneficio>=0?"var(--pri-hi)":"var(--err)"}">${eur(m.beneficio)}</td></tr>`).join(""):"<tr><td colspan=\'4\' class=\'muted\'>Sin movimientos aún.</td></tr>"}</tbody></table></div>',
'    </div>',
'    <div class="card"><div class="cardHd"><h3>🧵 Alertas de filamento (&le; ${alerta} g)</h3><button class="sm" onclick="go(\'stock\')">Ir a stock</button></div>',
'      ${bajos.length?bajos.map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px solid #EDF2EF">',
'        <div><b>${esc(x.material)} ${esc(x.color)}</b><div class="muted">${esc(x.id)}</div></div>',
'        <span class="pill ${x.gramos<=50?"err":"warn"}">${Math.round(x.gramos)} g</span>',
'      </div>`).join(""):"<p class=\'muted\'>✅ Todas las bobinas tienen stock suficiente.</p>"}',
'      <div style="margin-top:14px;padding-top:12px;border-top:1px solid #EDF2EF;display:flex;gap:6px;flex-wrap:wrap">',
'        <button class="sm" onclick="doAction(\'recalcAll\',{},\'Recalculando precios…\')">🔄 Recalcular precios</button>',
'        <button class="sm" onclick="doAction(\'refreshFinanzas\',{},\'Actualizando Finanzas y Clientes…\')">💰 Sync Finanzas</button>',
'        <button class="sm" onclick="doAction(\'upgradeSheets\',{},\'Reparando hojas y desplegables…\')">✨ Revisar hojas</button>',
'      </div>',
'    </div>',
'  </div>`;',
'}',

'/* === 2. PEDIDOS === */',
'let ORD_FILTERS_CACHE=[];',
'function setOrdFilter(fi){const it=ORD_FILTERS_CACHE[fi];if(!it)return;ORD_FILTER=it[0];render();}',
'function replyOrderWithEmail(idx){',
'  const o=DB.pedidos[idx]; if(!o)return;',
'  MAIL_ORDER_IDX=idx; MAIL_TAB="compose";',
'  const tpls=DB.plantillas||[];',
'  let ti=0;',
'  if(o.tipo==="A medida") ti=tpls.findIndex(t=>t.id==="presupuesto-medida");',
'  else if(o.tipo==="Generador") ti=tpls.findIndex(t=>t.id==="generador-preview");',
'  else ti=tpls.findIndex(t=>t.id==="enlace-pago");',
'  MAIL_TPL_IDX=ti>=0?ti:0;',
'  closeModal(); go("emails");',
'}',
'function viewOrders(){',
'  const q=ORD_Q.toLowerCase();',
'  const list=DB.pedidos.filter(o=>{',
'    if(ORD_FILTER==="activos" && (o.estado==="Entregado"||o.estado==="Cancelado")) return false;',
'    else if(ORD_FILTER==="tipo:A medida" && o.tipo!=="A medida") return false;',
'    else if(ORD_FILTER==="tipo:Generador" && o.tipo!=="Generador") return false;',
'    else if(ORD_FILTER!=="activos" && ORD_FILTER!=="todos" && !ORD_FILTER.startsWith("tipo:") && o.estado!==ORD_FILTER) return false;',
'    if(q && !(o.codigo+o.nombre+o.email+o.articulos+(o.nota_interna||"")).toLowerCase().includes(q)) return false;',
'    return true;',
'  });',
'  const tq=DB.tallerQueue||{pedidosPend:0,totalMin:0,filamentos:[]};',
'  const qBar=(tq.pedidosPend>0)?`<div class="qBar">',
'    <span><b>🏭 Cola activa:</b> ${tq.pedidosPend} ${tq.pedidosPend===1?"pedido":"pedidos"}${tq.totalMin?" · ⏱️ "+fmtMin(tq.totalMin):""}</span>',
'    ${(tq.filamentos||[]).slice(0,6).map(f=>{const low=f.falta>0;return `<span class="qTag ${low?"low":""}" title="${low?"Faltan "+Math.round(f.falta)+" g en stock":"Stock suficiente"}">🧵 ${esc(f.label)}: ${Math.round(f.necesarios||f.gramos||0)}g${low?" ⚠️ -"+Math.round(f.falta)+"g":""}</span>`;}).join("")}',
'  </div>`:"";',
'  ORD_FILTERS_CACHE=[["activos","Activos"],["tipo:A medida","✨ A medida"],["tipo:Generador","🎨 Generadores"],["todos","Todos"]].concat(DB.estados.map(e=>[e,e]));',
'  const deskHtml=list.length?`<div class="card ordDesk" style="padding:0;overflow:hidden"><div class="tblWrap"><table>',
'    <thead><tr><th>Código / Fecha</th><th>Cliente</th><th>Artículos</th><th>Entrega</th><th>Taller / Stock</th><th>Estado</th><th class="r">Total</th></tr></thead>',
'    <tbody>${list.map(o=>{',
'      const idx=DB.pedidos.indexOf(o);',
'      const hasGift=/\\[para regalo\\]/i.test(o.articulos);',
'      const firstLine=(o.articulos||"—").split(/\\r?\\n/)[0].slice(0,68);',
'      const extraLines=(o.articulos||"").split(/\\r?\\n/).filter(Boolean).length-1;',
'      return `<tr class="clickRow" onclick="openOrder(${idx})">',
'        <td style="white-space:nowrap"><b>${esc(o.codigo||"—")}</b>${o.num_factura?"<br><span class=\'muted\' style=\'font-size:10.5px\'>📄 "+esc(o.num_factura)+"</span>":""}<br><span class="muted" style="font-size:10.5px">${esc(o.fecha)}</span></td>',
'        <td><b>${esc(o.nombre)}</b>${o.email?"<br><span class=\'muted\' style=\'font-size:11px\'>"+esc(o.email)+"</span>":""}${o.nota_interna?"<br><span style=\'font-size:10.5px;color:#3730A3\'>🔒 "+esc(o.nota_interna.slice(0,40))+"</span>":""}</td>',
'        <td style="max-width:290px">${esc(firstLine)}${extraLines>0?" <span class=\'muted\'>(+"+extraLines+" más)</span>":""} ${o.tipo==="A medida"?"<span class=\'pill info\'>✨</span>":""}${o.tipo==="Generador"?"<span class=\'pill info\'>🎨</span>":""}${hasGift?"<span class=\'pill warn\'>🎁</span>":""}</td>',
'        <td class="muted" style="font-size:11.5px">${esc(o.punto_recogida&&o.punto_recogida!=="—"?o.punto_recogida:o.direccion)}</td>',
'        <td style="white-space:nowrap;font-size:11.5px">${o.stock_desc?"<span style=\'color:var(--pri-hi)\'>🧵 Ok</span>":"<span class=\'muted\'>🧵 Pend.</span>"}${o.produccion.totalMin?"<br><span class=\'muted\'>⏱️ "+fmtMin(o.produccion.totalMin)+"</span>":""}</td>',
'        <td><span class="pill ${estCls(o.estado)}">${esc(o.estado)}</span></td>',
'        <td class="r" style="white-space:nowrap"><b style="color:var(--pri-hi);font-size:13.5px">${eur(o.total)}</b></td>',
'      </tr>`;',
'    }).join("")}</tbody></table></div></div>`:"<div class=\'card muted ordDesk\'>No hay pedidos con este filtro.</div>";',
'  const mobHtml=`<div class="ordMob">${list.length?list.map(o=>{',
'    const idx=DB.pedidos.indexOf(o);',
'    const hasGift=/\\[para regalo\\]/i.test(o.articulos);',
'    return `<div class="card" style="cursor:pointer" onclick="openOrder(${idx})">',
'      <div class="row"><div><b>${esc(o.codigo||"—")}</b> · ${esc(o.nombre)} ${o.tipo==="A medida"?"<span class=\'pill info\'>✨</span>":(o.tipo==="Generador"?"<span class=\'pill info\'>🎨</span>":"")} ${hasGift?"<span class=\'pill warn\'>🎁</span>":""}</div><span class="pill ${estCls(o.estado)}">${esc(o.estado)}</span></div>',
'      <div class="muted" style="margin:3px 0 5px;font-size:11.5px">${esc(o.fecha)} · ${esc(o.punto_recogida&&o.punto_recogida!=="—"?o.punto_recogida:o.direccion)}</div>',
'      <div style="font-size:12.5px;white-space:pre-line;color:#273730">${esc(o.articulos.slice(0,160))}${o.articulos.length>160?"…":""}</div>',
'      ${o.nota_interna?`<div style="margin-top:5px;font-size:11.5px;background:#EEF2FF;color:#3730A3;padding:3px 7px;border-radius:6px">🔒 ${esc(o.nota_interna)}</div>`:""}',
'      <div class="row" style="margin-top:7px;padding-top:7px;border-top:1px solid #EDF2EF">',
'        <div class="muted" style="font-size:11.5px">${o.num_factura?"📄 "+esc(o.num_factura)+" · ":""}${o.stock_desc?"🧵 Stock ok":"🧵 Pendiente"}${o.produccion.totalMin?" · ⏱️ "+fmtMin(o.produccion.totalMin):""}</div>',
'        <b style="color:var(--pri-hi);font-size:15px">${eur(o.total)}</b>',
'      </div>',
'    </div>`;',
'  }).join(""):"<div class=\'card muted\'>No hay pedidos con este filtro.</div>"}</div>`;',
'  return `<div class="topBar"><h1>Pedidos (${list.length})</h1><div class="topActs">',
'    <button class="pri sm" onclick="openNewOrder()">+ Pedido manual</button>',
'    <button class="sm" onclick="exportOrdersCsv()">⬇️ CSV</button>',
'    <button class="sm" onclick="reloadData()">🔄 Actualizar</button>',
'  </div></div>',
'  ${qBar}',
'  <input placeholder="🔍 Buscar por código, cliente, email, producto o nota interna…" value="${esc(ORD_Q)}" oninput="ORD_Q=this.value;render()" style="margin-bottom:8px">',
'  <div class="chips">${ORD_FILTERS_CACHE.map(([k,l],fi)=>`<button class="${ORD_FILTER===k?"act":""}" onclick="setOrdFilter(${fi})">${esc(l)}</button>`).join("")}</div>',
'  ${deskHtml}${mobHtml}`;',
'}',
'let MAN_ITEMS=[];',
'function openNewOrder(){',
'  const firstP=(DB.productos||[])[0];',
'  MAN_ITEMS=firstP?[{id:firstP.id,size:"M",qty:1,color:"Único"}]:[];',
'  const body=`<div class="infoNote">Registra aquí pedidos que te lleguen por <b>WhatsApp, Instagram, Wallapop, Vinted, Milanuncios o en persona</b>. Si eliges productos del catálogo, el precio y el filamento se calculan solos.</div>',
'    <div class="grid2">',
'      <div><label class="lbl" style="margin-top:0">Nombre del cliente *</label><input id="moNom" placeholder="Ej: Laura García"></div>',
'      <div><label class="lbl" style="margin-top:0">Canal de origen</label><select id="moCan"><option>WhatsApp</option><option>Instagram</option><option>Wallapop</option><option>Vinted</option><option>Milanuncios</option><option>Presencial</option><option>Otro</option></select></div>',
'      <div><label class="lbl">Email (opcional, para factura PDF)</label><input id="moMail" type="email" placeholder="cliente@correo.com"></div>',
'      <div><label class="lbl">Teléfono (opcional)</label><input id="moTel" placeholder="600 000 000"></div>',
'    </div>',
'    <label class="lbl">Productos del catálogo (opcional)</label>',
'    <div id="moItemsBox"></div>',
'    <button type="button" class="sm" onclick="addManItem()">+ Añadir producto del catálogo</button>',
'    <label class="lbl">Descripción manual (solo si es pieza a medida o distinta al catálogo)</label>',
'    <textarea id="moArt" rows="2" placeholder="Déjalo vacío si has añadido productos arriba…"><\\/textarea>',
'    <div class="grid3">',
'      <div><label class="lbl">Total (€)</label><input id="moTot" type="number" step="0.01" placeholder="Auto"><span class="hint">Se rellena solo con el catálogo</span></div>',
'      <div><label class="lbl">Estado inicial</label><select id="moEst">${DB.estados.map(e=>`<option value="${esc(e)}">${esc(e)}</option>`).join("")}</select></div>',
'      <div><label class="lbl">Método de pago</label><select id="moPay"><option value="efectivo">Efectivo</option><option value="bizum">Bizum</option><option value="tarjeta">Tarjeta</option><option value="plataforma">App (Wallapop/Vinted)</option><option value="transferencia">Transferencia</option></select></div>',
'    </div>',
'    <div class="grid2">',
'      <div><label class="lbl">Punto de recogida / entrega</label><input id="moPun" value="Kiosko Angel" placeholder="Punto o dirección"></div>',
'      <div><label class="lbl">Nota interna (solo taller)</label><input id="moNot" placeholder="Ej: Quiere recoger el viernes"></div>',
'    </div>',
'    <label class="chk" style="margin-top:10px"><input type="checkbox" id="moSt"> Descontar filamento del stock al crear</label>`;',
'  const foot=`<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="submitNewOrder()">💾 Crear pedido</button>`;',
'  openModal("Nuevo pedido manual",body,foot);',
'  renderManItems();',
'}',
'function manProdPrice(id,size){',
'  const p=(DB.productos||[]).find(x=>x.id===id); if(!p)return 0;',
'  const k=String(size||"M").toUpperCase();',
'  if(k==="S")return Number(p.pvpS||p.pvpM||p.pvpL||0);',
'  if(k==="L")return Number(p.pvpL||p.pvpM||p.pvpS||0);',
'  return Number(p.pvpM||p.pvpS||p.pvpL||0);',
'}',
'function renderManItems(){',
'  const box=document.getElementById("moItemsBox"); if(!box)return;',
'  const prods=DB.productos||[];',
'  box.innerHTML=MAN_ITEMS.length?MAN_ITEMS.map((it,i)=>`<div class="manItemRow">',
'    <select onchange="MAN_ITEMS[${i}].id=this.value;syncManTotal()">${prods.map(p=>`<option value="${esc(p.id)}" ${p.id===it.id?"selected":""}>${esc(p.nombre)}</option>`).join("")}</select>',
'    <select onchange="MAN_ITEMS[${i}].size=this.value;syncManTotal()">${["S","M","L"].map(sz=>`<option ${sz===it.size?"selected":""}>${sz}</option>`).join("")}</select>',
'    <input type="number" min="1" value="${it.qty}" onchange="MAN_ITEMS[${i}].qty=Math.max(1,parseInt(this.value,10)||1);syncManTotal()" title="Cantidad">',
'    <input class="mCol" value="${esc(it.color||"")}" placeholder="Color" onchange="MAN_ITEMS[${i}].color=this.value">',
'    <button type="button" class="danger sm" onclick="MAN_ITEMS.splice(${i},1);renderManItems()">✕</button>',
'  </div>`).join(""):"<div class=\'muted\' style=\'margin-bottom:6px\'>Sin productos de catálogo (usa la descripción manual de abajo).</div>";',
'  syncManTotal();',
'}',
'function addManItem(){const firstP=(DB.productos||[])[0];if(!firstP)return;MAN_ITEMS.push({id:firstP.id,size:"M",qty:1,color:"Único"});renderManItems();}',
'function syncManTotal(){',
'  const el=document.getElementById("moTot"); if(!el)return;',
'  if(!MAN_ITEMS.length)return;',
'  const sum=MAN_ITEMS.reduce((s,it)=>s+manProdPrice(it.id,it.size)*it.qty,0);',
'  el.value=(Math.round(sum*100)/100).toFixed(2);',
'}',
'function submitNewOrder(){',
'  const nombre=val("moNom"); if(!nombre){toast("Escribe el nombre del cliente","err");return;}',
'  const items=MAN_ITEMS.map(it=>{const p=(DB.productos||[]).find(x=>x.id===it.id);return {id:it.id,name:p?p.nombre:it.id,size:it.size,qty:it.qty,color:it.color||"Único",price:manProdPrice(it.id,it.size)};});',
'  const payload={nombre,canal:val("moCan"),email:val("moMail"),telefono:val("moTel"),items,articulos:val("moArt"),total:val("moTot"),estado:val("moEst"),metodo_pago:val("moPay"),punto_recogida:val("moPun"),nota_interna:val("moNot"),descontarStock:chk("moSt")};',
'  closeModal(); doAction("createOrder",payload,"Creando pedido manual…");',
'}',
'function exportOrdersCsv(){',
'  downloadCsv("pedidos-"+new Date().toISOString().slice(0,10)+".csv",',
'    ["Fecha","Código","Tipo","Cliente","Email","Teléfono","Entrega/Punto","Artículos","Total €","Estado","Nº Factura","Stock desc.","Nota interna"],',
'    DB.pedidos.map(o=>[o.fecha,o.codigo,o.tipo,o.nombre,o.email,o.telefono,o.punto_recogida!=="—"?o.punto_recogida:o.direccion,o.articulos,o.total,o.estado,o.num_factura,o.stock_desc,o.nota_interna||""]));',
'}',
'function openOrder(idx){',
'  const o=DB.pedidos[idx]; if(!o)return;',
'  const pr=o.produccion||{totalMin:0,lines:[],totales:[]};',
'  const isCustom=(o.tipo==="A medida"||o.tipo==="Generador");',
'  const hasInv=!!o.num_factura;',
'  const prodHtml=pr.lines.length?`<div style="background:#F4F7F5;border:1px solid var(--bdr);border-radius:10px;padding:11px;margin-top:10px">',
'    <div style="font-size:10.5px;font-weight:800;color:var(--pri-hi);text-transform:uppercase;letter-spacing:.7px;margin-bottom:5px">🏭 Producción real (con color elegido por cliente)</div>',
'    ${pr.lines.map(l=>`<div style="font-size:12px;padding:5px 0;border-bottom:1px solid #E2EAE5">',
'      <b>${l.qty}× ${esc(l.name)}</b> (${esc(l.size)}${l.color?" · pedido: "+esc(l.color):""}) · ⏱️ ${fmtMin(l.durTotal)}<br>',
'      🧵 ${l.found?(l.filamentos.map(f=>`${esc(f.label)} <b>${Math.round(f.gramos)}g</b>${f.isDynamic?(f.matched?" <span class=\'pill ok\'>🎨 cliente</span>":" <span class=\'pill warn\'>⚠️ no en stock</span>"):""}`).join(" · ")||"Sin filamentos"):"No encontrado en Productos"}',
'    </div>`).join("")}',
'    <div style="margin-top:6px;font-size:12px"><b>Total filamento:</b> ${pr.totales.map(t=>`${esc(t.label)} <b>${Math.round(t.gramos)}g</b>`).join(" · ")||"—"} · <b>Tiempo:</b> ${fmtMin(pr.totalMin)}</div>',
'  </div>`:"";',
'  const body=`<div class="row" style="margin-bottom:8px"><div><span class="pill ${estCls(o.estado)}">${esc(o.estado)}</span> <span class="pill">${esc(o.tipo)}</span></div><b style="font-size:19px;color:var(--pri-hi)">${eur(o.total)}</b></div>',
'    <div class="card" style="background:#FAFDFB">',
'      <b>${esc(o.nombre)}</b><br><span class="muted">${esc(o.email||"Sin email")}${o.telefono?" · "+esc(o.telefono):""}</span><br>',
'      <span class="muted">📍 ${esc(o.punto_recogida&&o.punto_recogida!=="—"?o.punto_recogida:o.direccion)} · Pago: ${esc(o.metodo_pago)}</span>',
'      ${hasInv?`<div style="margin-top:4px;font-size:11.5px;color:var(--pri-hi)"><b>📄 Factura:</b> ${esc(o.num_factura)}</div>`:""}',
'      ${o.stock_desc?`<div style="font-size:11.5px;color:var(--pri-hi)"><b>🧵 Stock descontado:</b> ${esc(o.stock_desc)}</div>`:""}',
'    </div>',
'    <label class="lbl">Artículos / descripción</label><div class="card" style="white-space:pre-line;font-size:12.5px">${esc(o.articulos||"—")}</div>',
'    ${o.notas?`<label class="lbl">Notas del cliente</label><div class="card" style="background:var(--wbg);border-color:#FDE68A">${esc(o.notas)}</div>`:""}',
'    ${prodHtml}',
'    <div class="card" style="background:#F5F7FF;border-color:#C7D2FE;margin-top:10px">',
'      <div class="grid2">',
'        <div><label class="lbl" style="margin-top:0">🔒 Nota interna (solo taller)</label><input id="ordIntNote" value="${esc(o.nota_interna||"")}" placeholder="No la ve el cliente…"></div>',
'        <div><label class="lbl" style="margin-top:0">Total pedido (€) ${!isCustom||hasInv?"🔒":""}</label><div class="upRow"><input id="ordTotalEdit" type="number" step="0.01" value="${o.total||0}" ${(!isCustom||hasInv)?"disabled style=\'background:#EEF2F0;color:var(--mut)\'":""}>${(!isCustom||hasInv)?`<button type="button" class="sm" title="Desbloquear solo para ajustes excepcionales" onclick="unlockOrderTotal(${hasInv})">🔓</button>`:""}</div><span class="hint">${hasInv?"Bloqueado porque ya tiene factura emitida.":(isCustom?"Editable para fijar el presupuesto a medida.":"Bloqueado para respetar el PVP de catálogo.")}</span></div>',
'      </div>',
'      <button type="button" class="sm" style="margin-top:8px" onclick="saveOrderNote(${o.row})">💾 Guardar nota</button>',
'    </div>',
'    <label class="lbl">Cambiar estado</label>',
'    <select id="ordEst">${DB.estados.map(e=>`<option value="${esc(e)}" ${e===o.estado?"selected":""}>${esc(e)}</option>`).join("")}</select>',
'    <div style="display:flex;flex-direction:column;gap:6px;margin-top:9px">',
'      <label class="chk"><input type="checkbox" id="ordMail" ${o.email?"checked":"disabled"}> Enviar correo de aviso al cliente ${o.email?"":"(sin email)"}</label>',
'      <span class="hint" style="margin-top:-3px;margin-left:26px">Al marcar «Pago recibido» adjunta automáticamente la factura PDF numerada.</span>',
'      ${!o.stock_desc?`<label class="chk"><input type="checkbox" id="ordStock"> Descontar filamento del stock ahora</label><span class="hint" style="margin-top:-3px;margin-left:26px">Si está activo en Ajustes, se descuenta solo al pasar a «En fabricación». Nunca se descuenta dos veces.</span>`:""}',
'    </div>`;',
'  const foot=`',
'    <button class="danger sm" onclick="confirmDeleteOrder(${o.row},${hasInv},\'${esc(o.num_factura||"")}\')">🗑️ Eliminar</button>',
'    ${o.email?`<button class="sm" onclick="replyOrderWithEmail(${idx})">📧 Responder</button>`:""}',
'    ${!o.stock_desc?`<button class="sm" onclick="closeModal();doAction(\'orderDeductStock\',{row:${o.row}},\'Descontando stock…\')">🧵 Descontar stock</button>`:""}',
'    ${o.email?`<button class="sm" onclick="closeModal();doAction(\'orderSendInvoice\',{row:${o.row}},\'Generando y enviando factura PDF…\')">📄 Factura PDF</button>`:""}',
'    <button class="pri" onclick="saveOrderStatus(${o.row})">Guardar estado</button>`;',
'  openModal("Pedido "+(o.codigo||""),body,foot);',
'}',
'function unlockOrderTotal(hasInv){',
'  const msg=hasInv?"Este pedido ya tiene factura emitida. ¿Desbloquear el total igualmente?":"El precio viene calculado del catálogo. ¿Desbloquear para un ajuste manual?";',
'  if(!confirm(msg))return;',
'  const el=document.getElementById("ordTotalEdit");if(el){el.disabled=false;el.style.background="#fff";el.style.color="var(--ink)";el.focus();}',
'}',
'function confirmDeleteOrder(row,hasInv,numFact){',
'  const msg=hasInv?("⚠️ ATENCIÓN FISCAL: este pedido ya tiene factura ("+numFact+"). Mejor márcalo como Cancelado para no dejar huecos en la numeración. ¿Eliminarlo de todas formas?"):"¿Eliminar este pedido definitivamente de la hoja Pedidos?";',
'  if(!confirm(msg))return;',
'  closeModal(); doAction("deleteOrder",{row},"Eliminando pedido…");',
'}',
'function saveOrderNote(row){',
'  const el=document.getElementById("ordTotalEdit");',
'  const nota_interna=val("ordIntNote");',
'  const payload={row,nota_interna};',
'  if(el && !el.disabled) payload.total=val("ordTotalEdit");',
'  doAction("orderSaveNote",payload,"Guardando cambios…");',
'}',
'function saveOrderStatus(row){',
'  const estado=document.getElementById("ordEst").value;',
'  const mEl=document.getElementById("ordMail");',
'  const enviarCorreo=mEl && !mEl.disabled ? mEl.checked : false;',
'  const stEl=document.getElementById("ordStock");',
'  const descontarStock=stEl?stEl.checked:false;',
'  closeModal();',
'  doAction("orderStatus",{row,estado,enviarCorreo,descontarStock},"Actualizando pedido…");',
'}',

'/* === 2B. CORREOS, PLANTILLAS E HISTORIAL === */',
'function viewEmails(){',
'  const tpls=DB.plantillas||[];',
'  const notifs=DB.notificaciones||[];',
'  let inner="";',
'  if(MAIL_TAB==="compose"){',
'    const ordOpts=`<option value="-1">— Sin pedido (rellenar email a mano) —</option>`+DB.pedidos.filter(o=>o.email).map(o=>{',
'      const oi=DB.pedidos.indexOf(o);',
'      return `<option value="${oi}" ${oi===MAIL_ORDER_IDX?"selected":""}>${esc(o.codigo||"—")} · ${esc(o.nombre)} [${esc(o.tipo)}] (${esc(o.estado)})</option>`;',
'    }).join("");',
'    const tplOpts=tpls.map((t,i)=>`<option value="${i}" ${i===MAIL_TPL_IDX?"selected":""}>[${esc(t.cat)}] ${esc(t.nombre)}</option>`).join("");',
'    const selOrd=MAIL_ORDER_IDX>=0?DB.pedidos[MAIL_ORDER_IDX]:null;',
'    const selTpl=tpls[MAIL_TPL_IDX]||tpls[0]||{id:"libre",cat:"General",asunto:"",cuerpo:"",estadoSug:""};',
'    inner=`<div class="grid2">',
'      <div class="card">',
'        <div class="cardHd"><h3>1️⃣ Elige pedido y plantilla</h3></div>',
'        <label class="lbl">Pedido / solicitud (opcional)</label>',
'        <select id="mlOrd" onchange="MAIL_ORDER_IDX=parseInt(this.value,10);refreshMailDraft()">${ordOpts}</select>',
'        <label class="lbl">Plantilla de respuesta</label>',
'        <select id="mlTpl" onchange="MAIL_TPL_IDX=parseInt(this.value,10);refreshMailDraft()">${tplOpts}</select>',
'        <div class="grid2">',
'          <div><label class="lbl">Email destino *</label><input id="mlTo" value="${esc(selOrd?selOrd.email:"")}" placeholder="cliente@correo.com"></div>',
'          <div><label class="lbl">Nombre cliente</label><input id="mlName" value="${esc(selOrd?selOrd.nombre:"")}" oninput="refreshMailDraft(true)"></div>',
'        </div>',
'        <div class="grid2">',
'          <div><label class="lbl">Precio cerrado (€) (opcional)</label><input id="mlPrecio" type="number" step="0.01" value="${selOrd&&selOrd.total?selOrd.total:""}" placeholder="Ej: 18.50" oninput="refreshMailDraft(true)"></div>',
'          <div><label class="lbl">Plazo estimado (opcional)</label><input id="mlPlazo" placeholder="Ej: 3-5 días laborables" oninput="refreshMailDraft(true)"></div>',
'        </div>',
'        <label class="lbl">Enlace de pago (opcional, genera botón verde)</label>',
'        <input id="mlPay" placeholder="https:&#47;&#47;buy.stripe.com&#47;… o PayPal.me&#47;…">',
'        <label class="lbl">Detalles / mensaje extra ({extra})</label>',
'        <textarea id="mlExtra" rows="3" placeholder="Ej: Pieza de 14 cm en PLA blanco mate, incluye diseño 3D personalizado." oninput="refreshMailDraft(true)"><\\/textarea>',
'      </div>',
'      <div class="card">',
'        <div class="cardHd"><h3>2️⃣ Revisa y envía</h3><span class="pill ok">Diseño de marca</span></div>',
'        <label class="lbl">Asunto *</label><input id="mlSubj">',
'        <label class="lbl">Cuerpo del correo * (puedes editar libremente)</label><textarea id="mlBody" rows="9"><\\/textarea>',
'        <div class="grid2" style="margin-top:8px">',
'          <div><label class="lbl" style="margin-top:0">Cambiar estado del pedido</label>',
'            <select id="mlEst"><option value="">(no cambiar)</option>${DB.estados.map(e=>`<option value="${esc(e)}" ${e===selTpl.estadoSug?"selected":""}>${esc(e)}</option>`).join("")}</select></div>',
'          <div style="display:flex;align-items:flex-end;padding-bottom:6px"><label class="chk"><input type="checkbox" id="mlUpdPrice"> Guardar precio en pedido</label></div>',
'        </div>',
'        <div class="row" style="margin-top:14px;justify-content:flex-end">',
'          <button type="button" class="sm" onclick="refreshMailDraft()">🔄 Regenerar texto</button>',
'          <button type="button" class="pri" onclick="sendTplMail()">📤 Enviar correo ahora</button>',
'        </div>',
'      </div>',
'    </div>',
'    <p class="muted">💡 Los avisos automáticos por cambio de estado (y facturas PDF en «Pago recibido») siguen funcionando igual desde la pestaña <b>Pedidos</b>.</p>`;',
'  } else if(MAIL_TAB==="templates"){',
'    inner=`<div class="card"><div class="cardHd"><h3>📋 Plantillas reutilizables (${tpls.length})</h3><button class="pri sm" onclick="openTpl(-1)">+ Nueva plantilla</button></div>',
'      <p class="muted" style="margin-bottom:10px">Variables disponibles: <b>{nombre}</b>, <b>{codigo}</b>, <b>{marca}</b>, <b>{precio}</b>, <b>{plazo}</b>, <b>{punto}</b>, <b>{extra}</b>.</p>',
'      ${tpls.map((t,i)=>`<div class="row" style="padding:10px 0;border-bottom:1px solid #EDF2EF;align-items:flex-start">',
'        <div style="flex:1;padding-right:10px"><b>${esc(t.nombre)}</b> <span class="pill info">${esc(t.cat)}</span> ${t.estadoSug?`<span class="pill">${esc(t.estadoSug)}</span>`:""}',
'          <div class="muted" style="margin-top:2px">Asunto: ${esc(t.asunto)}</div>',
'        </div>',
'        <div class="row" style="gap:6px">',
'          <button class="sm" onclick="MAIL_TPL_IDX=${i};MAIL_TAB=\'compose\';render()">Usar</button>',
'          <button class="sm" onclick="openTpl(${i})">✏️</button>',
'        </div>',
'      </div>`).join("")}',
'    </div>`;',
'  } else {',
'    inner=`<div class="card"><div class="cardHd"><h3>📜 Últimos correos y PDFs (${notifs.length})</h3></div>',
'      <div class="tblWrap"><table><thead><tr><th>Fecha</th><th>Código</th><th>Email</th><th>Tipo / Estado</th><th>Res.</th><th>Detalle / PDF</th></tr></thead>',
'      <tbody>${notifs.length?notifs.map(n=>`<tr><td style="white-space:nowrap">${esc(n.fecha)}</td><td><b>${esc(n.codigo)}</b></td><td>${esc(n.email)}</td><td>${esc(n.estado||n.tipo)}</td><td><span class="pill ${n.resultado==="OK"?"ok":(n.resultado==="ERROR"?"err":"warn")}">${esc(n.resultado)}</span></td><td class="muted">${esc(n.detalle)}</td></tr>`).join(""):"<tr><td colspan=\'6\' class=\'muted\'>Aún no hay correos registrados.</td></tr>"}</tbody></table></div>',
'    </div>`;',
'  }',
'  return `<div class="topBar"><h1>Correos y plantillas</h1><button class="sm" onclick="reloadData()">🔄</button></div>',
'  <div class="subTabs">',
'    <button class="${MAIL_TAB==="compose"?"act":""}" onclick="MAIL_TAB=\'compose\';render()">✉️ Redactar con plantilla</button>',
'    <button class="${MAIL_TAB==="templates"?"act":""}" onclick="MAIL_TAB=\'templates\';render()">📋 Plantillas (${tpls.length})</button>',
'    <button class="${MAIL_TAB==="log"?"act":""}" onclick="MAIL_TAB=\'log\';render()">📜 Historial (${notifs.length})</button>',
'  </div>${inner}`;',
'}',
'function refreshMailDraft(keepContact){',
'  const o=MAIL_ORDER_IDX>=0?DB.pedidos[MAIL_ORDER_IDX]:null;',
'  const t=(DB.plantillas||[])[MAIL_TPL_IDX]||{asunto:"",cuerpo:"",estadoSug:""};',
'  const toEl=document.getElementById("mlTo"), nmEl=document.getElementById("mlName"), prEl=document.getElementById("mlPrecio"), estEl=document.getElementById("mlEst");',
'  if(!toEl) return;',
'  if(!keepContact && o){',
'    toEl.value=o.email||""; nmEl.value=o.nombre||"";',
'    if(o.total) prEl.value=o.total;',
'  }',
'  if(!keepContact && estEl){ estEl.value=t.estadoSug||""; }',
'  const first=(nmEl.value||"hola").trim().split(" ")[0]||"hola";',
'  const cod=o?o.codigo:"";',
'  const punto=o&&o.punto_recogida&&o.punto_recogida!=="—"?o.punto_recogida:(o?o.direccion:"Punto de recogida acordado");',
'  const precio=prEl.value?eur(parseFloat(prEl.value)): "a confirmar";',
'  const plazo=(document.getElementById("mlPlazo").value||"").trim()||"3-5 días";',
'  const extra=(document.getElementById("mlExtra").value||"").trim();',
'  const rep=s=>String(s||"").replace(/\\{nombre\\}/g,first).replace(/\\{codigo\\}/g,cod||"").replace(/\\{marca\\}/g,DB.empresa.nombre||"")',
'    .replace(/\\{precio\\}/g,precio).replace(/\\{plazo\\}/g,plazo).replace(/\\{punto\\}/g,punto).replace(/\\{extra\\}/g,extra).replace(/\\n{3,}/g,"\\n\\n").trim();',
'  document.getElementById("mlSubj").value=rep(t.asunto);',
'  document.getElementById("mlBody").value=rep(t.cuerpo);',
'}',
'function sendTplMail(){',
'  const o=MAIL_ORDER_IDX>=0?DB.pedidos[MAIL_ORDER_IDX]:null;',
'  const t=(DB.plantillas||[])[MAIL_TPL_IDX]||{id:"manual",cat:"General"};',
'  const payload={',
'    to:val("mlTo"), subject:val("mlSubj"), body:document.getElementById("mlBody").value.trim(),',
'    codigo:o?o.codigo:"", orderRow:o?o.row:0, tplId:t.id, badge:t.cat==="A medida"?"PROPUESTA A MEDIDA":(t.cat==="Generador"?"DISEÑO PERSONALIZADO":"MENSAJE DEL TALLER"),',
'    precio:val("mlPrecio"), plazo:val("mlPlazo"), enlacePago:val("mlPay"),',
'    nuevoEstado:val("mlEst"), actualizarPrecio:chk("mlUpdPrice")',
'  };',
'  if(!payload.to||!payload.subject||!payload.body){toast("err","❌ Rellena email, asunto y mensaje.",3500);return;}',
'  doAction("sendTemplateEmail",payload,"Enviando correo…");',
'}',
'function openTpl(idx){',
'  const t=idx>=0?DB.plantillas[idx]:{row:0,id:"",cat:"A medida",nombre:"",asunto:"",cuerpo:"",estadoSug:""};',
'  const body=`<div class="grid2"><div><label class="lbl">Categoría</label><select id="tpcat">${["A medida","Generador","Pedido","General"].map(c=>`<option ${c===t.cat?"selected":""}>${c}</option>`).join("")}</select></div>',
'    <div><label class="lbl">Estado sugerido</label><select id="tpest"><option value="">(ninguno)</option>${DB.estados.map(e=>`<option ${e===t.estadoSug?"selected":""}>${esc(e)}</option>`).join("")}</select></div></div>',
'  <label class="lbl">Nombre *</label><input id="tpnom" value="${esc(t.nombre)}">',
'  <label class="lbl">Asunto *</label><input id="tpasu" value="${esc(t.asunto)}">',
'  <label class="lbl">Cuerpo * ({nombre} {codigo} {marca} {precio} {plazo} {punto} {extra})</label><textarea id="tpcue" rows="7">${esc(t.cuerpo)}<\\/textarea>`;',
'  const foot=`${t.row>=2?`<button class="danger sm" onclick="if(confirm(\'¿Borrar plantilla?\')){closeModal();doAction(\'deleteTemplate\',{row:${t.row}},\'Borrando…\')}">Eliminar</button>`:""}<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveTpl(${t.row||0})">Guardar</button>`;',
'  openModal(idx>=0?"Editar plantilla":"Nueva plantilla",body,foot);',
'}',
'function saveTpl(row){',
'  const payload={row,cat:val("tpcat"),nombre:val("tpnom"),asunto:val("tpasu"),cuerpo:document.getElementById("tpcue").value.trim(),estadoSug:val("tpest")};',
'  closeModal(); doAction("saveTemplate",payload,"Guardando plantilla…");',
'}',

'/* === 2C. CLIENTES (CRM) === */',
'function viewClients(){',
'  const all=DB.clientes||[];',
'  const q=CLI_Q.toLowerCase();',
'  const list=all.filter(c=>!q||(c.nombre+c.email+c.telefono+c.direccion).toLowerCase().includes(q));',
'  const vips=all.filter(c=>c.tier==="VIP").length;',
'  const recs=all.filter(c=>c.tier==="Recurrente").length;',
'  const tot=all.reduce((a,c)=>a+c.total,0);',
'  return `<div class="topBar"><h1>Clientes (${list.length})</h1><button class="sm" onclick="doAction(\'refreshFinanzas\',{},\'Sincronizando hoja Clientes…\')">🔄 Sync hoja</button></div>',
'  <div class="kpis">',
'    <div class="kpi"><small>Total clientes</small><b>${all.length}</b></div>',
'    <div class="kpi"><small>VIP (≥60€ o ≥3)</small><b>${vips}</b></div>',
'    <div class="kpi"><small>Recurrentes</small><b>${recs}</b></div>',
'    <div class="kpi"><small>Facturado total</small><b>${eur(tot)}</b></div>',
'  </div>',
'  <input placeholder="🔍 Buscar cliente por nombre, email o teléfono…" value="${esc(CLI_Q)}" oninput="CLI_Q=this.value;render()" style="margin-bottom:10px">',
'  ${list.length?list.map(c=>{',
'    const ci=all.indexOf(c);',
'    const cls=c.tier==="VIP"?"ok":(c.tier==="Recurrente"?"info":"");',
'    return `<div class="card" style="cursor:pointer" onclick="openClient(${ci})"><div class="row">',
'      <div><b>${esc(c.nombre||c.email)}</b> <span class="pill ${cls}">${esc(c.tier)}</span><div class="muted">${esc(c.email)}${c.telefono?" · "+esc(c.telefono):""}${c.ultimo?" · Último: "+esc(c.ultimo):""}</div></div>',
'      <div class="r"><b style="color:var(--pri-hi);font-size:16px">${eur(c.total)}</b><div class="muted">${c.pedidos} ped. · medio ${eur(c.ticketMedio)}</div></div>',
'    </div></div>`;',
'  }).join(""):"<div class=\'card muted\'>Sin clientes registrados aún.</div>"}`;',
'}',
'function openClient(ci){',
'  const c=(DB.clientes||[])[ci]; if(!c)return;',
'  const body=`<div class="card" style="background:#FAFDFB"><b>${esc(c.nombre)}</b> <span class="pill ok">${esc(c.tier)}</span><br>',
'    <span class="muted">${esc(c.email)}${c.telefono?" · "+esc(c.telefono):""}</span><br>',
'    ${c.direccion?`<span class="muted">📍 ${esc(c.direccion)}</span>`:""}',
'    <div style="margin-top:8px"><b>${c.pedidos}</b> pedidos · Total: <b style="color:var(--pri-hi)">${eur(c.total)}</b> · Ticket medio: <b>${eur(c.ticketMedio)}</b></div>',
'  </div>',
'  <label class="lbl">Historial de pedidos</label>',
'  ${c.codigos.map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px solid #EDF2EF"><div><b>${esc(x.codigo)}</b> <span class="muted">${esc(x.fecha)}</span></div><div class="row"><span class="pill ${estCls(x.estado)}">${esc(x.estado)}</span><b>${eur(x.total)}</b></div></div>`).join("")||"<p class=\'muted\'>Sin pedidos.</p>"}`;',
'  const firstOrdIdx=DB.pedidos.findIndex(o=>o.email.toLowerCase()===c.email.toLowerCase());',
'  const foot=`${firstOrdIdx>=0?`<button class="pri sm" onclick="replyOrderWithEmail(${firstOrdIdx})">📧 Enviar correo</button>`:""}<button onclick="closeModal()">Cerrar</button>`;',
'  openModal("Cliente · "+(c.nombre||c.email),body,foot);',
'}',

'/* === 3. PRODUCTOS === */',
'function viewProducts(){',
'  const q=PROD_Q.toLowerCase();',
'  const list=DB.productos.filter(p=>{',
'    if(PROD_CAT && p.cat!==PROD_CAT && p.cat2!==PROD_CAT) return false;',
'    if(q && !(p.nombre+p.id+p.colores).toLowerCase().includes(q)) return false;',
'    return true;',
'  });',
'  return `<div class="topBar"><h1>Productos (${list.length})</h1><div class="topActs">',
'    <button class="sm" onclick="openCatsModal()">🏷️ Categorías</button>',
'    <button class="sm" onclick="doAction(\'syncProds\',{},\'Publicando productos…\')">📤 Publicar</button>',
'    <button class="pri sm" onclick="openProd(-1)">+ Nuevo producto</button>',
'  </div></div>',
'  <input placeholder="🔍 Buscar producto…" value="${esc(PROD_Q)}" oninput="PROD_Q=this.value;render()" style="margin-bottom:8px">',
'  <div class="chips"><button class="${!PROD_CAT?"act":""}" onclick="PROD_CAT=\'\';render()">Todas</button>',
'    ${DB.categorias.map((c,ci)=>`<button class="${PROD_CAT===c.id?"act":""}" onclick="setProdCat(${ci})">${esc(c.name)}</button>`).join("")}</div>',
'  <p class="muted" style="margin-bottom:10px">💡 Marca la casilla <b>🎨 Color cliente (*)</b> en los filamentos que cambian según el color elegido en la web.</p>',
'  ${list.map(p=>{',
'    const idx=DB.productos.indexOf(p);',
'    const hasDyn=p.dyn1||p.dyn2||p.dyn3||p.dyn4;',
'    return `<div class="card"><div class="row">',
'      <div style="min-width:0;flex:1;cursor:pointer" onclick="openProd(${idx})">',
'        <b>${esc(p.nombre)}</b> ${p.activo?"":"<span class=\'pill\'>Oculto</span>"} ${hasDyn?"<span class=\'pill ok\'>🎨 color dinámico</span>":""}',
'        <div class="muted">${esc(p.cat)}${p.cat2?" · "+esc(p.cat2):""} · Coste: ${eur(p.sCoste)} · Colores: ${esc(p.colores)}</div>',
'      </div>',
'      <div class="row" style="gap:6px">',
'        <b style="color:var(--pri-hi);font-size:15px">${eur(p.sTotal)}</b>',
'        <button class="sm" title="Kit Marketplace (Wallapop, Vinted, Milanuncios…)" onclick="openMarketplaceKit(${idx})">📣</button>',
'        <button class="sm" title="Duplicar" onclick="doAction(\'duplicateProduct\',{row:${p.row}},\'Duplicando…\')">📋</button>',
'        <button class="sm" onclick="openProd(${idx})">Editar</button>',
'        <button class="danger sm" title="Eliminar producto" onclick="delProd(${p.row})">✕</button>',
'        <input type="checkbox" title="Activo" ${p.activo?"checked":""} onchange="doAction(\'toggleProduct\',{row:${p.row},activo:this.checked},\'Cambiando visibilidad…\')">',
'      </div>',
'    </div></div>`;',
'  }).join("")}`;',
'}',
'function openCatsModal(){',
'  const rows=DB.categorias.map((c,i)=>`<div class="row" style="padding:8px 0;border-bottom:1px solid #EDF2EF">',
'    <div><b>${esc(c.name)}</b> <span class="muted">(${esc(c.id)})</span> ${c.activo?"":"<span class=\'pill\'>Oculta</span>"}</div>',
'    <div class="row" style="gap:5px"><button class="sm" onclick="openCatEdit(${i})">✏️</button><button class="danger sm" onclick="if(confirm(\'¿Eliminar categoría?\')){closeModal();doAction(\'deleteCategory\',{row:${c.row||0}},\'Borrando…\')}">✕</button></div>',
'  </div>`).join("")||"<p class=\'muted\'>Sin categorías.</p>";',
'  openModal("Categorías del catálogo",rows,`<button class="pri sm" onclick="openCatEdit(-1)">+ Nueva categoría</button><button onclick="closeModal()">Cerrar</button>`);',
'}',
'function openCatEdit(ci){',
'  const c=ci>=0?DB.categorias[ci]:{row:0,id:"",name:"",activo:true};',
'  const body=`<label class="lbl">Nombre visible *</label><input id="catnm" value="${esc(c.name)}" placeholder="Ej: Accesorios gaming">',
'    <label class="lbl">ID (vacío = auto)</label><input id="catid" value="${esc(c.id)}" placeholder="auto-desde-nombre">',
'    <label class="chk" style="margin-top:10px"><input type="checkbox" id="catact" ${c.activo?"checked":""}> Activa en la web</label>`;',
'  openModal(ci>=0?"Editar categoría":"Nueva categoría",body,`<button onclick="openCatsModal()">Volver</button><button class="pri" onclick="saveCat(${c.row||0})">Guardar</button>`);',
'}',
'function saveCat(row){',
'  const payload={row,id:val("catid"),name:val("catnm"),activo:chk("catact")};',
'  closeModal(); doAction("saveCategory",payload,"Guardando categoría…");',
'}',
'function openProd(idx){',
'  const p=idx>=0?DB.productos[idx]:{row:0,id:"",nombre:"",desc:"",cat:"decoracion",cat2:"",colores:"Blanco, Negro",tallas:"Único",fil1:"",dyn1:false,g1:"",fil2:"",dyn2:false,g2:"",fil3:"",dyn3:false,g3:"",fil4:"",dyn4:false,g4:"",minutos:"10",duracion:"1h 30min",mult:"2.2",badge:"",destacado:false,personalizable:false,activo:true};',
'  const catOpts=(v,allowEmpty)=>(allowEmpty?`<option value="">(ninguna)</option>`:"")+DB.categorias.map(c=>`<option value="${esc(c.id)}" ${c.id===v?"selected":""}>${esc(c.name)}</option>`).join("");',
'  const filOpts=(v)=>`<option value="">(sin filamento)</option>`+DB.stock.map(s=>`<option value="${esc(s.id)}" ${s.id===v?"selected":""}>${esc(s.id)} — ${esc(s.material)} ${esc(s.color)}</option>`).join("")+(v&&!DB.stock.some(s=>s.id===v)?`<option value="${esc(v)}" selected>${esc(v)}</option>`:"");',
'  const fRow=(n,fv,dv,gv)=>`<div class="filRow"><div class="grid2"><div><label class="lbl" style="margin-top:0">Filamento ${n}</label><select id="pf${n}">${filOpts(fv)}</select></div><div><label class="lbl" style="margin-top:0">Gramos (separados por ;)</label><input id="pg${n}" value="${esc(gv)}" placeholder="Ej: 45; 80; 120"></div></div><label class="chk" style="margin-top:7px;font-size:12px"><input type="checkbox" id="pd${n}" ${dv?"checked":""}> 🎨 Cambia según el color elegido por el cliente (añade *)</label></div>`;',
'  const body=`<div class="grid2">',
'    <div><label class="lbl">Nombre *</label><input id="pn" value="${esc(p.nombre)}"></div>',
'    <div><label class="lbl">ID (vacío = auto)</label><input id="pid" value="${esc(p.id)}" placeholder="auto-desde-nombre"></div>',
'  </div>',
'  <label class="lbl">Fotos del producto (se autonombran y convierten a .jpg automáticamente)</label>',
'  <div class="upRow"><input id="pimgPath" value="${p.id?"img/"+esc(p.id)+".jpg":""}" readonly style="background:#F7FAF8" placeholder="Se guardará como img/<ID>.jpg"><label class="upBtn">📷 Principal<input type="file" accept="image&#47;*" style="display:none" onchange="uploadImgToInput(this,\'pimgPath\',val(\'pid\')||val(\'pn\'),true,\'\')"></label></div>',
'  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">',
'    <label class="upBtn" style="font-size:11px;padding:5px 8px">➕ Foto 2 (-2.jpg)<input type="file" accept="image&#47;*" style="display:none" onchange="uploadImgToInput(this,\'\',val(\'pid\')||val(\'pn\'),true,\'-2\')"></label>',
'    <label class="upBtn" style="font-size:11px;padding:5px 8px">➕ Foto 3 (-3.jpg)<input type="file" accept="image&#47;*" style="display:none" onchange="uploadImgToInput(this,\'\',val(\'pid\')||val(\'pn\'),true,\'-3\')"></label>',
'    <label class="upBtn" style="font-size:11px;padding:5px 8px">➕ Foto 4 (-4.jpg)<input type="file" accept="image&#47;*" style="display:none" onchange="uploadImgToInput(this,\'\',val(\'pid\')||val(\'pn\'),true,\'-4\')"></label>',
'  </div>',
'  <label class="lbl">Descripción corta</label><textarea id="pdesc" rows="2">${esc(p.desc)}<\\/textarea>',
'  <div class="grid2">',
'    <div><label class="lbl">Categoría principal</label><select id="pc1">${catOpts(p.cat,false)}</select></div>',
'    <div><label class="lbl">Categoría secundaria</label><select id="pc2">${catOpts(p.cat2,true)}</select></div>',
'  </div>',
'  <div class="grid2">',
'    <div><label class="lbl">Colores en web (coma)</label><input id="pcol" value="${esc(p.colores)}" placeholder="Rojo, Blanco, Verde"></div>',
'    <div><label class="lbl">Tallas (; con dims)</label><input id="ptal" value="${esc(p.tallas)}" placeholder="S: 8 cm; M: 12 cm"></div>',
'  </div>',
'  <label class="lbl" style="margin-top:14px">Filamentos y gramajes</label>',
'  ${fRow(1,p.fil1,p.dyn1,p.g1)}${fRow(2,p.fil2,p.dyn2,p.g2)}${fRow(3,p.fil3,p.dyn3,p.g3)}${fRow(4,p.fil4,p.dyn4,p.g4)}',
'  <div class="grid3">',
'    <div><label class="lbl">Min. trabajo (;)</label><input id="pmin" value="${esc(p.minutos)}" placeholder="10; 15"></div>',
'    <div><label class="lbl">Duración impr. (;)</label><input id="pdur" value="${esc(p.duracion)}" placeholder="2h 10min"></div>',
'    <div><label class="lbl">Multiplicador (;)</label><input id="pmult" value="${esc(p.mult)}" placeholder="2.2"></div>',
'  </div>',
'  <label class="lbl">Etiqueta / Badge</label><input id="pbad" value="${esc(p.badge)}" placeholder="Ej: Nuevo, Top ventas">',
'  <div class="row" style="margin-top:12px;justify-content:flex-start;gap:16px">',
'    <label class="chk"><input type="checkbox" id="pact" ${p.activo?"checked":""}> Activo</label>',
'    <label class="chk"><input type="checkbox" id="pdes" ${p.destacado?"checked":""}> Destacado</label>',
'    <label class="chk"><input type="checkbox" id="pper" ${p.personalizable?"checked":""}> Personalizable</label>',
'  </div>`;',
'  const foot=`${p.row>=2?`<button class="danger sm" onclick="delProd(${p.row},true)">🗑️ Eliminar</button>`:""}${idx>=0?`<button class="sm" onclick="openMarketplaceKit(${idx})">📣 Kit Marketplace</button>`:""}${p.row>=2?`<button class="sm" onclick="closeModal();doAction(\'duplicateProduct\',{row:${p.row}},\'Duplicando…\')">📋 Duplicar</button>`:""}<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveProd(${p.row})">Guardar y recalcular</button>`;',
'  openModal(idx>=0?"Editar producto":"Nuevo producto",body,foot);',
'}',
'function delProd(row,fromModal){',
'  if(!confirm("¿Eliminar este producto definitivamente? (Si solo quieres ocultarlo, desmarca Activo)")) return;',
'  if(fromModal) closeModal();',
'  doAction("deleteProduct",{row},"Eliminando producto…");',
'}',
'function saveProd(row){',
'  const payload={row,id:val("pid"),nombre:val("pn"),desc:val("pdesc"),cat:val("pc1"),cat2:val("pc2"),colores:val("pcol"),tallas:val("ptal"),',
'    fil1:val("pf1"),dyn1:chk("pd1"),g1:val("pg1"),fil2:val("pf2"),dyn2:chk("pd2"),g2:val("pg2"),',
'    fil3:val("pf3"),dyn3:chk("pd3"),g3:val("pg3"),fil4:val("pf4"),dyn4:chk("pd4"),g4:val("pg4"),',
'    minutos:val("pmin"),duracion:val("pdur"),mult:val("pmult"),badge:val("pbad"),',
'    activo:chk("pact"),destacado:chk("pdes"),personalizable:chk("pper")};',
'  closeModal();',
'  doAction("saveProduct",payload,"Guardando producto…");',
'}',
'',
'/* === 3B. KIT MULTI-MARKETPLACE (AUTORRELLENO Y COPIA EN 1 CLIC) === */',
'let MK_STATE={idx:-1,plat:"wallapop",sizeIdx:0};',
'const MK_PLATS={',
'  wallapop:{name:"Wallapop",icon:"🟢",feePct:0,feeFix:0,maxTitle:50,note:"0% comisión vendedor · Ideal recogida local y envíos Wallapop",url:["https:","","es.wallapop.com","app","catalog","upload"].join("/")},',
'  vinted:{name:"Vinted",icon:"🔵",feePct:0,feeFix:0,maxTitle:100,note:"0% comisión vendedor · La comisión la paga el comprador",url:["https:","","www.vinted.es","items","new"].join("/")},',
'  milanuncios:{name:"Milanuncios",icon:"🟡",feePct:0,feeFix:0,maxTitle:80,note:"0% comisión · Buen tráfico local y búsquedas en Google",url:["https:","","www.milanuncios.com","publicar-anuncios-gratis",""].join("/")},',
'  etsy:{name:"Etsy",icon:"🟠",feePct:12,feeFix:0.20,maxTitle:140,note:"~12% comisiones + 0,20 € por publicación (precio ajustado auto)",url:["https:","","www.etsy.com","your","shops","me","tools","listings","create"].join("/")},',
'  ebay:{name:"eBay",icon:"🟣",feePct:11,feeFix:0.35,maxTitle:80,note:"~11% + 0,35 € comisión orientativa (ajusta si tienes plan)",url:["https:","","www.ebay.es","sl","sell"].join("/")}',
'};',
'function copyTextSafe(txt,label){',
'  const ok=()=>toast("ok","✅ "+(label||"Copiado al portapapeles"),2200);',
'  if(navigator&&navigator.clipboard&&navigator.clipboard.writeText){',
'    navigator.clipboard.writeText(txt).then(ok).catch(()=>fallbackCopy(txt,ok));',
'  } else { fallbackCopy(txt,ok); }',
'}',
'function fallbackCopy(txt,onOk){',
'  try{',
'    const ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";',
'    document.body.appendChild(ta);ta.select();document.execCommand("copy");document.body.removeChild(ta);',
'    onOk();',
'  }catch(_){toast("err","No se pudo copiar automático. Selecciona el texto y pulsa Ctrl+C.",4000);}',
'}',
'function downloadTextFile(filename,content,mime){',
'  const blob=new Blob([content],{type:mime||"text/plain;charset=utf-8;"});',
'  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);',
'}',
'function parseProdSizesClient(p){',
'  const raw=String(p.tallas||"").trim();',
'  const parts=raw?raw.split(";").map(x=>x.trim()).filter(Boolean):["Único"];',
'  const prices=[Number(p.sTotal)||0,Number(p.mTotal)||0,Number(p.lTotal)||0];',
'  return parts.map((s,i)=>{',
'    const ci=s.indexOf(":");',
'    const label=ci>=0?s.slice(0,ci).trim():s;',
'    const dims=ci>=0?s.slice(ci+1).trim():"";',
'    const pvp=prices[i]||prices[0]||0;',
'    return {label,dims,pvp};',
'  });',
'}',
'function getProdMaterialsClient(p){',
'  const ids=[p.fil1,p.fil2,p.fil3,p.fil4].filter(Boolean);',
'  const mats=[];',
'  ids.forEach(id=>{',
'    const s=(DB.stock||[]).find(x=>x.id===id);',
'    const m=s&&s.material?s.material:(id.split("-")[0]||"");',
'    if(m&&mats.indexOf(m)<0) mats.push(m);',
'  });',
'  return mats.length?mats.join(" / "):"PLA de alta calidad";',
'}',
'function openMarketplaceKit(idx){',
'  const p=(DB.productos||[])[idx]; if(!p) return;',
'  MK_STATE={idx,plat:"wallapop",sizeIdx:0};',
'  const sizes=parseProdSizesClient(p);',
'  const defZona=(DB.empresa&&DB.empresa.direccion&&DB.empresa.direccion!=="TU_DIRECCION_AQUI")?DB.empresa.direccion:"";',
'  const webBase=DB.empresa&&DB.empresa.web?DB.empresa.web.replace(/^https?:/i,"").replace(/^\\/+|\\/+$/g,""):"";',
'  const imgUrl=(IMG_CACHE&&IMG_CACHE[p.id+".jpg"])?IMG_CACHE[p.id+".jpg"].url:(webBase?["https:","",webBase,"img",encodeURIComponent(p.id+".jpg")].join("/"):"");',
'  const platBtns=Object.keys(MK_PLATS).map(k=>{',
'    const m=MK_PLATS[k];',
'    return `<button type="button" id="mkBtn_${k}" class="sm ${k==="wallapop"?"act":""}" onclick="setMkPlatform(\'${k}\')">${m.icon} ${m.name}</button>`;',
'  }).join("");',
'  const body=`<div class="infoNote">📣 Se rellena solo con los datos reales de <b>${esc(p.nombre)}</b>. Elige plataforma, ajusta si quieres y copia en 1 clic (sin riesgo de baneo por bots).</div>',
'  <div class="subTabs" style="margin-bottom:10px">${platBtns}</div>',
'  <div class="grid3">',
'    <div><label class="lbl">Talla / versión</label><select id="mkSize" onchange="MK_STATE.sizeIdx=parseInt(this.value,10)||0;refreshMkKit()">${sizes.map((s,i)=>`<option value="${i}">${esc(s.label)}${s.dims?" ("+esc(s.dims)+")":""} · ${eur(s.pvp)}</option>`).join("")}</select></div>',
'    <div><label class="lbl">Comisión %</label><input id="mkFee" type="number" step="0.5" min="0" max="50" value="0" oninput="refreshMkKit(true)"></div>',
'    <div><label class="lbl">Extra envío (€)</label><input id="mkShip" type="number" step="0.5" min="0" value="0" oninput="refreshMkKit(true)"></div>',
'  </div>',
'  <div class="grid2" style="margin-top:4px">',
'    <div><label class="lbl">Precio recomendado (€)</label><div class="upRow"><input id="mkPrice" type="number" step="0.1"><button type="button" class="sm" onclick="copyMkField(\'mkPrice\',\'Precio copiado\')">📋</button></div><div id="mkPriceNote" class="muted" style="font-size:11px;margin-top:2px"></div></div>',
'    <div><label class="lbl">Zona / recogida (opc.)</label><input id="mkZona" value="${esc(defZona)}" placeholder="Ej: Madrid centro / entrega en mano" oninput="refreshMkKit(true)"></div>',
'  </div>',
'  <div class="row" style="margin-top:10px"><label class="lbl" style="margin:0">Título optimizado <span id="mkTitleLen" class="muted"></span></label><button type="button" class="sm" onclick="copyMkField(\'mkTitle\',\'Título copiado\')">📋 Copiar título</button></div>',
'  <input id="mkTitle" oninput="updateMkTitleLen()">',
'  <div class="row" style="margin-top:10px"><label class="lbl" style="margin:0">Descripción lista para pegar</label><button type="button" class="sm" onclick="copyMkField(\'mkDesc\',\'Descripción copiada\')">📋 Copiar descripción</button></div>',
'  <textarea id="mkDesc" rows="9"><\\/textarea>',
'  <div class="row" style="margin-top:10px"><label class="lbl" style="margin:0">Etiquetas / Hashtags</label><button type="button" class="sm" onclick="copyMkField(\'mkTags\',\'Etiquetas copiadas\')">📋 Copiar etiquetas</button></div>',
'  <input id="mkTags">',
'  <div class="card" style="background:#F7FAF8;margin-top:12px;margin-bottom:0">',
'    <div class="row">',
'      <div style="display:flex;align-items:center;gap:10px;min-width:0">',
'        ${imgUrl?`<img src="${esc(imgUrl)}" alt="" style="width:56px;height:56px;object-fit:contain;background:#fff;border:1px solid var(--bdr);border-radius:8px;flex:0 0 auto" onerror="this.style.display=\'none\'">`:""}',
'        <div style="min-width:0"><b style="font-size:12.5px">📷 Foto del producto: <code>img/${esc(p.id)}.jpg</code></b><div class="muted" style="font-size:11px">Descárgala o ábrela para arrastrarla al anuncio.</div></div>',
'      </div>',
'      <div class="row" style="gap:6px">',
'        ${imgUrl?`<a href="${esc(imgUrl)}" target="_blank" rel="noopener" style="font-size:12px;padding:6px 10px;border:1px solid var(--bdr);border-radius:7px;background:#fff;text-decoration:none;font-weight:700;color:var(--dark)">🖼️ Abrir foto ↗</a>`:""}',
'        <a id="mkOpenPlat" href="${esc(MK_PLATS.wallapop.url)}" target="_blank" rel="noopener" style="font-size:12px;padding:6px 10px;border-radius:7px;background:var(--dark);color:#fff;text-decoration:none;font-weight:700">Ir a Wallapop ↗</a>',
'      </div>',
'    </div>',
'  </div>`;',
'  const foot=`<button class="sm" onclick="downloadMkTxt()">⬇️ Ficha .TXT</button><button class="sm" onclick="downloadMkJson()">⬇️ JSON autorrelleno</button><button class="pri" onclick="copyMkAll()">📋 Copiar TODO</button><button onclick="closeModal()">Cerrar</button>`;',
'  openModal("📣 Kit Marketplace · "+p.nombre,body,foot,true);',
'  refreshMkKit(false);',
'}',
'function setMkPlatform(k){',
'  MK_STATE.plat=k;',
'  Object.keys(MK_PLATS).forEach(x=>{',
'    const b=document.getElementById("mkBtn_"+x);',
'    if(b) b.classList.toggle("act",x===k);',
'  });',
'  refreshMkKit(false);',
'}',
'function updateMkTitleLen(){',
'  const m=MK_PLATS[MK_STATE.plat]||MK_PLATS.wallapop;',
'  const t=document.getElementById("mkTitle");',
'  const el=document.getElementById("mkTitleLen");',
'  if(t&&el){',
'    const n=t.value.length;',
'    el.innerHTML=`(${n}/${m.maxTitle} car.${n>m.maxTitle?" · ⚠️ largo":""})`;',
'    el.style.color=n>m.maxTitle?"var(--err)":"var(--mut)";',
'  }',
'}',
'function refreshMkKit(keepFee){',
'  const p=(DB.productos||[])[MK_STATE.idx]; if(!p) return;',
'  const m=MK_PLATS[MK_STATE.plat]||MK_PLATS.wallapop;',
'  const sizes=parseProdSizesClient(p);',
'  const sz=sizes[MK_STATE.sizeIdx]||sizes[0]||{label:"Único",dims:"",pvp:0};',
'  const feeEl=document.getElementById("mkFee");',
'  if(!keepFee&&feeEl) feeEl.value=m.feePct;',
'  const feePct=Math.max(0,Math.min(50,parseFloat(feeEl?feeEl.value:m.feePct)||0));',
'  const ship=Math.max(0,parseFloat(val("mkShip"))||0);',
'  const baseWeb=Number(sz.pvp)||0;',
'  const rawPrice=(baseWeb+ship+(feePct>0?m.feeFix:0))/(1-(feePct/100));',
'  const recPrice=feePct>0||ship>0?Math.ceil(rawPrice*2)/2:baseWeb;',
'  const netRec=recPrice*(1-feePct/100)-(feePct>0?m.feeFix:0)-ship;',
'  const pEl=document.getElementById("mkPrice");',
'  if(pEl) pEl.value=recPrice.toFixed(2);',
'  const pn=document.getElementById("mkPriceNote");',
'  if(pn) pn.textContent=m.note+" · PVP web: "+eur(baseWeb)+" · Recibes ~"+eur(Math.max(0,netRec));',
'  const linkEl=document.getElementById("mkOpenPlat");',
'  if(linkEl){linkEl.href=m.url;linkEl.textContent="Ir a "+m.name+" ↗";}',
'',
'  const catObj=(DB.categorias||[]).find(c=>c.id===p.cat);',
'  const catName=catObj?catObj.name:(p.cat||"decoración");',
'  const mat=getProdMaterialsClient(p);',
'  const cols=String(p.colores||"Único").trim();',
'  const hasMultiCols=cols.indexOf(",")>=0;',
'  const multiSizes=sizes.length>1;',
'  const zona=val("mkZona");',
'  const brand=(DB.empresa&&DB.empresa.nombre)||"Estudio Terra";',
'  const web=(DB.empresa&&DB.empresa.web)||"";',
'',
'  let title=p.nombre;',
'  if(MK_STATE.plat==="wallapop"){',
'    title=(p.nombre+(p.personalizable?" personalizable":"")+" 3D").slice(0,m.maxTitle);',
'  } else if(MK_STATE.plat==="vinted"){',
'    title=(p.nombre+" · Impresión 3D"+(p.personalizable?" personalizable":"")+" "+catName).slice(0,m.maxTitle);',
'  } else if(MK_STATE.plat==="milanuncios"){',
'    title=(p.nombre+" hecho en 3D"+(sz.dims?" ("+sz.dims+")":"")+(p.personalizable?" · Personalizable":"")).slice(0,m.maxTitle);',
'  } else if(MK_STATE.plat==="etsy"){',
'    title=(p.nombre+" | "+catName+" impreso en 3D | Regalo original"+(p.personalizable?" personalizado":"")+" hecho bajo demanda").slice(0,m.maxTitle);',
'  } else {',
'    title=(p.nombre+" Impresión 3D "+mat+(sz.dims?" "+sz.dims:"")+" Nuevo").slice(0,m.maxTitle);',
'  }',
'  document.getElementById("mkTitle").value=title;',
'  updateMkTitleLen();',
'',
'  const descLines=[];',
'  descLines.push(p.nombre+(sz.label&&sz.label!=="Único"?" — Talla "+sz.label:"")+(sz.dims?" ("+sz.dims+")":""));',
'  if(p.desc) descLines.push("",p.desc);',
'  descLines.push("","✨ Detalles:");',
'  descLines.push("• Fabricado bajo demanda en impresión 3D ("+mat+").");',
'  if(sz.dims) descLines.push("• Medidas: "+sz.dims+".");',
'  if(multiSizes) descLines.push("• Otras tallas disponibles: "+sizes.map(s=>s.label+(s.dims?" ("+s.dims+")":"")+": "+eur(s.pvp)).join(" · ")+".");',
'  descLines.push("• "+(hasMultiCols?"Colores a elegir: ":"Color: ")+cols+".");',
'  if(p.personalizable) descLines.push("• Personalizable (escríbeme con tu idea, nombre o color).");',
'  descLines.push("• Ideal para regalo original y decoración.");',
'  if(MK_STATE.plat==="wallapop"||MK_STATE.plat==="milanuncios"){',
'    descLines.push("","📦 Envíos rápidos o entrega en mano"+(zona?" ("+zona+")":"")+".");',
'    descLines.push("💬 Pregúntame sin compromiso por colores, packs con descuento o diseños a medida.");',
'  } else if(MK_STATE.plat==="vinted"){',
'    descLines.push("","📦 Nuevo, hecho bajo demanda y bien protegido para el envío.");',
'    descLines.push("🎁 Pregunta por packs o descuentos si te llevas varias piezas.");',
'  } else {',
'    descLines.push("","📦 Preparado y revisado a mano antes de enviar.");',
'    descLines.push("🌿 Cada pieza puede presentar ligeras marcas propias de la fabricación 3D artesanal.");',
'  }',
'  if(MK_STATE.plat==="milanuncios"&&web) descLines.push("","🌐 Más catálogo en: "+brand+" ("+web+")");',
'  else descLines.push("","— "+brand);',
'  document.getElementById("mkDesc").value=descLines.join("\\n");',
'',
'  const baseWords=[p.nombre,catName,"impresion 3d","regalo original","hecho a mano","decoracion 3d","personalizado",mat.toLowerCase(),"artesanal","regalo unico","diseño 3d"];',
'  if(p.cat2) baseWords.push(p.cat2);',
'  if(p.badge) baseWords.push(p.badge);',
'  const cleanWords=[];',
'  baseWords.forEach(w=>{',
'    const cw=String(w||"").trim().toLowerCase();',
'    if(cw&&cleanWords.indexOf(cw)<0) cleanWords.push(cw);',
'  });',
'  const tagsStr=(MK_STATE.plat==="etsy"||MK_STATE.plat==="ebay")',
'    ?cleanWords.slice(0,13).map(w=>w.slice(0,20)).join(", ")',
'    :cleanWords.slice(0,10).map(w=>"#"+slugClient(w).replace(/-/g,"")).filter(w=>w.length>2).join(" ");',
'  document.getElementById("mkTags").value=tagsStr;',
'}',
'function copyMkField(id,label){',
'  const el=document.getElementById(id);',
'  if(el) copyTextSafe(el.value,label);',
'}',
'function copyMkAll(){',
'  const m=MK_PLATS[MK_STATE.plat]||MK_PLATS.wallapop;',
'  const full=val("mkTitle")+"\\nPrecio: "+val("mkPrice")+" € ("+m.name+")\\n\\n"+document.getElementById("mkDesc").value+"\\n\\n"+val("mkTags");',
'  copyTextSafe(full,"Ficha completa copiada ("+m.name+")");',
'}',
'function downloadMkTxt(){',
'  const p=(DB.productos||[])[MK_STATE.idx]; if(!p) return;',
'  const m=MK_PLATS[MK_STATE.plat]||MK_PLATS.wallapop;',
'  const txt="PLATAFORMA: "+m.name+"\\nID: "+p.id+"\\nFOTO: img/"+p.id+".jpg\\nPRECIO: "+val("mkPrice")+" €\\n\\nTÍTULO:\\n"+val("mkTitle")+"\\n\\nDESCRIPCIÓN:\\n"+document.getElementById("mkDesc").value+"\\n\\nETIQUETAS:\\n"+val("mkTags")+"\\n";',
'  downloadTextFile("anuncio-"+MK_STATE.plat+"-"+slugClient(p.id||p.nombre)+".txt",txt);',
'}',
'function downloadMkJson(){',
'  const p=(DB.productos||[])[MK_STATE.idx]; if(!p) return;',
'  const data={',
'    plataforma:MK_STATE.plat, id:p.id, nombre:p.nombre, foto:"img/"+p.id+".jpg",',
'    precio:parseFloat(val("mkPrice"))||0, titulo:val("mkTitle"),',
'    descripcion:document.getElementById("mkDesc").value, etiquetas:val("mkTags"),',
'    categoria:p.cat, colores:p.colores, tallas:p.tallas',
'  };',
'  downloadTextFile("kit-"+MK_STATE.plat+"-"+slugClient(p.id||p.nombre)+".json",JSON.stringify(data,null,2),"application/json;charset=utf-8;");',
'}',

'/* === 4. PACKS (VERTICALES ILIMITADOS) === */',
'let EDIT_PACK_ITEMS=[];',
'function viewPacks(){',
'  return `<div class="topBar"><h1>Packs (${DB.packs.length})</h1><div class="topActs">',
'    <button class="sm" onclick="doAction(\'syncPacks\',{},\'Publicando packs…\')">📤 Publicar packs</button>',
'    <button class="pri sm" onclick="openPack(-1)">+ Nuevo pack</button>',
'  </div></div>',
'  <p class="muted" style="margin-bottom:10px">Añade 2, 5, 10 o los productos que quieras por pack. Se guardan en formato vertical limpio en la hoja <b>Packs</b>.</p>',
'  ${DB.packs.length?DB.packs.map((pk,i)=>{',
'    const margen=pk.precioFinal-pk.coste;',
'    return `<div class="card">',
'      <div class="row"><div><b>${esc(pk.nombre)}</b> <span class="pill ok">-${pk.descuento}%</span> ${pk.activo?"":"<span class=\'pill\'>Oculto</span>"}</div>',
'        <div class="row" style="gap:6px"><b style="color:var(--pri-hi);font-size:16px">${eur(pk.precioFinal)}</b><button class="sm" onclick="openPack(${i})">Editar</button><button class="danger sm" title="Eliminar pack" onclick="delPackIdx(${i})">✕</button></div></div>',
'      <div class="muted" style="margin:4px 0 8px">${esc(pk.descripcion)}</div>',
'      <div style="font-size:12.5px;background:#F7FAF8;padding:8px 10px;border-radius:8px">${pk.items.map(it=>`• <b>${it.cantidad}×</b> ${esc(it.id)} <span class="muted">(${esc(it.talla)})</span>`).join("<br>")}</div>',
'      <div class="muted" style="margin-top:8px">Coste piezas: ${eur(pk.coste)} · Sin dto: ${eur(pk.sinDto)} · <b style="color:${margen>=0?"var(--pri-hi)":"var(--err)"}">Margen bruto: ${eur(margen)}</b></div>',
'    </div>`;',
'  }).join(""):"<div class=\'card muted\'>Aún no hay packs creados.</div>"}`;',
'}',
'let EDIT_PACK_ORIG_ID="";',
'function delPackIdx(i){const pk=DB.packs[i];if(!pk)return;if(!confirm("¿Eliminar el pack \\""+pk.nombre+"\\"?"))return;doAction("deletePack",{id:pk.id},"Eliminando pack…");}',
'function setProdCat(ci){const c=DB.categorias[ci];PROD_CAT=c?c.id:"";render();}',
'function openPack(idx){',
'  const pk=idx>=0?DB.packs[idx]:{id:"",nombre:"",descuento:10,descripcion:"",activo:true,items:[{id:DB.productos[0]?DB.productos[0].id:"",cantidad:1,talla:"S"}]};',
'  EDIT_PACK_ORIG_ID=idx>=0?pk.id:"";',
'  EDIT_PACK_ITEMS=pk.items.map(x=>({id:x.id,cantidad:x.cantidad,talla:x.talla||"S"}));',
'  const body=`<div class="grid2">',
'    <div><label class="lbl">Nombre del pack *</label><input id="pkn" value="${esc(pk.nombre)}"></div>',
'    <div><label class="lbl">Descuento (%)</label><input id="pkd" type="number" min="0" max="90" value="${pk.descuento}"></div>',
'  </div>',
'  <label class="lbl">ID pack (vacío = auto)</label><input id="pkid" value="${esc(pk.id)}">',
'  <label class="lbl">Descripción</label><textarea id="pkdesc" rows="2">${esc(pk.descripcion)}<\\/textarea>',
'  <label class="chk" style="margin-top:10px"><input type="checkbox" id="pkact" ${pk.activo?"checked":""}> Activo en la web</label>',
'  <div class="row" style="margin-top:14px"><label class="lbl" style="margin:0">Productos del pack (sin límite)</label><button type="button" class="sm" onclick="addPackRow()">+ Añadir producto</button></div>',
'  <div id="pkRows" style="margin-top:8px"></div>`;',
'  const foot=`${idx>=0?`<button class="danger sm" onclick="delPack()">Eliminar</button>`:""}<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="savePack()">Guardar pack</button>`;',
'  openModal(idx>=0?"Editar pack":"Nuevo pack",body,foot);',
'  renderPackRows();',
'}',
'function renderPackRows(){',
'  const opts=(sel)=>DB.productos.map(p=>`<option value="${esc(p.id)}" ${p.id===sel?"selected":""}>${esc(p.nombre)} (${esc(p.id)})</option>`).join("")+(sel&&!DB.productos.some(p=>p.id===sel)?`<option value="${esc(sel)}" selected>${esc(sel)}</option>`:"");',
'  document.getElementById("pkRows").innerHTML=EDIT_PACK_ITEMS.map((it,i)=>`<div class="pkItemRow">',
'    <select onchange="EDIT_PACK_ITEMS[${i}].id=this.value">${opts(it.id)}</select>',
'    <input type="number" min="1" value="${it.cantidad}" onchange="EDIT_PACK_ITEMS[${i}].cantidad=parseInt(this.value,10)||1" title="Cantidad">',
'    <select onchange="EDIT_PACK_ITEMS[${i}].talla=this.value">${["S","M","L","Único"].map(t=>`<option ${t===it.talla?"selected":""}>${t}</option>`).join("")}</select>',
'    <button type="button" class="danger sm" onclick="EDIT_PACK_ITEMS.splice(${i},1);renderPackRows()">✕</button>',
'  </div>`).join("");',
'}',
'function addPackRow(){EDIT_PACK_ITEMS.push({id:DB.productos[0]?DB.productos[0].id:"",cantidad:1,talla:"S"});renderPackRows();}',
'function savePack(){',
'  const payload={origId:EDIT_PACK_ORIG_ID,id:val("pkid"),nombre:val("pkn"),descuento:val("pkd"),descripcion:val("pkdesc"),activo:chk("pkact"),items:EDIT_PACK_ITEMS};',
'  closeModal(); doAction("savePack",payload,"Guardando pack…");',
'}',
'function delPack(){if(!confirm("¿Eliminar este pack?"))return;closeModal();doAction("deletePack",{id:EDIT_PACK_ORIG_ID},"Eliminando pack…");}',

'/* === 4B. TALLER 3D (COLA FILAMENTO + MERMAS + CALCULADORA) === */',
'function viewTaller(){',
'  const tq=DB.tallerQueue||{pedidosPend:0,totalMin:0,filamentos:[]};',
'  const faltan=tq.filamentos.filter(f=>f.faltaG>0).length;',
'  const mermas=DB.mermas||[];',
'  const totMermaG=mermas.reduce((a,x)=>a+x.gramos,0);',
'  const totMermaE=mermas.reduce((a,x)=>a+x.coste,0);',
'  let inner="";',
'  if(TALLER_TAB==="cola"){',
'    inner=`<div class="kpis">',
'      <div class="kpi"><small>Pedidos sin descontar</small><b>${tq.pedidosPend}</b></div>',
'      <div class="kpi"><small>Tiempo total cola</small><b>${fmtMin(tq.totalMin)}</b></div>',
'      <div class="kpi ${faltan>0?"err":""}"><small>Colores con falta</small><b>${faltan}</b></div>',
'    </div>',
'    <div class="card"><div class="cardHd"><h3>🧵 Filamento real necesario vs disponible</h3><button class="sm" onclick="go(\'stock\')">Ver stock</button></div>',
'      ${tq.filamentos.length?tq.filamentos.map(f=>{',
'        const ok=f.faltaG===0&&f.matched;',
'        return `<div style="padding:10px 0;border-bottom:1px solid #EDF2EF">',
'          <div class="row">',
'            <div><b>${esc(f.label)}</b> ${f.stockId?`<span class="muted">(${esc(f.stockId)})</span>`:"<span class=\'pill warn\'>sin bobina en stock</span>"}<div class="muted">Pedidos: ${esc(f.pedidos.join(", "))}</div></div>',
'            <div class="r">Necesitas <b>${f.gramosNec} g</b> · Tienes <b>${f.gramosDisp} g</b><br>${ok?"<span class=\'pill ok\'>✅ Suficiente</span>":`<span class="pill err">⚠️ Faltan ${f.faltaG} g</span>`}</div>',
'          </div>',
'        </div>`;',
'      }).join(""):"<p class=\'muted\'>🎉 No hay pedidos pendientes de descontar stock.</p>"}',
'    </div>`;',
'  } else if(TALLER_TAB==="mermas"){',
'    inner=`<div class="kpis">',
'      <div class="kpi warn"><small>Filamento perdido</small><b>${totMermaG} g</b></div>',
'      <div class="kpi warn"><small>Coste aprox. mermas</small><b>${eur(totMermaE)}</b></div>',
'      <div class="kpi"><small>Registros</small><b>${mermas.length}</b></div>',
'    </div>',
'    <div class="card"><div class="cardHd"><h3>⚠️ Impresiones fallidas / mermas</h3><button class="pri sm" onclick="openMerma(\'\')">+ Registrar merma</button></div>',
'      <div class="tblWrap"><table><thead><tr><th>Fecha</th><th>Filamento</th><th class="r">Gramos</th><th class="r">Coste</th><th>Motivo</th><th>Pedido</th><th></th></tr></thead>',
'      <tbody>${mermas.length?mermas.map(m=>`<tr><td>${esc(m.fecha)}</td><td><b>${esc(m.filamento)}</b></td><td class="r" style="color:var(--warn)">-${m.gramos} g</td><td class="r">${eur(m.coste)}</td><td>${esc(m.motivo)}</td><td>${esc(m.pedido||"—")}</td><td class="r">${m.row>=2?`<button class="danger sm" title="Eliminar merma" onclick="if(confirm(\'¿Eliminar este registro de merma?\'))doAction(\'deleteMerma\',{row:${m.row}},\'Eliminando merma…\')">✕</button>`:""}</td></tr>`).join(""):"<tr><td colspan=\'7\' class=\'muted\'>Sin mermas registradas. ¡Ojalá siga así!</td></tr>"}</tbody></table></div>',
'    </div>`;',
'  } else {',
'    const cfg=DB.config;',
'    const fOpts=DB.stock.map(s=>`<option value="${s.precioKg||18}">${esc(s.id)} — ${esc(s.material)} ${esc(s.color)} (${eur(s.precioKg)}/kg)</option>`).join("")||`<option value="18">PLA estándar (18,00 €/kg)</option>`;',
'    inner=`<div class="card"><div class="cardHd"><h3>🧮 Calculadora rápida de presupuestos</h3><span class="pill">Usa tu Config real</span></div>',
'      <div class="grid2">',
'        <div><label class="lbl">Filamento</label><select id="qcFil" onchange="runQuickCalc()">${fOpts}</select></div>',
'        <div><label class="lbl">Gramos estimados (con soportes)</label><input id="qcG" type="number" value="85" oninput="runQuickCalc()"></div>',
'      </div>',
'      <div class="grid3">',
'        <div><label class="lbl">Min. diseño / mano obra</label><input id="qcMin" type="number" value="25" oninput="runQuickCalc()"></div>',
'        <div><label class="lbl">Coste extra (€)</label><input id="qcExt" type="number" step="0.1" value="0" oninput="runQuickCalc()"></div>',
'        <div><label class="lbl">Multiplicador margen</label><input id="qcMult" type="number" step="0.1" value="2.2" oninput="runQuickCalc()"></div>',
'      </div>',
'      <div id="qcOut" style="margin-top:14px;background:var(--soft);border:1px solid #A7F3D0;border-radius:12px;padding:16px"></div>',
'      <p class="muted" style="margin-top:8px">Tarifa actual: ${eur(cfg.costoHora)}/h · Embalaje: ${eur(cfg.embalaje)} · IRPF: ${Math.round(cfg.bufferIRPF*100)}% · IVA: ${Math.round(cfg.ivaRate*100)}% · Redondeo: ${esc(cfg.redondeo)}</p>',
'    </div>`;',
'  }',
'  return `<div class="topBar"><h1>Taller 3D</h1><button class="sm" onclick="openMerma(\'\')">⚠️ Apuntar fallo</button></div>',
'  <div class="subTabs">',
'    <button class="${TALLER_TAB==="cola"?"act":""}" onclick="TALLER_TAB=\'cola\';render()">🧵 Demanda de cola ${faltan?`(${faltan} ⚠️)`:""}</button>',
'    <button class="${TALLER_TAB==="mermas"?"act":""}" onclick="TALLER_TAB=\'mermas\';render()">⚠️ Mermas (${mermas.length})</button>',
'    <button class="${TALLER_TAB==="calc"?"act":""}" onclick="TALLER_TAB=\'calc\';render()">🧮 Calculadora presupuesto</button>',
'  </div>${inner}`;',
'}',
'function runQuickCalc(){',
'  const out=document.getElementById("qcOut"); if(!out) return;',
'  const cfg=DB.config;',
'  const pKg=parseFloat(val("qcFil"))||18, g=parseFloat(val("qcG"))||0, min=parseFloat(val("qcMin"))||0;',
'  const ext=parseFloat(val("qcExt"))||0, mult=parseFloat(val("qcMult"))||2;',
'  const mat=(g/1000)*pKg, mano=(min/60)*cfg.costoHora, emb=cfg.embalaje;',
'  const coste=mat+mano+emb+ext;',
'  const base=(coste*mult)/(1-(cfg.bufferIRPF||0));',
'  const pvpRaw=base*(1+(cfg.ivaRate||0.21));',
'  let pvp=pvpRaw;',
'  const m=String(cfg.redondeo||"").toLowerCase();',
'  if(m===".50 / .90"){const e=Math.floor(pvpRaw),d=pvpRaw-e;pvp=d<=0.10&&e>=1?e-0.10:(d<=0.50?e+0.50:e+0.90);}',
'  else if(m===".90") pvp=Math.floor(pvpRaw)+0.90;',
'  else if(m===".50") pvp=Math.ceil(pvpRaw*2)/2;',
'  else if(m==="entero") pvp=Math.max(1,Math.ceil(pvpRaw));',
'  const beneficio=base-coste;',
'  out.innerHTML=`<div class="row"><div><div class="muted">Material: ${eur(mat)} · Trabajo: ${eur(mano)} · Embalaje: ${eur(emb)}${ext?" · Extra: "+eur(ext):""}</div><b>Coste total: ${eur(coste)}</b> · Beneficio antes IRPF: <b style="color:var(--pri-hi)">${eur(beneficio)}</b></div>',
'    <div class="r"><small class="muted" style="display:block;font-weight:700">PVP RECOMENDADO (IVA inc.)</small><b style="font-size:28px;color:var(--pri-hi)">${eur(pvp)}</b></div></div>`;',
'}',
'function openMerma(preFilId){',
'  const fOpts=DB.stock.map(s=>`<option value="${esc(s.id)}" ${s.id===preFilId?"selected":""}>${esc(s.id)} — ${esc(s.material)} ${esc(s.color)} (${Math.round(s.gramos)} g)</option>`).join("");',
'  const body=`<label class="lbl">Filamento *</label><select id="mfil">${fOpts}</select>',
'  <div class="grid2"><div><label class="lbl">Gramos perdidos *</label><input id="mg" type="number" min="1" placeholder="Ej: 45"></div>',
'    <div><label class="lbl">Pedido relacionado (opc.)</label><input id="mped" placeholder="Ej: ET-1024"></div></div>',
'  <label class="lbl">Motivo / pieza</label><input id="mmot" placeholder="Ej: Se despegó de la cama, spaghetti, purga…">',
'  <label class="chk" style="margin-top:10px"><input type="checkbox" id="mgas" checked> Apuntar también su coste en la hoja Gastos</label>`;',
'  openModal("Registrar merma / fallo 3D",body,`<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveMerma()">Restar stock y guardar</button>`);',
'}',
'function saveMerma(){',
'  const payload={filId:val("mfil"),gramos:val("mg"),pedido:val("mped"),motivo:val("mmot"),registrarGasto:chk("mgas")};',
'  closeModal(); doAction("logMerma",payload,"Registrando merma…");',
'}',

'/* === 5. STOCK FILAMENTO E INVENTARIO === */',
'let LAST_AUDIT=null;',
'function viewStock(){',
'  const al=DB.config.stockAlerta;',
'  const invs=DB.inventarios||[];',
'  const totG=DB.stock.reduce((a,s)=>a+Math.max(0,Number(s.gramos)||0),0);',
'  const totVal=DB.stock.reduce((a,s)=>a+Math.max(0,Number(s.gramos)||0)/1000*(Number(s.precioKg)||0),0);',
'  const bajos=DB.stock.filter(s=>s.gramos<=al).length;',
'  let bodyHtml="";',
'  if(STOCK_TAB==="informes"){',
'    bodyHtml=`<div class="card"><div class="cardHd"><h3>📋 Historial de inventarios (${invs.length})</h3><button class="pri sm" onclick="openStockAudit()">📋 Nuevo recuento</button></div>',
'      ${invs.length?invs.map((inv,idx)=>{',
'        const cls=inv.diffG===0?"ok":(inv.diffG<0?"err":"info");',
'        const sign=inv.diffG>0?"+":"";',
'        return `<div class="row" style="padding:10px 0;border-bottom:1px solid #EDF2EF">',
'          <div><b>${esc(inv.id)}</b> <span class="muted">${esc(inv.fecha)}</span> <span class="pill ${cls}">${sign}${inv.diffG} g (${inv.impactoEur>=0?"+":""}${eur(inv.impactoEur)})</span>',
'          <div class="muted">${inv.totalBobinas} bobinas · ${inv.conDesfase} con desfase${inv.nota?" · "+esc(inv.nota):""}</div></div>',
'          <div class="row" style="gap:5px"><button class="sm" onclick="showSavedAudit(${idx})">Ver informe</button><button class="danger sm" title="Eliminar informe" onclick="delAuditIdx(${idx})">✕</button></div>',
'        </div>`;',
'      }).join(""):"<p class=\'muted\'>Aún no has hecho ningún recuento físico. Pulsa «📋 Hacer inventario» para pesar tus bobinas y detectar desfases.</p>"}</div>`;',
'  } else {',
'    bodyHtml=DB.stock.map((s,i)=>{',
'      const pct=Math.min(100,Math.round((s.gramos/1000)*100));',
'      const cls=s.gramos<=50?"err":(s.gramos<=al?"warn":"ok");',
'      const link=safeUrl(s.proveedor);',
'      return `<div class="card">',
'        <div class="row"><div><b>${esc(s.material)} ${esc(s.color)}</b> <span class="muted">(${esc(s.id)})</span></div><span class="pill ${cls}">${Math.round(s.gramos)} g</span></div>',
'        <div class="bar ${cls}"><i style="width:${pct}%"></i></div>',
'        <div class="row" style="margin-top:6px">',
'          <div class="muted">${eur(s.precioKg)}/kg · Valor ${eur(Math.max(0,s.gramos)/1000*(s.precioKg||0))}${link?` · <a href="${esc(link)}" target="_blank" rel="noopener" style="color:var(--pri-hi)">Reponer ↗</a>`:(s.proveedor?" · "+esc(s.proveedor):"")}</div>',
'          <div class="row" style="gap:5px">',
'            <button class="sm" onclick="doAction(\'adjustStock\',{row:${s.row},delta:-50},\'-50 g…\')">-50g</button>',
'            <button class="sm" onclick="doAction(\'adjustStock\',{row:${s.row},delta:1000},\'+1 kg…\')">+1kg</button>',
'            <button class="sm" title="Registrar fallo" onclick="openMermaIdx(${i})">⚠️</button>',
'            <button class="sm" onclick="openStock(${i})">✏️</button>',
'            <button class="danger sm" title="Eliminar bobina" onclick="if(confirm(\'¿Eliminar esta bobina del stock?\'))doAction(\'deleteStockItem\',{row:${s.row}},\'Eliminando bobina…\')">✕</button>',
'          </div>',
'        </div>',
'      </div>`;',
'    }).join("")||`<div class="card"><p class="muted">No hay bobinas registradas.</p></div>`;',
'  }',
'  return `<div class="topBar"><h1>Stock de filamento (${DB.stock.length})</h1><div class="topActs">',
'    <button class="sm" onclick="openStockAudit()">📋 Hacer inventario</button>',
'    <button class="sm" onclick="openMerma(\'\')">⚠️ Fallo 3D</button>',
'    <button class="pri sm" onclick="openStock(-1)">+ Nueva bobina</button>',
'  </div></div>',
'  <div class="kpis">',
'    <div class="kpi"><small>Bobinas</small><b>${DB.stock.length}</b><em>${(totG/1000).toFixed(2)} kg totales</em></div>',
'    <div class="kpi"><small>Valor stock taller</small><b>${eur(totVal)}</b><em>A precio de compra</em></div>',
'    <div class="kpi ${bajos>0?"warn":""}"><small>Stock bajo</small><b>${bajos}</b><em>&le; ${al} g</em></div>',
'    <div class="kpi"><small>Inventarios</small><b>${invs.length}</b><em>Recuentos guardados</em></div>',
'  </div>',
'  <div class="subTabs">',
'    <button class="${STOCK_TAB==="bobinas"?"act":""}" onclick="STOCK_TAB=\'bobinas\';render()">🧵 Bobinas (${DB.stock.length})</button>',
'    <button class="${STOCK_TAB==="informes"?"act":""}" onclick="STOCK_TAB=\'informes\';render()">📋 Informes de inventario (${invs.length})</button>',
'  </div>${bodyHtml}`;',
'}',
'function openStockAudit(){',
'  if(!DB.stock.length){toast("err","No hay bobinas para inventariar.");return;}',
'  const rows=DB.stock.map((s,i)=>{',
'    const t=Math.round(s.gramos||0);',
'    return `<tr><td><b>${esc(s.material)} ${esc(s.color)}</b><div class="muted" style="font-size:11px">${esc(s.id)} · ${eur(s.precioKg)}/kg</div></td>',
'      <td class="r">${t} g</td>',
'      <td class="r"><input type="number" min="0" step="1" class="audInp" data-row="${s.row}" data-teor="${t}" data-pkg="${s.precioKg||0}" data-idx="${i}" value="${t}" oninput="recalcAuditPreview()" style="width:92px;text-align:right;padding:6px 8px"></td>',
'      <td class="r" id="audDiff_${i}"><span class="muted">0 g</span></td>',
'      <td class="r" id="audEur_${i}"><span class="muted">0,00 €</span></td></tr>`;',
'  }).join("");',
'  const body=`<div class="infoNote">Pesa tus bobinas (recuerda restar la tara del carrete) y escribe el gramaje real. Al guardar se actualiza <b>StockFilamento</b> y se genera un informe de desfase en <b>InventariosStock</b>.</div>',
'  <div id="audSummary" class="row" style="background:#F8FAFC;border:1px solid var(--bdr);border-radius:10px;padding:10px 12px;margin-bottom:10px">',
'    <span><b>0</b> bobinas con desfase</span><span>Desfase neto: <b>0 g</b> (<b>0,00 €</b>)</span>',
'  </div>',
'  <div class="tblWrap" style="max-height:46vh;overflow:auto"><table>',
'    <thead><tr><th>Bobina</th><th class="r">Teórico</th><th class="r">Real (g)</th><th class="r">Desfase g</th><th class="r">Impacto €</th></tr></thead>',
'    <tbody>${rows}</tbody>',
'  </table></div>',
'  <label class="lbl">Nota del recuento (opcional)</label><input id="audNota" placeholder="Ej: Revisión fin de mes / cambio de estantería">',
'  <label style="display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13px;cursor:pointer"><input type="checkbox" id="audMerma" style="width:auto"> Registrar pérdida neta de gramos negativos en la hoja <b>Mermas</b> (afecta al beneficio real)</label>`;',
'  openModal("📋 Hacer inventario de filamento",body,`<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveStockAudit()">💾 Guardar y ver informe</button>`,true);',
'}',
'function recalcAuditPreview(){',
'  let con=0, dg=0, de=0;',
'  document.querySelectorAll(".audInp").forEach(inp=>{',
'    const t=Number(inp.dataset.teor)||0;',
'    const pkg=Number(inp.dataset.pkg)||0;',
'    const idx=inp.dataset.idx;',
'    const r=Math.max(0,Math.round(Number(inp.value)||0));',
'    const d=r-t;',
'    const e=(d/1000)*pkg;',
'    if(d!==0) con++;',
'    dg+=d; de+=e;',
'    const tdD=document.getElementById("audDiff_"+idx);',
'    const tdE=document.getElementById("audEur_"+idx);',
'    if(tdD) tdD.innerHTML=d===0?`<span class="muted">0 g</span>`:`<b style="color:${d<0?"var(--err)":"var(--pri-hi)"}">${d>0?"+":""}${d} g</b>`;',
'    if(tdE) tdE.innerHTML=d===0?`<span class="muted">0,00 €</span>`:`<b style="color:${e<0?"var(--err)":"var(--pri-hi)"}">${e>0?"+":""}${eur(e)}</b>`;',
'  });',
'  const sum=document.getElementById("audSummary");',
'  if(sum){',
'    const col=dg===0?"var(--txt)":(dg<0?"var(--err)":"var(--pri-hi)");',
'    sum.innerHTML=`<span><b>${con}</b> bobinas con desfase</span><span style="color:${col}">Desfase neto: <b>${dg>0?"+":""}${dg} g</b> (<b>${de>0?"+":""}${eur(de)}</b>)</span>`;',
'  }',
'}',
'function saveStockAudit(){',
'  const items=[];',
'  document.querySelectorAll(".audInp").forEach(inp=>{',
'    items.push({row:Number(inp.dataset.row),realG:Math.max(0,Math.round(Number(inp.value)||0))});',
'  });',
'  const nota=val("audNota");',
'  const registrarMerma=!!(document.getElementById("audMerma")&&document.getElementById("audMerma").checked);',
'  closeModal();',
'  toast("wait","⏳ Guardando inventario y generando informe…");',
'  api("saveStockAudit",{items,nota,registrarMerma}).then(res=>{',
'    toast("ok","✅ "+(res.msg||"Inventario guardado."),4500);',
'    return api("bootstrap",{}).then(data=>{',
'      DB=data; STOCK_TAB="informes"; render();',
'      if(res.audit) showAuditReport(res.audit);',
'    });',
'  }).catch(e=>toast("err","❌ "+e.message,5500));',
'}',
'function showSavedAudit(idx){',
'  const a=(DB.inventarios||[])[idx];',
'  if(a) showAuditReport(a);',
'}',
'function delAuditIdx(idx){',
'  const a=(DB.inventarios||[])[idx];',
'  if(!a) return;',
'  if(!confirm("¿Eliminar el informe de inventario "+a.id+"? (No cambia tu stock actual)")) return;',
'  doAction("deleteStockAudit",{id:a.id},"Eliminando informe…");',
'}',
'function showAuditReport(audit){',
'  LAST_AUDIT=audit;',
'  const sign=audit.diffG>0?"+":"";',
'  const perdG=(audit.rows||[]).reduce((a,r)=>a+(r.diffG<0?Math.abs(r.diffG):0),0);',
'  const sobrG=(audit.rows||[]).reduce((a,r)=>a+(r.diffG>0?r.diffG:0),0);',
'  const body=`<div class="kpis" style="margin-bottom:12px">',
'    <div class="kpi"><small>Bobinas revisadas</small><b>${audit.totalBobinas}</b><em>${audit.conDesfase} con desfase</em></div>',
'    <div class="kpi ${audit.diffG<0?"err":""}"><small>Desfase neto</small><b>${sign}${audit.diffG} g</b><em>${audit.impactoEur>0?"+":""}${eur(audit.impactoEur)}</em></div>',
'    <div class="kpi warn"><small>Faltante / merma</small><b>-${perdG} g</b><em>Por debajo de teórico</em></div>',
'    <div class="kpi"><small>Sobrante</small><b>+${sobrG} g</b><em>Por encima de teórico</em></div>',
'  </div>',
'  ${audit.nota?`<p class="muted" style="margin-bottom:10px">📝 Nota: ${esc(audit.nota)}</p>`:""}',
'  <div class="tblWrap" style="max-height:46vh;overflow:auto"><table>',
'    <thead><tr><th>Bobina</th><th class="r">Teórico</th><th class="r">Real</th><th class="r">Desfase</th><th class="r">€/kg</th><th class="r">Impacto</th></tr></thead>',
'    <tbody>${(audit.rows||[]).map(r=>{',
'      const c=r.diffG===0?"var(--mut)":(r.diffG<0?"var(--err)":"var(--pri-hi)");',
'      return `<tr><td><b>${esc(r.label)}</b> <span class="muted">(${esc(r.id)})</span></td><td class="r">${r.teoricoG} g</td><td class="r">${r.realG} g</td>',
'        <td class="r" style="font-weight:700;color:${c}">${r.diffG>0?"+":""}${r.diffG} g</td>',
'        <td class="r">${eur(r.precioKg)}</td>',
'        <td class="r" style="font-weight:700;color:${c}">${r.impactoEur>0?"+":""}${eur(r.impactoEur)}</td></tr>`;',
'    }).join("")}</tbody>',
'  </table></div>`;',
'  openModal("📋 Informe "+audit.id+" · "+audit.fecha,body,`<button onclick="exportAuditCsv(LAST_AUDIT)">⬇️ CSV</button><button onclick="downloadAuditHtml(LAST_AUDIT)">🖨️ Informe HTML/PDF</button><button class="pri" onclick="closeModal()">Cerrar</button>`,true);',
'}',
'function exportAuditCsv(a){',
'  if(!a) return;',
'  downloadCsv("inventario-"+a.id+".csv",["ID","Bobina","Teórico (g)","Real (g)","Desfase (g)","Precio/kg €","Impacto €"],',
'    (a.rows||[]).map(r=>[r.id,r.label,r.teoricoG,r.realG,r.diffG,r.precioKg,r.impactoEur]));',
'}',
'function downloadAuditHtml(a){',
'  if(!a) return;',
'  const emp=esc(DB.empresa.nombre||"Taller 3D");',
'  const trs=(a.rows||[]).map(r=>`<tr><td>${esc(r.id)}</td><td>${esc(r.label)}</td><td style="text-align:right">${r.teoricoG} g</td><td style="text-align:right">${r.realG} g</td><td style="text-align:right;font-weight:700;color:${r.diffG<0?"#B91C1C":(r.diffG>0?"#047857":"#475569")}">${r.diffG>0?"+":""}${r.diffG} g</td><td style="text-align:right">${eur(r.precioKg)}</td><td style="text-align:right;font-weight:700">${r.impactoEur>0?"+":""}${eur(r.impactoEur)}</td></tr>`).join("");',
'  const h=`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Informe ${esc(a.id)}</title><style>body{font-family:system-ui,sans-serif;padding:28px;color:#0F172A;max-width:920px;margin:auto}h1{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:16px;font-size:13px}th,td{border:1px solid #CBD5E1;padding:7px 9px}th{background:#0F172A;color:#fff;text-align:left}.meta{color:#475569;font-size:13px}.box{display:flex;gap:14px;margin:14px 0}.box div{flex:1;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:8px;padding:10px}@media print{.noprint{display:none}}</style></head><body>',
'  <div class="noprint" style="text-align:right;margin-bottom:10px"><button onclick="window.print()" style="padding:8px 14px;cursor:pointer">🖨️ Imprimir / Guardar PDF</button></div>',
'  <h1>Informe de inventario · ${esc(a.id)}</h1><div class="meta">${emp} · Fecha: ${esc(a.fecha)}${a.nota?" · Nota: "+esc(a.nota):""}</div>',
'  <div class="box"><div><small>Bobinas revisadas</small><br><b>${a.totalBobinas}</b></div><div><small>Con desfase</small><br><b>${a.conDesfase}</b></div><div><small>Desfase neto (g)</small><br><b>${a.diffG>0?"+":""}${a.diffG} g</b></div><div><small>Impacto económico</small><br><b>${a.impactoEur>0?"+":""}${eur(a.impactoEur)}</b></div></div>',
'  <table><thead><tr><th>ID</th><th>Bobina</th><th style="text-align:right">Teórico</th><th style="text-align:right">Real</th><th style="text-align:right">Desfase</th><th style="text-align:right">€/kg</th><th style="text-align:right">Impacto</th></tr></thead><tbody>${trs}</tbody></table></body></html>`;',
'  downloadHtmlFile("informe-inventario-"+a.id+".html",h);',
'}',
'function openMermaIdx(i){const s=DB.stock[i];openMerma(s?s.id:"");}',
'function openStock(idx){',
'  const s=idx>=0?DB.stock[idx]:{row:0,id:"",material:"PLA",color:"",gramos:1000,precioKg:18,proveedor:""};',
'  const body=`<div class="grid2"><div><label class="lbl">Material</label><input id="sm" value="${esc(s.material)}"></div><div><label class="lbl">Color *</label><input id="sc" value="${esc(s.color)}" placeholder="Ej: Rojo, Blanco mate"></div></div>',
'  <label class="lbl">ID (vacío = auto)</label><input id="sid" value="${esc(s.id)}">',
'  <div class="grid2"><div><label class="lbl">Gramos disponibles</label><input id="sg" type="number" value="${s.gramos}"></div><div><label class="lbl">Precio / kg (€)</label><input id="sp" type="number" step="0.01" value="${s.precioKg}"></div></div>',
'  <label class="lbl">Proveedor o enlace de compra</label><input id="sprov" value="${esc(s.proveedor)}" placeholder="https:&#47;&#47;… o nombre de tienda">`;',
'  const foot=`${s.row>=2?`<button class="danger sm" onclick="if(confirm(\'¿Eliminar esta bobina del stock?\')){closeModal();doAction(\'deleteStockItem\',{row:${s.row}},\'Eliminando bobina…\')}">🗑️ Eliminar</button>`:""}<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveStock(${s.row})">Guardar</button>`;',
'  openModal(idx>=0?"Editar bobina":"Nueva bobina",body,foot);',
'}',
'function saveStock(row){',
'  const payload={row,id:val("sid"),material:val("sm"),color:val("sc"),gramos:val("sg"),precioKg:val("sp"),proveedor:val("sprov")};',
'  closeModal();',
'  doAction("saveStockItem",payload,"Guardando bobina…");',
'}',
'',
'/* === 6. FINANZAS, COGS REAL, TRIMESTRES E INFORMES === */',
'function viewFinance(){',
'  const fin=DB.finanzas||[];',
'  const totI=fin.reduce((a,x)=>a+(x.ingresos||0),0);',
'  const totBase=fin.reduce((a,x)=>a+(x.base||0),0);',
'  const totIva=fin.reduce((a,x)=>a+(x.iva||0),0);',
'  const totMat=fin.reduce((a,x)=>a+(x.costeMat||0),0);',
'  const totEmb=fin.reduce((a,x)=>a+(x.costeEmb||0),0);',
'  const totDir=fin.reduce((a,x)=>a+(x.costeDirecto||0),0);',
'  const totMer=fin.reduce((a,x)=>a+(x.mermasCoste||0),0);',
'  const totFij=fin.reduce((a,x)=>a+(x.gastosFijos||0),0);',
'  const totBen=fin.reduce((a,x)=>a+(x.beneficio||0),0);',
'  const totIrpf=fin.reduce((a,x)=>a+(x.irpfEst||0),0);',
'  const totG=fin.reduce((a,x)=>a+(x.gastos||0),0);',
'  const totCaja=totI-totG;',
'  const rep=DB.reports||{totalStockG:0,valorStockEur:0,totalSinCoste:0,ventasPorCat:[],margenPorProd:[],filamentoConsumido:[],pedidosPorTipo:[]};',
'  const cats=DB.gastosPorCat||[];',
'  const maxCat=cats.length?Math.max(1,cats[0].total):1;',
'  const trims=DB.trimestres||[];',
'  let tabHtml="";',
'  if(FIN_TAB==="trimestres"){',
'    tabHtml=`<div class="card"><div class="cardHd"><h3>📅 Resumen trimestral (T1–T4 · gestoría)</h3><button class="sm" onclick="exportTrimestresCsv()">⬇️ Trimestres CSV</button></div><div class="tblWrap"><table>',
'      <thead><tr><th>Trimestre</th><th class="c">Ped.</th><th class="r">Base imp.</th><th class="r">IVA</th><th class="r">Coste fab.</th><th class="r">Mermas</th><th class="r">Otros gast.</th><th class="r">Benef. real</th><th class="r">IRPF est.</th><th class="r">Compras caja</th><th class="r">Flujo caja</th></tr></thead>',
'      <tbody>${trims.length?trims.map(t=>`<tr><td><b>${esc(t.trimestre)}</b></td><td class="c">${t.pedidos}</td><td class="r">${eur(t.base)}</td><td class="r">${eur(t.iva)}</td><td class="r">${eur(t.costeDirecto)}</td><td class="r">${eur(t.mermasCoste)}</td><td class="r">${eur(t.gastosFijos)}</td><td class="r" style="font-weight:800;color:${t.beneficio>=0?"var(--pri-hi)":"var(--err)"}">${eur(t.beneficio)}</td><td class="r">${eur(t.irpfEst)}</td><td class="r">${eur(t.gastos)}</td><td class="r" style="color:${t.flujoCaja>=0?"var(--pri-hi)":"var(--warn)"}">${eur(t.flujoCaja)}</td></tr>`).join(""):"<tr><td colspan=\'11\' class=\'muted\'>Sin datos aún.</td></tr>"}</tbody>',
'    </table></div></div>`;',
'  } else if(FIN_TAB==="informes"){',
'    const maxFil=rep.filamentoConsumido.length?Math.max(1,rep.filamentoConsumido[0].gramos):1;',
'    tabHtml=`<div class="row" style="margin-bottom:10px">',
'      <span class="muted">Análisis acumulado de márgenes reales (Base sin IVA &minus; filamento &minus; embalaje).${rep.totalSinCoste>0?" ⚠️ "+rep.totalSinCoste+" líneas sin ficha en Productos.":""}</span>',
'      <button class="pri sm" onclick="downloadFinanceReportHtml()">🖨️ Informe completo (HTML/PDF)</button>',
'    </div>',
'    <div class="grid2">',
'      <div class="card"><div class="cardHd"><h3>🏷️ Ventas y margen por categoría</h3></div><div class="tblWrap"><table>',
'        <thead><tr><th>Categoría</th><th class="c">Uds.</th><th class="r">Base</th><th class="r">Coste</th><th class="r">Margen</th><th class="r">%</th></tr></thead>',
'        <tbody>${rep.ventasPorCat.length?rep.ventasPorCat.map(c=>`<tr><td><b>${esc(c.cat)}</b></td><td class="c">${c.unidades}</td><td class="r">${eur(c.base)}</td><td class="r">${eur(c.costeDir)}</td><td class="r" style="font-weight:700;color:${c.margen>=0?"var(--pri-hi)":"var(--err)"}">${eur(c.margen)}</td><td class="r">${c.margenPct}%</td></tr>`).join(""):"<tr><td colspan=\'6\' class=\'muted\'>Sin ventas aún.</td></tr>"}</tbody>',
'      </table></div></div>',
'      <div class="card"><div class="cardHd"><h3>📦 Desglose por tipo de pedido</h3></div><div class="tblWrap"><table>',
'        <thead><tr><th>Tipo</th><th class="c">Pedidos</th><th class="r">Ingresos</th><th class="r">Ticket medio</th></tr></thead>',
'        <tbody>${rep.pedidosPorTipo.length?rep.pedidosPorTipo.map(p=>`<tr><td><b>${esc(p.tipo)}</b></td><td class="c">${p.pedidos}</td><td class="r">${eur(p.ingresos)}</td><td class="r">${eur(p.pedidos?p.ingresos/p.pedidos:0)}</td></tr>`).join(""):"<tr><td colspan=\'4\' class=\'muted\'>Sin datos aún.</td></tr>"}</tbody>',
'      </table></div>',
'      <div style="margin-top:12px;padding:10px;background:#F8FAFC;border:1px solid var(--bdr);border-radius:10px" class="row">',
'        <div><b>🧵 Valor inventario actual</b><div class="muted">${(rep.totalStockG/1000).toFixed(2)} kg en ${DB.stock.length} bobinas</div></div>',
'        <b style="font-size:18px;color:var(--pri-hi)">${eur(rep.valorStockEur)}</b>',
'      </div></div>',
'    </div>',
'    <div class="grid2">',
'      <div class="card"><div class="cardHd"><h3>🏆 Top productos por margen real</h3></div><div class="tblWrap"><table>',
'        <thead><tr><th>Producto</th><th class="c">Uds.</th><th class="r">Coste</th><th class="r">Margen</th><th class="r">%</th></tr></thead>',
'        <tbody>${rep.margenPorProd.length?rep.margenPorProd.map(p=>`<tr><td><b>${esc(p.nombre)}</b>${p.found?"":" <span class=\'pill warn\' title=\'Sin ficha de coste\'>?</span>"}</td><td class="c">${p.unidades}</td><td class="r">${eur(p.costeDir)}</td><td class="r" style="font-weight:700;color:${p.margen>=0?"var(--pri-hi)":"var(--err)"}">${eur(p.margen)}</td><td class="r">${p.margenPct}%</td></tr>`).join(""):"<tr><td colspan=\'5\' class=\'muted\'>Sin datos aún.</td></tr>"}</tbody>',
'      </table></div></div>',
'      <div class="card"><div class="cardHd"><h3>🧵 Filamento más consumido (en ventas)</h3></div>',
'        ${rep.filamentoConsumido.length?rep.filamentoConsumido.map(f=>{',
'          const pct=Math.max(5,Math.round((f.gramos/maxFil)*100));',
'          return `<div style="padding:6px 0"><div class="row"><span><b>${esc(f.label)}</b></span><span><b>${f.gramos} g</b> <span class="muted">(${eur(f.coste)})</span></span></div>',
'            <div style="height:7px;background:#E2E8F0;border-radius:99px;margin-top:4px;overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--pri);border-radius:99px"></div></div></div>`;',
'        }).join(""):"<p class=\'muted\'>Sin consumo registrado aún.</p>"}',
'      </div>',
'    </div>`;',
'  } else {',
'    const chartMonths=fin.slice(-8);',
'    const maxBar=chartMonths.length?Math.max(1,...chartMonths.map(m=>Math.max(m.ingresos||0,Math.abs(m.beneficio||0)))):1;',
'    tabHtml=`${chartMonths.length?`<div class="card"><div class="cardHd"><h3>📈 Evolución: Ingresos vs Beneficio real</h3><span class="muted" style="font-size:11px">🟦 Ingresos · 🟩 Beneficio real</span></div>',
'      ${chartMonths.map(m=>{',
'        const wI=Math.max(2,Math.round(((m.ingresos||0)/maxBar)*100));',
'        const wB=Math.max(2,Math.round((Math.abs(m.beneficio||0)/maxBar)*100));',
'        const bCol=(m.beneficio||0)>=0?"#059669":"#DC2626";',
'        return `<div class="chartRow"><div style="width:74px;font-size:12px;font-weight:700">${esc(m.mes)}</div><div class="chartBars">',
'          <div class="chartBar"><i style="width:${wI}%;background:#3B82F6"></i><span>${eur(m.ingresos)}</span></div>',
'          <div class="chartBar"><i style="width:${wB}%;background:${bCol}"></i><span style="color:${bCol};font-weight:700">${eur(m.beneficio)}</span></div>',
'        </div></div>`;',
'      }).join("")}</div>`:""}',
'    <div class="card"><div class="cardHd"><h3>📊 Resumen mensual (COGS real)</h3></div><div class="tblWrap"><table>',
'      <thead><tr><th>Mes</th><th class="c">Ped.</th><th class="r">Ingresos</th><th class="r">Base</th><th class="r">IVA</th><th class="r">Coste fab.</th><th class="r">Mermas</th><th class="r">Otros gast.</th><th class="r">Benef. real</th><th class="r">Compras caja</th><th class="r">Flujo caja</th></tr></thead>',
'      <tbody>${fin.slice().reverse().map(m=>`<tr><td><b>${esc(m.mes)}</b></td><td class="c">${m.pedidos}</td><td class="r">${eur(m.ingresos)}</td><td class="r">${eur(m.base)}</td><td class="r">${eur(m.iva)}</td><td class="r">${eur(m.costeDirecto)}</td><td class="r">${eur(m.mermasCoste)}</td><td class="r">${eur(m.gastosFijos)}</td><td class="r" style="font-weight:800;color:${m.beneficio>=0?"var(--pri-hi)":"var(--err)"}">${eur(m.beneficio)}</td><td class="r">${eur(m.gastos)}</td><td class="r" style="color:${m.flujoCaja>=0?"var(--pri-hi)":"var(--warn)"}">${eur(m.flujoCaja)}</td></tr>`).join("")||"<tr><td colspan=\'11\' class=\'muted\'>Sin datos aún.</td></tr>"}</tbody>',
'    </table></div></div>',
'    <div class="card"><div class="cardHd"><h3>🥧 Compras y gastos por categoría</h3></div>',
'      ${cats.length?cats.map(c=>{',
'        const pctBar=Math.max(6,Math.round((c.total/maxCat)*100));',
'        const pctTot=totG>0?Math.round((c.total/totG)*100):0;',
'        return `<div style="padding:6px 0"><div class="row"><span><b>${esc(c.categoria)}</b> <span class="muted">(${pctTot}%)</span></span><b style="color:var(--warn)">${eur(c.total)}</b></div>',
'          <div style="height:7px;background:#FEF3C7;border-radius:99px;margin-top:4px;overflow:hidden"><div style="height:100%;width:${pctBar}%;background:#D97706;border-radius:99px"></div></div></div>`;',
'      }).join(""):"<p class=\'muted\'>Aún no hay gastos registrados.</p>"}',
'    </div>`;',
'  }',
'  return `<div class="topBar"><h1>Finanzas e informes</h1><div class="topActs">',
'    <button class="sm" onclick="exportFinanceCsv()">⬇️ Finanzas CSV</button>',
'    <button class="sm" onclick="exportExpensesCsv()">⬇️ Gastos CSV</button>',
'    <button class="sm" onclick="doAction(\'refreshFinanzas\',{},\'Actualizando hoja Finanzas…\')">🔄 Sync</button>',
'    <button class="pri sm" onclick="openExpense(-1)">+ Apuntar gasto</button>',
'  </div></div>',
'  <div class="kpis">',
'    <div class="kpi"><small>Ingresos (IVA inc.)</small><b>${eur(totI)}</b><em>Base ${eur(totBase)}</em></div>',
'    <div class="kpi warn"><small>Coste fab. real</small><b>${eur(totDir)}</b><em>Fil. ${eur(totMat)} + Emb. ${eur(totEmb)}</em></div>',
'    <div class="kpi ${totBen<0?"err":""}"><small>Beneficio neto real</small><b>${eur(totBen)}</b><em>Tras mermas (${eur(totMer)}) y fijos (${eur(totFij)})</em></div>',
'    <div class="kpi"><small>IVA repercutido</small><b>${eur(totIva)}</b><em>A liquidar</em></div>',
'    <div class="kpi"><small>IRPF estimado</small><b>${eur(totIrpf)}</b><em>Reserva fiscal</em></div>',
'    <div class="kpi warn"><small>Compras / Gastos</small><b>${eur(totG)}</b><em>Salidas de caja</em></div>',
'    <div class="kpi ${totCaja<0?"err":""}"><small>Flujo de caja</small><b>${eur(totCaja)}</b><em>Ingresos &minus; Compras</em></div>',
'    <div class="kpi"><small>Valor stock taller</small><b>${eur(rep.valorStockEur)}</b><em>${(rep.totalStockG/1000).toFixed(2)} kg</em></div>',
'  </div>',
'  <div class="infoNote">💡 <b>Beneficio real = Base imponible &minus; Filamento consumido &minus; Embalaje &minus; Mermas &minus; Gastos fijos.</b> Las compras de bobinas/embalaje de <i>Gastos</i> cuentan en <b>Flujo de caja</b>, pero NO se restan dos veces del beneficio real (así no importa si usaste filamento comprado el mes pasado).</div>',
'  <div class="subTabs">',
'    <button class="${FIN_TAB==="resumen"?"act":""}" onclick="FIN_TAB=\'resumen\';render()">📊 Mensual y gastos</button>',
'    <button class="${FIN_TAB==="trimestres"?"act":""}" onclick="FIN_TAB=\'trimestres\';render()">📅 Trimestres (gestoría)</button>',
'    <button class="${FIN_TAB==="informes"?"act":""}" onclick="FIN_TAB=\'informes\';render()">📈 Informes y estadísticas</button>',
'  </div>${tabHtml}',
'  ${FIN_TAB==="resumen"?`<div class="card"><div class="cardHd"><h3>🧾 Últimos gastos (${DB.gastos.length})</h3><button class="sm" onclick="openExpense(-1)">+ Nuevo</button></div>',
'    ${DB.gastos.length?DB.gastos.map((g,gi)=>`<div class="row" style="padding:8px 0;border-bottom:1px solid #EDF2EF">',
'      <div><b>${esc(g.concepto)}</b> <span class="pill">${esc(g.categoria)}</span><div class="muted">${esc(g.fecha)}${g.proveedor?" · "+esc(g.proveedor):""}${g.notas?" · "+esc(g.notas):""}</div></div>',
'      <div class="row" style="gap:6px"><b style="color:var(--warn)">-${eur(g.importe)}</b><button class="sm" onclick="openExpense(${gi})">✏️</button><button class="danger sm" onclick="if(confirm(\'¿Borrar gasto?\'))doAction(\'deleteExpense\',{row:${g.row}},\'Borrando…\')">✕</button></div>',
'    </div>`).join(""):"<p class=\'muted\'>Aún no has registrado gastos. Pulsa «+ Apuntar gasto» cuando compres filamento, boquillas o embalaje.</p>"}',
'  </div>`:""}`;',
'}',
'function exportFinanceCsv(){',
'  downloadCsv("finanzas-"+new Date().toISOString().slice(0,10)+".csv",',
'    ["Mes","Pedidos","Ingresos €","Base imp. €","IVA €","Coste filamento €","Coste embalaje €","Mermas €","Otros gastos fijos €","Beneficio real €","IRPF est. €","Compras/Gastos caja €","Flujo caja €","Trimestre"],',
'    (DB.finanzas||[]).map(m=>[m.mes,m.pedidos,m.ingresos,m.base,m.iva,m.costeMat,m.costeEmb,m.mermasCoste,m.gastosFijos,m.beneficio,m.irpfEst,m.gastos,m.flujoCaja,m.trimestre]));',
'}',
'function exportTrimestresCsv(){',
'  downloadCsv("trimestres-"+new Date().toISOString().slice(0,10)+".csv",',
'    ["Trimestre","Pedidos","Base imp. €","IVA €","Ingresos €","Coste fab. €","Mermas €","Otros gastos €","Beneficio real €","IRPF est. €","Compras caja €","Flujo caja €"],',
'    (DB.trimestres||[]).map(t=>[t.trimestre,t.pedidos,t.base,t.iva,t.ingresos,t.costeDirecto,t.mermasCoste,t.gastosFijos,t.beneficio,t.irpfEst,t.gastos,t.flujoCaja]));',
'}',
'function downloadFinanceReportHtml(){',
'  const emp=esc(DB.empresa.nombre||"Taller 3D");',
'  const hoy=new Date().toLocaleDateString("es-ES");',
'  const fin=DB.finanzas||[];',
'  const trims=DB.trimestres||[];',
'  const rep=DB.reports||{totalStockG:0,valorStockEur:0,ventasPorCat:[],margenPorProd:[],filamentoConsumido:[]};',
'  const totI=fin.reduce((a,x)=>a+(x.ingresos||0),0);',
'  const totDir=fin.reduce((a,x)=>a+(x.costeDirecto||0),0);',
'  const totBen=fin.reduce((a,x)=>a+(x.beneficio||0),0);',
'  const totIva=fin.reduce((a,x)=>a+(x.iva||0),0);',
'  const h=`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Informe financiero · ${emp}</title><style>body{font-family:system-ui,sans-serif;padding:28px;color:#0F172A;max-width:980px;margin:auto}h1{margin:0 0 4px}h2{margin:24px 0 8px;border-bottom:2px solid #0F172A;padding-bottom:4px;font-size:16px}table{width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px}th,td{border:1px solid #CBD5E1;padding:6px 8px}th{background:#0F172A;color:#fff;text-align:left}.r{text-align:right}.box{display:flex;gap:12px;margin:14px 0}.box div{flex:1;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:8px;padding:10px}@media print{.noprint{display:none}}</style></head><body>',
'  <div class="noprint" style="text-align:right;margin-bottom:10px"><button onclick="window.print()" style="padding:8px 14px;cursor:pointer">🖨️ Imprimir / Guardar PDF</button></div>',
'  <h1>Informe financiero y márgenes · ${emp}</h1><p style="color:#475569;margin:0">Generado el ${esc(hoy)} · Stock actual en taller: ${eur(rep.valorStockEur)} (${(rep.totalStockG/1000).toFixed(2)} kg)</p>',
'  <div class="box"><div><small>Ingresos (IVA inc.)</small><br><b>${eur(totI)}</b></div><div><small>Coste fab. real</small><br><b>${eur(totDir)}</b></div><div><small>Beneficio neto real</small><br><b>${eur(totBen)}</b></div><div><small>IVA repercutido</small><br><b>${eur(totIva)}</b></div></div>',
'  <h2>Resumen trimestral</h2><table><thead><tr><th>Trimestre</th><th class="r">Ped.</th><th class="r">Base</th><th class="r">IVA</th><th class="r">Coste fab.</th><th class="r">Mermas</th><th class="r">Otros gast.</th><th class="r">Benef. real</th><th class="r">IRPF est.</th><th class="r">Caja</th></tr></thead><tbody>',
'  ${trims.map(t=>`<tr><td><b>${esc(t.trimestre)}</b></td><td class="r">${t.pedidos}</td><td class="r">${eur(t.base)}</td><td class="r">${eur(t.iva)}</td><td class="r">${eur(t.costeDirecto)}</td><td class="r">${eur(t.mermasCoste)}</td><td class="r">${eur(t.gastosFijos)}</td><td class="r"><b>${eur(t.beneficio)}</b></td><td class="r">${eur(t.irpfEst)}</td><td class="r">${eur(t.flujoCaja)}</td></tr>`).join("")}</tbody></table>',
'  <h2>Resumen mensual</h2><table><thead><tr><th>Mes</th><th class="r">Ped.</th><th class="r">Ingresos</th><th class="r">Base</th><th class="r">IVA</th><th class="r">Coste fab.</th><th class="r">Mermas</th><th class="r">Otros gast.</th><th class="r">Benef. real</th><th class="r">Compras caja</th></tr></thead><tbody>',
'  ${fin.map(m=>`<tr><td><b>${esc(m.mes)}</b></td><td class="r">${m.pedidos}</td><td class="r">${eur(m.ingresos)}</td><td class="r">${eur(m.base)}</td><td class="r">${eur(m.iva)}</td><td class="r">${eur(m.costeDirecto)}</td><td class="r">${eur(m.mermasCoste)}</td><td class="r">${eur(m.gastosFijos)}</td><td class="r"><b>${eur(m.beneficio)}</b></td><td class="r">${eur(m.gastos)}</td></tr>`).join("")}</tbody></table>',
'  <h2>Top productos por margen real</h2><table><thead><tr><th>Producto</th><th class="r">Uds.</th><th class="r">Base</th><th class="r">Coste</th><th class="r">Margen</th><th class="r">%</th></tr></thead><tbody>',
'  ${(rep.margenPorProd||[]).map(p=>`<tr><td>${esc(p.nombre)}</td><td class="r">${p.unidades}</td><td class="r">${eur(p.base)}</td><td class="r">${eur(p.costeDir)}</td><td class="r"><b>${eur(p.margen)}</b></td><td class="r">${p.margenPct}%</td></tr>`).join("")}</tbody></table>',
'  <h2>Filamento más consumido</h2><table><thead><tr><th>Filamento</th><th class="r">Gramos</th><th class="r">Coste</th></tr></thead><tbody>',
'  ${(rep.filamentoConsumido||[]).map(f=>`<tr><td>${esc(f.label)}</td><td class="r">${f.gramos} g</td><td class="r">${eur(f.coste)}</td></tr>`).join("")}</tbody></table></body></html>`;',
'  downloadHtmlFile("informe-financiero-"+new Date().toISOString().slice(0,10)+".html",h);',
'}',
'function exportExpensesCsv(){',
'  downloadCsv("gastos-"+new Date().toISOString().slice(0,10)+".csv",["Fecha","Concepto","Categoría","Importe €","Proveedor","Notas"],',
'    DB.gastos.map(g=>[g.fecha,g.concepto,g.categoria,g.importe,g.proveedor,g.notas]));',
'}',
'function openExpense(gi){',
'  const g=gi>=0?DB.gastos[gi]:{row:0,fecha:"",concepto:"",categoria:DB.categoriasGasto[0]||"Filamento",importe:"",proveedor:"",notas:""};',
'  const iso=gi>=0?parseDateEsToIso(g.fecha):new Date().toISOString().slice(0,10);',
'  const body=`<label class="lbl">Concepto *</label><input id="gc" value="${esc(g.concepto)}" placeholder="Ej: 2 bobinas PLA Negro + Rojo">',
'  <div class="grid2"><div><label class="lbl">Categoría</label><select id="gcat">${DB.categoriasGasto.map(c=>`<option ${c===g.categoria?"selected":""}>${esc(c)}</option>`).join("")}</select></div><div><label class="lbl">Importe (€) *</label><input id="gi" type="number" step="0.01" value="${esc(g.importe)}" placeholder="34.90"></div></div>',
'  <div class="grid2"><div><label class="lbl">Fecha</label><input id="gf" type="date" value="${iso}"></div><div><label class="lbl">Proveedor</label><input id="gp" value="${esc(g.proveedor)}" placeholder="Amazon, Bambu, etc."></div></div>',
'  <label class="lbl">Notas</label><input id="gn" value="${esc(g.notas)}" placeholder="Opcional">`;',
'  openModal(gi>=0?"Editar gasto":"Nuevo gasto",body,`<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveExpense(${g.row||0})">Guardar gasto</button>`);',
'}',
'function saveExpense(row){',
'  const payload={row:row||0,concepto:val("gc"),categoria:val("gcat"),importe:val("gi"),fecha:val("gf"),proveedor:val("gp"),notas:val("gn")};',
'  closeModal();',
'  doAction("saveExpense",payload,"Guardando gasto…");',
'}',
'',
'/* === 7. WEB, IMÁGENES Y CENTRO DE CONTENIDO === */',
'let EDIT_GUIDE_PTS=[];',
'let EDIT_BLOG_SECS=[];',
'let EDIT_CASO_FOTOS=[];',
'const INI_LABELS={',
'  marca_nombre:"Nombre de la marca",marca_tagline:"Subtítulo / lema",marca_web:"URL de la web",',
'  marca_email:"Email de contacto",marca_direccion:"Dirección fiscal",marca_nif:"NIF / CIF (facturas)",',
'  anuncio_1_titulo:"Anuncio 1 · negrita",anuncio_1_texto:"Anuncio 1 · texto",',
'  anuncio_2_titulo:"Anuncio 2 · negrita",anuncio_2_texto:"Anuncio 2 · texto",',
'  anuncio_3_titulo:"Anuncio 3 · negrita",anuncio_3_texto:"Anuncio 3 · texto",',
'  hero_titulo:"Título principal portada",hero_subtitulo:"Subtítulo de portada",',
'  mas_pedidos_1:"Más pedido #1",mas_pedidos_2:"Más pedido #2",mas_pedidos_3:"Más pedido #3",mas_pedidos_4:"Más pedido #4",',
'  navidad_etiqueta:"Etiqueta bloque Navidad",navidad_titulo:"Título colección Navidad",navidad_subtitulo:"Subtítulo Navidad",',
'  navidad_prod_1:"Navidad producto #1",navidad_prod_2:"Navidad producto #2",navidad_prod_3:"Navidad producto #3",',
'  inicio_cats:"Categorías destacadas en inicio"',
'};',
'function friendlyIniLabel(k){return INI_LABELS[k]||k.replace(/_/g," ").replace(/^\\w/,c=>c.toUpperCase());}',
'function splitGuidePtsClient(raw){',
'  const s=String(raw||"").trim(); if(!s) return [""];',
'  const parts=(s.indexOf("\\n")!==-1?s.split(/\\r?\\n/):s.split(";")).map(x=>x.replace(/^\\s*[•\\-*]+\\s*/,"").trim()).filter(Boolean);',
'  return parts.length?parts:[""];',
'}',
'function loadWebImages(force){',
'  if(IMG_LOADING) return;',
'  if(IMG_CACHE&&!force) return;',
'  IMG_LOADING=true;',
'  if(CUR_VIEW==="web"&&WEB_TAB==="imagenes") render();',
'  api("listImages",{}).then(r=>{',
'    const map={};',
'    (r.files||[]).forEach(f=>{map[f.name]=f;});',
'    IMG_CACHE=map;',
'  }).catch(e=>{',
'    toast("err","❌ "+e.message,5000);',
'    if(!IMG_CACHE) IMG_CACHE={};',
'  }).finally(()=>{',
'    IMG_LOADING=false;',
'    if(CUR_VIEW==="web"&&WEB_TAB==="imagenes") render();',
'  });',
'}',
'function onSlotImgPick(el){',
'  const fn=el.dataset.fname; if(!fn) return;',
'  uploadImgExact(el,fn,"","",()=>{ if(CUR_VIEW==="web"&&WEB_TAB==="imagenes") render(); });',
'}',
'function renderImgSlot(fname,label,sub,extras){',
'  const f=IMG_CACHE?IMG_CACHE[fname]:null;',
'  const ok=!!f;',
'  const thumb=ok?`<img src="${esc(f.url)}" alt="${esc(label)}" loading="lazy">`:`<span style="font-size:28px;opacity:.35">🖼️</span>`;',
'  const extraBtns=(extras||[]).map(ex=>{',
'    const has=IMG_CACHE&&IMG_CACHE[ex.fname];',
'    return `<label class="sm" style="cursor:pointer;display:inline-flex;align-items:center;padding:4px 8px;border:1px solid ${has?"#059669":"var(--bdr)"};border-radius:7px;font-size:11px;background:${has?"#ECFDF5":"#fff"}">${has?"✓":"+"}${esc(ex.tag)}<input type="file" accept="image&#47;*" data-fname="${esc(ex.fname)}" onchange="onSlotImgPick(this)" style="display:none"></label>`;',
'  }).join("");',
'  return `<div class="imgSlot">',
'    <div class="imgThumb">${thumb}</div>',
'    <div style="display:flex;justify-content:space-between;align-items:center;gap:4px"><b style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(label)}">${esc(label)}</b><span class="pill ${ok?"ok":"warn"}" style="font-size:10px;padding:1px 6px">${ok?"✅":"⚠️"}</span></div>',
'    <div class="muted" style="font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="img/${esc(fname)}">img/${esc(fname)}${sub?" · "+esc(sub):""}</div>',
'    <div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">',
'      <label class="sm pri" style="cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:1;padding:5px 8px;border-radius:7px;font-size:11px;font-weight:700">${ok?"🔄 Cambiar":"⬆️ Subir"}<input type="file" accept="image&#47;*" data-fname="${esc(fname)}" onchange="onSlotImgPick(this)" style="display:none"></label>',
'      ${extraBtns}',
'    </div>',
'  </div>`;',
'}',
'function viewWeb(){',
'  const guias=(DB.guias||[]).filter(g=>g.tipo!=="blog");',
'  const blogs=(DB.guias||[]).filter(g=>g.tipo==="blog");',
'  const casos=DB.casos||[];',
'  const trabajos=DB.trabajos||[];',
'  const cols=DB.colecciones||[];',
'  const activeCols=cols.filter(c=>c.activa).length;',
'  const totCont=guias.length+blogs.length+casos.length+trabajos.length;',
'  let bodyHtml="";',
'  if(WEB_TAB==="colecciones"){',
'    const presets=[',
'      {et:"🎄 Colección Navidad",ti:"Regalos para esta Navidad",su:"Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.",cat:"navidad",col:"#0C1F19"},',
'      {et:"🌹 San Valentín",ti:"Detalles únicos para San Valentín",su:"Regalos personalizados impresos en 3D con el nombre o fecha que elijas.",cat:"",col:"#7F1D1D"},',
'      {et:"🎃 Edición Halloween",ti:"Decoración y figuras de Halloween",su:"Lámparas, portavelas y piezas temáticas para sorprender este octubre.",cat:"",col:"#3B0764"},',
'      {et:"💐 Día de la Madre",ti:"Un detalle hecho solo para ella",su:"Jarrones, litofanías y regalos con foto o dedicatoria grabada.",cat:"",col:"#831843"},',
'      {et:"🖤 Black Friday",ti:"Selección especial Black Friday",su:"Nuestras piezas más buscadas en packs y ediciones limitadas.",cat:"",col:"#0F172A"},',
'      {et:"🌸 Primavera",ti:"Colección Primavera en casa",su:"Maceteros geométricos, jarrones y color para renovar cualquier rincón.",cat:"",col:"#14532D"}',
'    ];',
'    bodyHtml=`<div class="infoNote">✨ <b>Colecciones por temporada:</b> crea Navidad, San Valentín, Halloween, etc. y <b>actívalas o desactívalas sin borrarlas</b>. Las desactivadas se quedan guardadas hasta el año que viene. Si desactivas todas, el bloque se oculta en la web. Después pulsa <b>«Publicar contenido»</b>.</div>',
'    <div class="card"><div class="cardHd"><h3>✨ Tus colecciones (${activeCols} activa${activeCols===1?"":"s"} de ${cols.length})</h3><button class="pri sm" onclick="openCollection(-1)">+ Nueva colección</button></div>',
'      ${cols.length?cols.map((c,i)=>{',
'        const nProds=(c.ids||[]).length;',
'        const catObj=(DB.categorias||[]).find(x=>x.id===c.cat);',
'        return `<div class="row" style="padding:11px 0;border-bottom:1px solid #EDF2EF;gap:10px">',
'          <div style="width:16px;height:42px;border-radius:6px;background:${esc(c.color||"#0C1F19")};flex-shrink:0;border:1px solid rgba(0,0,0,.12)"></div>',
'          <div style="min-width:0;flex:1;cursor:pointer" onclick="openCollection(${i})">',
'            <div><b>${esc(c.titulo||"(sin título)")}</b> ${c.activa?"<span class=\'pill ok\'>Activa en web</span>":"<span class=\'pill\'>Pausada</span>"}</div>',
'            <div class="muted" style="font-size:12px">${esc(c.etiqueta||"")} · ${nProds?nProds+" prod. elegidos":(catObj?"Auto: "+esc(catObj.name):(c.cat?"Auto: "+esc(c.cat):"Sin productos"))}</div>',
'          </div>',
'          <div class="row" style="gap:6px">',
'            <label class="chk" style="font-size:12px;margin:0" title="Activar o pausar sin borrar"><input type="checkbox" ${c.activa?"checked":""} onchange="doAction(\'toggleCollection\',{row:${c.row},activa:this.checked},\'Actualizando colección…\')"> Activa</label>',
'            <button class="sm" onclick="openCollection(${i})">Editar</button>',
'            <button class="danger sm" title="Eliminar colección" onclick="if(confirm(\'¿Eliminar esta colección definitivamente? (Si quieres guardarla para otra temporada, solo desmarca Activa)\'))doAction(\'deleteCollection\',{row:${c.row}},\'Eliminando colección…\')">✕</button>',
'          </div>',
'        </div>`;',
'      }).join(""):"<p class=\'muted\'>Aún no hay colecciones en la hoja <b>Colecciones</b>. Crea una abajo o pulsa «Actualizar / reparar hojas» en Configuración para importar Navidad automáticamente.</p>"}',
'    </div>',
'    <div class="card"><div class="cardHd"><h3>⚡ Plantillas rápidas de temporada</h3></div>',
'      <div class="chips" style="margin:0">${presets.map((pr,pi)=>`<button onclick="openCollectionPreset(${pi})">${esc(pr.et)}</button>`).join("")}</div>',
'    </div>`;',
'  } else if(WEB_TAB==="inicio"){',
'    const pOpts=(cur)=>`<option value="">(automático / vacío)</option>`+DB.productos.map(p=>`<option value="${esc(p.id)}" ${p.id===cur?"selected":""}>${esc(p.nombre)} (${esc(p.id)})</option>`).join("");',
'    const groups=[',
'      {title:"🏷️ Marca y facturación",border:"#3B82F6",match:k=>k.startsWith("marca_")},',
'      {title:"📢 Barra superior de anuncios",border:"#EAB308",match:k=>k.startsWith("anuncio_")},',
'      {title:"🎯 Portada y «Más pedidos»",border:"#059669",match:k=>k.startsWith("hero_")||k.startsWith("mas_pedidos_")},',
'      {title:"🗂️ Categorías y textos de respaldo",border:"#EF4444",match:k=>k.startsWith("navidad_")||k.startsWith("inicio_")}',
'    ];',
'    const used=new Set();',
'    const renderField=(it)=>{',
'      const isProdSel=it.k.startsWith("mas_pedidos_")||it.k.startsWith("navidad_prod_");',
'      return `<div><label class="lbl">${esc(friendlyIniLabel(it.k))}</label>',
'        ${isProdSel?`<select data-ini="${esc(it.k)}">${pOpts(it.v)}</select>`:`<input data-ini="${esc(it.k)}" value="${esc(it.v)}">`}',
'        ${it.help?`<div class="muted" style="font-size:11px;margin-top:2px">${esc(it.help)}</div>`:""}</div>`;',
'    };',
'    bodyHtml=groups.map(g=>{',
'      const items=DB.inicio.filter(it=>g.match(it.k)); items.forEach(it=>used.add(it.k));',
'      if(!items.length) return "";',
'      return `<div class="card" style="border-left:4px solid ${g.border}"><div class="cardHd"><h3>${g.title}</h3><button class="pri sm" onclick="saveInicio()">💾 Guardar</button></div><div class="grid2">${items.map(renderField).join("")}</div></div>`;',
'    }).join("");',
'    const otros=DB.inicio.filter(it=>!used.has(it.k));',
'    if(otros.length) bodyHtml+=`<div class="card"><div class="cardHd"><h3>⚙️ Otros textos</h3><button class="pri sm" onclick="saveInicio()">💾 Guardar</button></div><div class="grid2">${otros.map(renderField).join("")}</div></div>`;',
'  } else if(WEB_TAB==="imagenes"){',
'    const totFiles=IMG_CACHE?Object.keys(IMG_CACHE).length:0;',
'    const gens=[',
'      {k:"estatua",n:"Estatua / Busto"},',
'      {k:"nombre",n:"Llavero / Nombre"},',
'      {k:"cartel",n:"Cartel / Placa"},',
'      {k:"clicker",n:"Clicker / Fidget"}',
'    ];',
'    const q=IMG_Q.trim().toLowerCase();',
'    const prods=(DB.productos||[]).filter(p=>p.id&&(!q||p.nombre.toLowerCase().includes(q)||p.id.toLowerCase().includes(q)||(p.cat||"").toLowerCase().includes(q)));',
'    bodyHtml=`<div class="infoNote">📸 Todas las fotos que subas aquí se <b>optimizan y renombran automáticamente</b> al nombre exacto que espera tu web (<code>.jpg</code>) y se suben directo a <code>img/</code> en GitHub.</div>',
'    <div class="row" style="margin-bottom:10px">',
'      <span class="muted">${IMG_LOADING?"⏳ Cargando imágenes de GitHub…":(IMG_CACHE?totFiles+" imágenes detectadas en img/":"Pendiente de cargar")}</span>',
'      <button class="sm" onclick="loadWebImages(true)">🔄 Refrescar lista</button>',
'    </div>',
'    <div class="card" style="border-left:4px solid #059669"><div class="cardHd"><h3>🎯 Portada principal y Generadores</h3></div>',
'      <div class="imgGrid">',
'        ${renderImgSlot("hero.jpg","Portada principal (Hero)","Inicio")}',
'        ${gens.map(g=>renderImgSlot("promo-"+g.k+".jpg","Promo "+g.n,"Tarjeta")).join("")}',
'      </div>',
'    </div>',
'    <div class="card" style="border-left:4px solid #2563EB"><div class="cardHd"><h3>✨ Galerías de Generadores (3 fotos c/u)</h3></div>',
'      <div class="imgGrid">',
'        ${gens.map(g=>[1,2,3].map(n=>renderImgSlot("gen-"+g.k+"-"+n+".jpg",g.n+" #"+n,"Galería")).join("")).join("")}',
'      </div>',
'    </div>',
'    <div class="card" style="border-left:4px solid #7C3AED"><div class="cardHd"><h3>🗂️ Portadas de Categorías</h3></div>',
'      <div class="imgGrid">',
'        ${renderImgSlot("cat-packs.jpg","Packs","Especial")}',
'        ${(DB.categorias||[]).map(c=>renderImgSlot("cat-"+c.id+".jpg",c.name||c.id,c.activo?"Activa":"Oculta")).join("")}',
'      </div>',
'    </div>',
'    <div class="card" style="border-left:4px solid #D97706"><div class="cardHd"><h3>🛍️ Fotos de Productos (${prods.length})</h3><input value="${esc(IMG_Q)}" oninput="IMG_Q=this.value;render()" placeholder="Buscar producto…" style="max-width:210px;padding:6px 10px"></div>',
'      <div class="imgGrid">',
'        ${prods.map(p=>renderImgSlot(p.id+".jpg",p.nombre||p.id,p.cat||"",[{tag:"2",fname:p.id+"-2.jpg"},{tag:"3",fname:p.id+"-3.jpg"}])).join("")||"<p class=\'muted\'>Sin productos que coincidan.</p>"}',
'      </div>',
'    </div>`;',
'  } else {',
'    const show=(k)=>CONTENT_FILTER==="todos"||CONTENT_FILTER===k;',
'    bodyHtml=`<div class="row" style="margin-bottom:10px">',
'      <div class="chips" style="margin:0">',
'        <button class="${CONTENT_FILTER==="todos"?"act":""}" onclick="CONTENT_FILTER=\'todos\';render()">Todo (${totCont})</button>',
'        <button class="${CONTENT_FILTER==="guia"?"act":""}" onclick="CONTENT_FILTER=\'guia\';render()">📖 Guías (${guias.length})</button>',
'        <button class="${CONTENT_FILTER==="blog"?"act":""}" onclick="CONTENT_FILTER=\'blog\';render()">✍️ Blog (${blogs.length})</button>',
'        <button class="${CONTENT_FILTER==="caso"?"act":""}" onclick="CONTENT_FILTER=\'caso\';render()">🏆 Casos (${casos.length})</button>',
'        <button class="${CONTENT_FILTER==="gal"?"act":""}" onclick="CONTENT_FILTER=\'gal\';render()">🖼️ Galería (${trabajos.length})</button>',
'      </div>',
'      <button class="pri sm" onclick="openContentPicker()">+ Nuevo contenido</button>',
'    </div>`;',
'    if(show("guia")) bodyHtml+=`<div class="card" style="border-left:4px solid #059669"><div class="cardHd"><h3>📖 Guías prácticas</h3><button class="sm" onclick="openGuide(-1,\'guia\')">+ Guía</button></div>',
'      ${guias.map(g=>{const i=DB.guias.indexOf(g);const pts=splitGuidePtsClient(g.points).filter(Boolean);return `<div class="row" style="padding:9px 0;border-bottom:1px solid #EDF2EF"><div><b>${esc(g.title)}</b> <span class="pill ok">${esc(g.tag)}</span> ${g.activo?"":"<span class=\'pill\'>Oculta</span>"}<div class="muted">${pts.length} puntos clave</div></div><div class="row" style="gap:5px"><button class="sm" onclick="openGuide(${i},\'guia\')">Editar</button><button class="danger sm" title="Eliminar guía" onclick="if(confirm(\'¿Eliminar esta guía?\'))doAction(\'deleteGuide\',{row:${g.row}},\'Borrando…\')">✕</button></div></div>`;}).join("")||"<p class=\'muted\'>Sin guías.</p>"}</div>`;',
'    if(show("blog")) bodyHtml+=`<div class="card" style="border-left:4px solid #2563EB"><div class="cardHd"><h3>✍️ Artículos de Blog</h3><button class="sm" onclick="openGuide(-1,\'blog\')">+ Artículo</button></div>',
'      ${blogs.map(g=>{const i=DB.guias.indexOf(g);const ns=(g.sections||[]).length;return `<div class="row" style="padding:9px 0;border-bottom:1px solid #EDF2EF"><div><b>${esc(g.title)}</b> <span class="pill info">${esc(g.tag||"Blog")}</span> ${g.fecha?`<span class="muted">${esc(g.fecha)}</span>`:""} ${g.activo?"":"<span class=\'pill\'>Oculto</span>"}<div class="muted">${ns} secciones${g.cover?" · 📷 "+esc(g.cover):""}</div></div><div class="row" style="gap:5px"><button class="sm" onclick="openGuide(${i},\'blog\')">Editar</button><button class="danger sm" title="Eliminar artículo" onclick="if(confirm(\'¿Eliminar este artículo de blog?\'))doAction(\'deleteGuide\',{row:${g.row}},\'Borrando…\')">✕</button></div></div>`;}).join("")||"<p class=\'muted\'>Aún no hay artículos de blog. Crea el primero con «+ Artículo».</p>"}</div>`;',
'    if(show("caso")) bodyHtml+=`<div class="card" style="border-left:4px solid #7C3AED"><div class="cardHd"><h3>🏆 Casos de éxito / Proyectos a medida</h3><button class="sm" onclick="openCaso(-1)">+ Caso</button></div>',
'      ${casos.map((c,i)=>`<div class="row" style="padding:9px 0;border-bottom:1px solid #EDF2EF"><div><b>${esc(c.titulo)}</b> ${c.fecha?`<span class="pill">${esc(c.fecha)}</span>`:""} ${c.activo?"":"<span class=\'pill\'>Oculto</span>"}<div class="muted">${[c.material,c.medidas,c.plazo].filter(Boolean).map(esc).join(" · ")||"Ficha pendiente de completar"}</div></div><div class="row" style="gap:5px"><button class="sm" onclick="openCaso(${i})">Editar</button><button class="danger sm" title="Eliminar caso" onclick="if(confirm(\'¿Eliminar este caso de éxito?\'))doAction(\'deleteCaso\',{row:${c.row}},\'Borrando…\')">✕</button></div></div>`).join("")||"<p class=\'muted\'>Sin casos de éxito.</p>"}</div>`;',
'    if(show("gal")) bodyHtml+=`<div class="card" style="border-left:4px solid #D97706"><div class="cardHd"><h3>🖼️ Galería rápida (página A medida)</h3><button class="sm" onclick="openTrabajo(-1)">+ Foto</button></div>',
'      ${trabajos.map((t,i)=>`<div class="row" style="padding:9px 0;border-bottom:1px solid #EDF2EF"><div><b>${esc(t.titulo||"(sin título)")}</b> ${t.activo?"":"<span class=\'pill\'>Oculta</span>"}<div class="muted">📷 ${esc(t.img)}${t.texto?" · "+esc(t.texto):""}</div></div><div class="row" style="gap:5px"><button class="sm" onclick="openTrabajo(${i})">Editar</button><button class="danger sm" title="Eliminar foto" onclick="if(confirm(\'¿Eliminar esta foto de la galería?\'))doAction(\'deleteTrabajo\',{row:${t.row}},\'Borrando…\')">✕</button></div></div>`).join("")||"<p class=\'muted\'>Sin fotos en galería.</p>"}</div>`;',
'  }',
'  return `<div class="topBar"><h1>Web y contenido</h1><div class="topActs">',
'    <button class="sm" onclick="doAction(\'syncContenido\',{},\'Publicando inicio, colecciones, guías y contenido.js…\')">📤 Publicar contenido</button>',
'    <button class="pri sm" onclick="doAction(\'syncTodo\',{},\'Publicando TODO…\')">🚀 Publicar TODO</button>',
'  </div></div>',
'  <div class="subTabs">',
'    <button class="${WEB_TAB==="content"?"act":""}" onclick="WEB_TAB=\'content\';render()">📚 Contenido (${totCont})</button>',
'    <button class="${WEB_TAB==="colecciones"?"act":""}" onclick="WEB_TAB=\'colecciones\';render()">✨ Colecciones (${cols.length})</button>',
'    <button class="${WEB_TAB==="inicio"?"act":""}" onclick="WEB_TAB=\'inicio\';render()">🏠 Portada y marca</button>',
'    <button class="${WEB_TAB==="imagenes"?"act":""}" onclick="WEB_TAB=\'imagenes\';render()">🖼️ Imágenes</button>',
'  </div>${bodyHtml}`;',
'}',
'const COL_THEMES=[',
'  {hex:"#0C1F19",name:"Verde bosque (Navidad / Terra)"},',
'  {hex:"#7F1D1D",name:"Burdeos (San Valentín)"},',
'  {hex:"#831843",name:"Rosa editorial (Día de la Madre)"},',
'  {hex:"#3B0764",name:"Morado oscuro (Halloween)"},',
'  {hex:"#0F172A",name:"Azul noche (Black Friday / Invierno)"},',
'  {hex:"#78350F",name:"Ámbar dorado (Otoño / Fiesta)"},',
'  {hex:"#14532D",name:"Verde hoja (Primavera / Jardín)"}',
'];',
'function openCollectionPreset(pi){',
'  const list=[',
'    {etiqueta:"🎄 Colección Navidad",titulo:"Regalos para esta Navidad",subtitulo:"Edición limitada hecha bajo demanda. Encarga antes del 15 de diciembre.",cat:"navidad",color:"#0C1F19"},',
'    {etiqueta:"🌹 San Valentín",titulo:"Detalles únicos para San Valentín",subtitulo:"Regalos personalizados impresos en 3D con el nombre o fecha que elijas.",cat:"",color:"#7F1D1D"},',
'    {etiqueta:"🎃 Edición Halloween",titulo:"Decoración y figuras de Halloween",subtitulo:"Lámparas, portavelas y piezas temáticas para sorprender este octubre.",cat:"",color:"#3B0764"},',
'    {etiqueta:"💐 Día de la Madre",titulo:"Un detalle hecho solo para ella",subtitulo:"Jarrones, litofanías y regalos con foto o dedicatoria grabada.",cat:"",color:"#831843"},',
'    {etiqueta:"🖤 Black Friday",titulo:"Selección especial Black Friday",subtitulo:"Nuestras piezas más buscadas en packs y ediciones limitadas.",cat:"",color:"#0F172A"},',
'    {etiqueta:"🌸 Primavera",titulo:"Colección Primavera en casa",subtitulo:"Maceteros geométricos, jarrones y color para renovar cualquier rincón.",cat:"",color:"#14532D"}',
'  ];',
'  openCollection(-1,list[pi]||null);',
'}',
'function openCollection(idx,preset){',
'  const base=idx>=0?(DB.colecciones||[])[idx]:Object.assign({row:0,id:"",etiqueta:"✨ Colección",titulo:"",subtitulo:"",cat:"",ids:[],idsText:"",btnText:"Ver la colección →",color:"#0C1F19",activa:true},preset||{});',
'  const curIds=base.ids&&base.ids.length?base.ids:(base.idsText?base.idsText.split(",").map(x=>x.trim()).filter(Boolean):[]);',
'  const catOpts=`<option value="">(todas / enlace al catálogo)</option>`+(DB.categorias||[]).map(c=>`<option value="${esc(c.id)}" ${c.id===base.cat?"selected":""}>${esc(c.name)} (${esc(c.id)})</option>`).join("");',
'  const pSel=(slot,cur)=>`<select id="colP${slot}"><option value="">(automático de la categoría)</option>${(DB.productos||[]).map(p=>`<option value="${esc(p.id)}" ${p.id===cur?"selected":""}>${esc(p.nombre)} (${esc(p.id)})</option>`).join("")}</select>`;',
'  const colOpts=COL_THEMES.map(t=>`<option value="${t.hex}" ${t.hex.toLowerCase()===(base.color||"").toLowerCase()?"selected":""}>${esc(t.name)}</option>`).join("")+(COL_THEMES.some(t=>t.hex.toLowerCase()===(base.color||"").toLowerCase())?"":`<option value="${esc(base.color)}" selected>${esc(base.color)}</option>`);',
'  const body=`<div class="grid2">',
'    <div><label class="lbl">Etiqueta superior</label><input id="colEt" value="${esc(base.etiqueta)}" placeholder="Ej: 🌹 San Valentín"></div>',
'    <div><label class="lbl">ID (vacío = auto)</label><input id="colId" value="${esc(base.id)}" placeholder="san-valentin"></div>',
'  </div>',
'  <label class="lbl">Título principal * (usa | para salto de línea)</label><input id="colTi" value="${esc(base.titulo)}" placeholder="Ej: Detalles únicos para San Valentín">',
'  <label class="lbl">Subtítulo / descripción</label><textarea id="colSu" rows="2" placeholder="Frase breve que anime a reservar…">${esc(base.subtitulo)}<\\/textarea>',
'  <div class="grid2">',
'    <div><label class="lbl">Categoría vinculada (botón y auto)</label><select id="colCat">${catOpts}</select></div>',
'    <div><label class="lbl">Color de fondo</label><select id="colClr">${colOpts}</select></div>',
'  </div>',
'  <label class="lbl">3 productos destacados en la tarjeta (opcional: si los dejas vacíos coge de la categoría)</label>',
'  <div class="grid3">${pSel(1,curIds[0]||"")}${pSel(2,curIds[1]||"")}${pSel(3,curIds[2]||"")}</div>',
'  <label class="lbl">Texto del botón</label><input id="colBtn" value="${esc(base.btnText||"Ver la colección →")}" placeholder="Ver la colección →">',
'  <label class="chk" style="margin-top:12px"><input type="checkbox" id="colAct" ${base.activa?"checked":""}> Activa en la portada (desmárcala para guardarla sin borrar)</label>`;',
'  const foot=`${base.row>=2?`<button class="danger sm" onclick="if(confirm(\'¿Eliminar esta colección definitivamente?\')){closeModal();doAction(\'deleteCollection\',{row:${base.row}},\'Eliminando colección…\')}">🗑️ Eliminar</button>`:""}<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveCollection(${base.row||0})">Guardar colección</button>`;',
'  openModal(idx>=0?"Editar colección":"Nueva colección de temporada",body,foot);',
'}',
'function saveCollection(row){',
'  const picked=[val("colP1"),val("colP2"),val("colP3")].filter(Boolean);',
'  const payload={row,id:val("colId"),etiqueta:val("colEt"),titulo:val("colTi"),subtitulo:val("colSu"),cat:val("colCat"),idsText:picked.join(", "),btnText:val("colBtn"),color:val("colClr"),activa:chk("colAct")};',
'  closeModal();',
'  doAction("saveCollection",payload,"Guardando colección…");',
'}',
'function openContentPicker(){',
'  const body=`<p class="muted" style="margin-bottom:12px">Elige qué tipo de contenido quieres crear. Cada uno abre su propio formulario adaptado:</p>',
'  <div class="typeGrid">',
'    <button class="typePick" onclick="openGuide(-1,\'guia\')"><b>📖 Guía práctica</b><small>Consejos rápidos con lista visual de puntos clave (ej: materiales, litofanías, cuidado).</small></button>',
'    <button class="typePick" onclick="openGuide(-1,\'blog\')"><b>✍️ Artículo de Blog</b><small>Post completo con foto de portada, fecha y secciones (subtítulo + párrafo).</small></button>',
'    <button class="typePick" onclick="openCaso(-1)"><b>🏆 Caso de éxito (A medida)</b><small>Proyecto real con ficha técnica (material, medidas, plazo), proceso y fotos extra.</small></button>',
'    <button class="typePick" onclick="openTrabajo(-1)"><b>🖼️ Foto rápida (Galería)</b><small>Imagen con título y frase corta para la galería visual de «A medida».</small></button>',
'  </div>`;',
'  openModal("¿Qué quieres publicar?",body,`<button onclick="closeModal()">Cancelar</button>`);',
'}',
'function saveInicio(){',
'  const values={}; document.querySelectorAll("[data-ini]").forEach(el=>{values[el.dataset.ini]=el.value;});',
'  doAction("saveInicio",{values},"Guardando InicioWeb…");',
'}',
'function renderGuidePts(){',
'  const box=document.getElementById("gptsList"); if(!box) return;',
'  box.innerHTML=EDIT_GUIDE_PTS.map((pt,i)=>`<div class="row" style="gap:6px;margin-bottom:6px"><span style="color:var(--pri-hi);font-weight:800;min-width:14px">•</span><input value="${esc(pt)}" placeholder="Escribe un punto clave…" oninput="EDIT_GUIDE_PTS[${i}]=this.value" style="flex:1"><button type="button" class="danger sm" onclick="remGuidePt(${i})">✕</button></div>`).join("");',
'}',
'function addGuidePt(){EDIT_GUIDE_PTS.push("");renderGuidePts();const ins=document.querySelectorAll("#gptsList input");if(ins.length)ins[ins.length-1].focus();}',
'function remGuidePt(i){EDIT_GUIDE_PTS.splice(i,1);if(!EDIT_GUIDE_PTS.length)EDIT_GUIDE_PTS.push("");renderGuidePts();}',
'function renderBlogSecs(){',
'  const box=document.getElementById("bsecsList"); if(!box) return;',
'  box.innerHTML=EDIT_BLOG_SECS.map((s,i)=>`<div class="filRow"><div class="row" style="margin-bottom:6px"><b style="font-size:12px">Sección ${i+1}</b><button type="button" class="danger sm" onclick="remBlogSec(${i})">✕</button></div>',
'    <input value="${esc(s.sub||"")}" placeholder="Subtítulo (opcional)" oninput="EDIT_BLOG_SECS[${i}].sub=this.value" style="margin-bottom:6px">',
'    <textarea rows="3" placeholder="Texto del párrafo…" oninput="EDIT_BLOG_SECS[${i}].body=this.value">${esc(s.body||"")}<\\/textarea></div>`).join("");',
'}',
'function addBlogSec(){EDIT_BLOG_SECS.push({sub:"",body:""});renderBlogSecs();}',
'function remBlogSec(i){EDIT_BLOG_SECS.splice(i,1);if(!EDIT_BLOG_SECS.length)EDIT_BLOG_SECS.push({sub:"",body:""});renderBlogSecs();}',
'function openGuide(idx,forceTipo){',
'  const g=idx>=0?DB.guias[idx]:{row:0,id:"",tipo:forceTipo||"guia",tag:forceTipo==="blog"?"Blog":"Guía",title:"",intro:"",points:"",fecha:"",cover:"",sections:[],activo:true};',
'  const tipo=forceTipo||g.tipo||"guia";',
'  let body=`<input type="hidden" id="gtipo" value="${tipo}">',
'    <div class="grid2"><div><label class="lbl">Etiqueta</label><input id="gtag" value="${esc(g.tag)}"></div><div><label class="lbl">ID (auto)</label><input id="gid" value="${esc(g.id)}"></div></div>',
'    <label class="lbl">Título *</label><input id="gtit" value="${esc(g.title)}">`;',
'  if(tipo==="blog"){',
'    EDIT_BLOG_SECS=(g.sections&&g.sections.length)?g.sections.map(x=>({sub:x.sub||"",body:x.body||""})):[{sub:"",body:""}];',
'    body+=`<div class="grid2"><div><label class="lbl">Fecha (ej: Diciembre 2026)</label><input id="gfec" value="${esc(g.fecha||"")}"></div>',
'      <div><label class="lbl">Foto de portada</label><div class="upRow"><input id="gcov" value="${esc(g.cover||"")}" placeholder="img/blog-ejemplo.jpg"><label class="upBtn">📷<input type="file" accept="image&#47;*" style="display:none" onchange="uploadImgToInput(this,\'gcov\',\'blog-\'+(val(\'gid\')||val(\'gtit\')))"></label></div></div></div>',
'    <label class="lbl">Resumen / entradilla</label><textarea id="gint" rows="2">${esc(g.intro)}<\\/textarea>',
'    <div class="row" style="margin-top:10px;margin-bottom:6px"><label class="lbl" style="margin:0">Secciones del artículo</label><button type="button" class="sm" onclick="addBlogSec()">+ Añadir sección</button></div>',
'    <div id="bsecsList"></div>`;',
'  } else {',
'    EDIT_GUIDE_PTS=splitGuidePtsClient(g.points);',
'    body+=`<label class="lbl">Introducción</label><textarea id="gint" rows="2">${esc(g.intro)}<\\/textarea>',
'    <div class="row" style="margin-top:10px;margin-bottom:6px"><label class="lbl" style="margin:0">Puntos clave (sin punto y coma)</label><button type="button" class="sm" onclick="addGuidePt()">+ Añadir punto</button></div>',
'    <div id="gptsList"></div>`;',
'  }',
'  body+=`<label class="chk" style="margin-top:10px"><input type="checkbox" id="gact" ${g.activo?"checked":""}> Activo en la web</label>`;',
'  const foot=`${g.row>=2?`<button class="danger sm" onclick="if(confirm(\'¿Eliminar?\')){closeModal();doAction(\'deleteGuide\',{row:${g.row}},\'Borrando…\')}">Eliminar</button>`:""}<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveGuide(${g.row||0})">Guardar</button>`;',
'  openModal((idx>=0?"Editar ":"Nuevo ")+(tipo==="blog"?"artículo de Blog":"guía práctica"),body,foot);',
'  if(tipo==="blog") renderBlogSecs(); else renderGuidePts();',
'}',
'function saveGuide(row){',
'  const tipo=val("gtipo")||"guia";',
'  const cleanPts=tipo==="guia"?EDIT_GUIDE_PTS.map(x=>String(x||"").replace(/^\\s*[•\\-*]+\\s*/,"").trim()).filter(Boolean).map(x=>"• "+x).join("\\n"):"";',
'  const payload={',
'    row:row||0, tipo, id:val("gid"), tag:val("gtag"), title:val("gtit"), intro:val("gint"),',
'    points:cleanPts, activo:chk("gact"),',
'    fecha:document.getElementById("gfec")?val("gfec"):"",',
'    cover:document.getElementById("gcov")?val("gcov"):"",',
'    sections:tipo==="blog"?EDIT_BLOG_SECS:[]',
'  };',
'  closeModal();',
'  doAction("saveGuide",payload,"Guardando contenido…");',
'}',
'function renderCasoFotos(){',
'  const box=document.getElementById("cfotosList"); if(!box) return;',
'  box.innerHTML=EDIT_CASO_FOTOS.map((f,i)=>`<div class="upRow" style="margin-bottom:6px"><input id="cf_${i}" value="${esc(f)}" placeholder="img/caso-1.jpg" oninput="EDIT_CASO_FOTOS[${i}]=this.value">',
'    <label class="upBtn">📷<input type="file" accept="image&#47;*" style="display:none" onchange="uploadImgToInput(this,\'cf_${i}\',\'caso-\'+(val(\'cid\')||val(\'ctit\'))+\'-${i+1}\')"></label>',
'    <button type="button" class="danger sm" onclick="EDIT_CASO_FOTOS.splice(${i},1);renderCasoFotos()">✕</button></div>`).join("");',
'}',
'function openCaso(idx){',
'  const c=idx>=0?DB.casos[idx]:{row:0,id:"",titulo:"",fecha:"",portada:"",resumen:"",material:"",medidas:"",plazo:"",encargo:"",proceso:"",resultado:"",fotos:"",activo:true};',
'  EDIT_CASO_FOTOS=splitGuidePtsClient(c.fotos).filter(Boolean);',
'  const body=`<div class="grid2"><div><label class="lbl">Título del proyecto *</label><input id="ctit" value="${esc(c.titulo)}"></div><div><label class="lbl">ID (auto)</label><input id="cid" value="${esc(c.id)}"></div></div>',
'  <div class="grid2"><div><label class="lbl">Fecha</label><input id="cfec" value="${esc(c.fecha)}" placeholder="Ej: Diciembre 2026"></div>',
'    <div><label class="lbl">Foto de portada</label><div class="upRow"><input id="cpor" value="${esc(c.portada)}" placeholder="img/caso-ejemplo.jpg"><label class="upBtn">📷 Subir<input type="file" accept="image&#47;*" style="display:none" onchange="uploadImgToInput(this,\'cpor\',\'caso-\'+(val(\'cid\')||val(\'ctit\')))"></label></div></div></div>',
'  <label class="lbl">Resumen corto</label><textarea id="cres" rows="2">${esc(c.resumen)}<\\/textarea>',
'  <div class="grid3"><div><label class="lbl">Material</label><input id="cmat" value="${esc(c.material)}" placeholder="PLA+ blanco"></div><div><label class="lbl">Medidas</label><input id="cmed" value="${esc(c.medidas)}" placeholder="12 cm alto"></div><div><label class="lbl">Plazo</label><input id="cpla" value="${esc(c.plazo)}" placeholder="5 días"></div></div>',
'  <label class="lbl">1. El encargo (qué pidió el cliente)</label><textarea id="cenc" rows="2">${esc(c.encargo)}<\\/textarea>',
'  <label class="lbl">2. Cómo lo hicimos (diseño e impresión)</label><textarea id="cpro" rows="2">${esc(c.proceso)}<\\/textarea>',
'  <label class="lbl">3. El resultado</label><textarea id="crst" rows="2">${esc(c.resultado)}<\\/textarea>',
'  <div class="row" style="margin-top:10px;margin-bottom:6px"><label class="lbl" style="margin:0">Fotos extra del proceso</label><button type="button" class="sm" onclick="EDIT_CASO_FOTOS.push(\'\');renderCasoFotos()">+ Añadir foto</button></div>',
'  <div id="cfotosList"></div>',
'  <label class="chk" style="margin-top:10px"><input type="checkbox" id="cact" ${c.activo?"checked":""}> Activo en la web</label>`;',
'  const foot=`${c.row>=2?`<button class="danger sm" onclick="if(confirm(\'¿Eliminar caso?\')){closeModal();doAction(\'deleteCaso\',{row:${c.row}},\'Borrando…\')}">Eliminar</button>`:""}<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveCaso(${c.row||0})">Guardar caso</button>`;',
'  openModal(idx>=0?"Editar caso de éxito":"Nuevo caso de éxito",body,foot);',
'  renderCasoFotos();',
'}',
'function saveCaso(row){',
'  const payload={row:row||0,id:val("cid"),titulo:val("ctit"),fecha:val("cfec"),portada:val("cpor"),resumen:val("cres"),material:val("cmat"),medidas:val("cmed"),plazo:val("cpla"),encargo:val("cenc"),proceso:val("cpro"),resultado:val("crst"),fotos:EDIT_CASO_FOTOS.map(x=>String(x||"").trim()).filter(Boolean).join("\\n"),activo:chk("cact")};',
'  closeModal(); doAction("saveCaso",payload,"Guardando caso de éxito…");',
'}',
'function openTrabajo(idx){',
'  const t=idx>=0?DB.trabajos[idx]:{row:0,img:"",titulo:"",texto:"",activo:true};',
'  const body=`<label class="lbl">Foto *</label><div class="upRow"><input id="timg" value="${esc(t.img)}" placeholder="img/a-medida-7.jpg"><label class="upBtn">📷 Subir foto<input type="file" accept="image&#47;*" style="display:none" onchange="uploadImgToInput(this,\'timg\',\'a-medida-\'+(val(\'ttit\')||Date.now()))"></label></div>',
'  <label class="lbl">Título</label><input id="ttit" value="${esc(t.titulo)}" placeholder="Ej: Llavero personalizado para peña">',
'  <label class="lbl">Frase descriptiva</label><input id="ttxt" value="${esc(t.texto)}" placeholder="Opcional">',
'  <label class="chk" style="margin-top:10px"><input type="checkbox" id="tact" ${t.activo?"checked":""}> Activo en la web</label>`;',
'  const foot=`${t.row>=2?`<button class="danger sm" onclick="if(confirm(\'¿Eliminar foto?\')){closeModal();doAction(\'deleteTrabajo\',{row:${t.row}},\'Borrando…\')}">Eliminar</button>`:""}<button onclick="closeModal()">Cancelar</button><button class="pri" onclick="saveTrabajo(${t.row||0})">Guardar</button>`;',
'  openModal(idx>=0?"Editar foto de galería":"Nueva foto de galería",body,foot);',
'}',
'function saveTrabajo(row){',
'  const payload={row:row||0,img:val("timg"),titulo:val("ttit"),texto:val("ttxt"),activo:chk("tact")};',
'  closeModal(); doAction("saveTrabajo",payload,"Guardando foto…");',
'}',

'/* === 8. AJUSTES DEL TALLER === */',
'function viewSettings(){',
'  const c=DB.config;',
'  return `<div class="topBar"><h1>Ajustes del taller</h1><button class="pri sm" onclick="saveCfg()">💾 Guardar ajustes</button></div>',
'  <div class="infoNote">Estos valores se usan para calcular automáticamente el <b>coste y PVP</b> de todos tus productos y packs. Si cambias alguno, pulsa después <b>Recalcular precios</b>.</div>',
'  <div class="card"><div class="cardHd"><h3>💶 Precios, márgenes e impuestos</h3><span class="muted">Hoja Config</span></div>',
'    <div class="grid2">',
'      <div><label class="lbl">Coste por hora de trabajo (€)</label><input id="cfHora" type="number" step="0.1" value="${c.costoHora}"><span class="hint">Tu tiempo manual (preparar, quitar soportes, embalar).</span></div>',
'      <div><label class="lbl">Embalaje por pieza (€)</label><input id="cfEmb" type="number" step="0.05" value="${c.embalaje}"><span class="hint">Coste medio de bolsa, caja, etiqueta o protección.</span></div>',
'      <div><label class="lbl">IVA (0.21 = 21 %)</label><input id="cfIva" type="number" step="0.01" value="${c.ivaRate}"><span class="hint">Impuesto incluido en el precio final al cliente.</span></div>',
'      <div><label class="lbl">Reserva IRPF (0.20 = 20 %)</label><input id="cfIrpf" type="number" step="0.01" value="${c.bufferIRPF}"><span class="hint">Estimación que apartas de beneficio para Hacienda.</span></div>',
'      <div><label class="lbl">Modo de redondeo PVP</label><select id="cfRed">${["Exacto",".50 / .90",".90",".50","Entero"].map(r=>`<option ${r===c.redondeo?"selected":""}>${r}</option>`).join("")}</select><span class="hint">Deja precios comerciales limpios (ej: 14,90 €).</span></div>',
'      <div><label class="lbl">Alerta stock bajo (gramos)</label><input id="cfAl" type="number" value="${c.stockAlerta}"><span class="hint">Avisa en rojo cuando a una bobina le quede menos de esto.</span></div>',
'    </div>',
'  </div>',
'  <div class="card"><div class="cardHd"><h3>📄 Facturación y control de stock</h3></div>',
'    <div class="grid2">',
'      <div><label class="lbl">Serie de factura (prefijo)</label><input id="cfSer" value="${esc(c.serieFactura)}"><span class="hint">Prefijo del año fiscal (ej: 2026 → 2026-0001).</span></div>',
'      <div><label class="lbl">Siguiente nº de factura</label><input id="cfSig" type="number" min="1" value="${c.sigFactura}"><span class="hint">Aumenta solo al emitir cada factura. No dejes huecos.</span></div>',
'    </div>',
'    <label class="chk" style="margin-top:12px"><input type="checkbox" id="cfAutoSt" ${c.descontarStockAuto?"checked":""}> Descontar filamento del stock automáticamente al pasar a «En fabricación»</label>',
'    <span class="hint" style="margin-left:26px">Recomendado activado: evita descontar pedidos que se cancelen antes de imprimir y nunca descuenta dos veces el mismo pedido.</span>',
'  </div>',
'  <div class="card"><div class="cardHd"><h3>🛠️ Mantenimiento y pruebas</h3></div>',
'    <div class="grid2" style="gap:8px">',
'      <div><button class="sm" style="width:100%;text-align:left" onclick="doAction(\'recalcAll\',{},\'Recalculando todos los productos y packs…\')">🔄 Recalcular precios</button><span class="hint">Aplica nuevos costes, IVA o redondeo a todo el catálogo.</span></div>',
'      <div><button class="sm" style="width:100%;text-align:left" onclick="doAction(\'upgradeSheets\',{},\'Creando / reparando hojas…\')">✨ Revisar / reparar hojas</button><span class="hint">Crea columnas o pestañas que falten sin borrar datos.</span></div>',
'      <div><button class="sm" style="width:100%;text-align:left" onclick="doAction(\'refreshFinanzas\',{},\'Sincronizando Finanzas y Clientes…\')">💰 Sync Finanzas y Clientes</button><span class="hint">Actualiza resúmenes mensuales y fichas de clientes.</span></div>',
'      <div><button class="sm" style="width:100%;text-align:left" onclick="doAction(\'testGitHub\',{},\'Probando conexión GitHub…\')">🧪 Test conexión GitHub</button><span class="hint">Comprueba que la publicación automática de la web funciona.</span></div>',
'    </div>',
'  </div>`;',
'}',
'function saveCfg(){',
'  doAction("saveConfig",{',
'    costoHora:val("cfHora"),embalaje:val("cfEmb"),ivaRate:val("cfIva"),bufferIRPF:val("cfIrpf"),',
'    redondeo:val("cfRed"),stockAlerta:val("cfAl"),serieFactura:val("cfSer"),sigFactura:val("cfSig"),',
'    descontarStockAuto:chk("cfAutoSt")',
'  },"Guardando ajustes…");',
'}',

'function val(id){const el=document.getElementById(id);return el?el.value.trim():"";}',
'function chk(id){const el=document.getElementById(id);return !!(el&&el.checked);}',

'window.__ADMIN_BOOTED__=true;',
'initAuth();',
'</script></body></html>'
  ].join('\n');

  return tpl
    .replace(/__BRAND__/g, () => safeBrand)
    .replace('__AUTH_SUB__', () => initSub)
    .replace('__AUTH_LBL__', () => initLbl)
    .replace('__AUTH_CONFIRM_CLS__', () => initConfirmCls)
    .replace('__AUTH_BTN__', () => initBtn)
    .replace('__EXEC_URL__', () => execUrlJson)
    .replace('__INIT_AUTH__', () => initAuthJson);
}
