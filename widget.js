// Widgets para iPhone con Scriptable: racha, y pasos con calorías. Una web instalada no puede poner widgets: Pulso le pasa la racha a Scriptable y él la dibuja.
{
const GUION = 'Pulso', D = () => window.Pulso.D, p2 = n => String(n).padStart(2, '0');
const texto = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, mas = (f, n) => { const [a, m, d] = f.split('-').map(Number); return texto(new Date(a, m - 1, d + n, 12)); };

// u: último día entrenado, n: racha que termina ahí, m: mejor racha, s: días entrenados de los últimos siete. Solo eso sale de Pulso.
function datos(hoy = texto(new Date())) {
  const l = [...new Set(D().hist.map(h => h.f))].filter(f => /^\d{4}-\d\d-\d\d$/.test(f) && f <= hoy).sort(); let n = 0, m = 0, ant = '';
  for (const f of l) { n = ant && mas(ant, 1) === f ? n + 1 : 1; m = Math.max(m, n); ant = f; }
  return { u: ant, n, m, s: l.filter(f => f > mas(hoy, -7)).join('_') };
}
const enlace = () => `scriptable:///run?${new URLSearchParams({ scriptName: GUION, ...datos() })}`;
const esIphone = () => !window.PulsoNativo && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

const codigo = String.raw`// Pulso: widget de racha para Scriptable. Este guion tiene que llamarse "Pulso".
const fm = FileManager.local(), archivo = fm.joinPath(fm.documentsDirectory(), 'pulso-racha.json');
const p2 = n => String(n).padStart(2, '0'), dia = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const mover = n => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); };
const esFecha = f => /^\d{4}-\d\d-\d\d$/.test(f), numero = v => Math.min(99999, Math.max(0, Math.floor(Number(v)) || 0));

const q = args.queryParameters || {}, llego = q.n !== undefined;
if (llego) fm.writeString(archivo, JSON.stringify({ u: esFecha(q.u) ? q.u : '', n: numero(q.n), m: numero(q.m), s: String(q.s || '').split('_').filter(esFecha) }));
let g = null; try { if (fm.fileExists(archivo)) g = JSON.parse(fm.readString(archivo)); } catch (e) {}

const hoy = dia(mover(0)), hecho = !!g && !!g.u && g.u >= hoy, vale = hecho || (!!g && g.u === dia(mover(-1)));
const racha = vale ? g.n : 0, unidad = racha === 1 ? 'día de racha' : 'días de racha';
const estado = !g ? 'Abrí Pulso y actualizá' : hecho ? 'Hoy cumplido' : racha ? 'Te falta hoy' : 'Empezá hoy';
const C = { fondo: new Color('#0b0b0c'), lima: new Color('#a9ff1f'), gris: new Color('#b4b4bc'), blanco: new Color('#ffffff'), sobre: new Color('#0b0f02'), dia: new Color('#26262a'), fuego: new Color('#ff7433'), apagado: new Color('#5a5a62') };

function escribir(en, t, fuente, color) { const x = en.addText(String(t)); x.font = fuente; if (color) x.textColor = color; x.lineLimit = 1; x.minimumScaleFactor = 0.5; return x; }
function llama(en, lado, color) { const i = en.addImage(SFSymbol.named('flame.fill').image); i.imageSize = new Size(lado, lado); i.tintColor = color; }
function base() { const w = new ListWidget(); w.refreshAfterDate = new Date(Math.min(Date.now() + 15 * 60000, new Date(mover(1)).setHours(0, 0, 5, 0))); return w; }

function chico() {
  const w = base(); w.backgroundColor = C.fondo; w.setPadding(14, 14, 14, 14);
  const f = w.addStack(); f.centerAlignContent(); llama(f, 38, racha ? C.fuego : C.apagado); f.addSpacer(6); escribir(f, racha, Font.blackSystemFont(46), C.blanco);
  w.addSpacer(8); escribir(w, unidad, Font.boldSystemFont(15), C.blanco); w.addSpacer(3); escribir(w, estado, Font.mediumSystemFont(13), hecho ? C.lima : C.gris);
  return w;
}
function mediano() {
  const w = base(); w.backgroundColor = C.fondo; w.setPadding(14, 16, 14, 16);
  const f = w.addStack(); f.centerAlignContent(); llama(f, 40, racha ? C.fuego : C.apagado); f.addSpacer(6); escribir(f, racha, Font.blackSystemFont(44), C.blanco); f.addSpacer(10);
  const t = f.addStack(); t.layoutVertically(); escribir(t, unidad, Font.boldSystemFont(16), C.blanco); t.addSpacer(2); escribir(t, estado, Font.mediumSystemFont(13), hecho ? C.lima : C.gris);
  f.addSpacer(); if (g && g.m) escribir(f, 'Mejor: ' + g.m, Font.mediumSystemFont(12), C.gris);
  w.addSpacer(12); const s = w.addStack(), h = (new Date().getDay() + 6) % 7;
  for (let i = 0; i < 7; i++) {
    const si = !!g && g.s.includes(dia(mover(i - h))), b = s.addStack(); b.size = new Size(32, 32); b.cornerRadius = 16; b.centerAlignContent(); b.backgroundColor = si ? C.lima : C.dia;
    if (i === h && !si) { b.borderWidth = 2; b.borderColor = C.lima; }
    escribir(b, 'LMMJVSD'[i], Font.boldSystemFont(13), si ? C.sobre : i === h ? C.blanco : C.gris); if (i < 6) s.addSpacer();
  }
  return w;
}
function circular() { const w = base(); w.addAccessoryWidgetBackground = true; const v = w.addStack(); v.layoutVertically(); for (const pone of [x => llama(x, 16, C.blanco), x => escribir(x, racha, Font.blackSystemFont(20))]) { const f = v.addStack(); f.addSpacer(); pone(f); f.addSpacer(); } return w; }
function rectangular() { const w = base(), f = w.addStack(); f.centerAlignContent(); llama(f, 26, C.blanco); f.addSpacer(6); const t = f.addStack(); t.layoutVertically(); escribir(t, racha + ' ' + unidad, Font.boldSystemFont(15)); escribir(t, estado, Font.mediumSystemFont(12)); return w; }
function linea() { const w = base(); escribir(w, racha + ' ' + unidad, Font.mediumSystemFont(13)); return w; }

if (config.runsInWidget) {
  const tipo = config.widgetFamily;
  Script.setWidget(tipo === 'accessoryCircular' ? circular() : tipo === 'accessoryRectangular' ? rectangular() : tipo === 'accessoryInline' ? linea() : tipo === 'small' ? chico() : mediano());
} else if (llego) {
  const a = new Alert(); a.title = racha + ' ' + unidad; a.message = 'Guardado. El widget puede tardar unos minutos en cambiar.'; a.addAction('Listo'); await a.present();
} else await mediano().presentMedium();
Script.complete();
`;
// Pasos y calorías: ni una web ni Scriptable pueden leer Salud. Los lee un atajo de Atajos y se los pasa a este guion como texto, uno por renglón.
const codigoSalud = String.raw`// Pulso: widget de pasos y calorías para Scriptable. Este guion y el atajo tienen que llamarse "Pulso Salud".
const fm = FileManager.local(), archivo = fm.joinPath(fm.documentsDirectory(), 'pulso-salud.json');
const p2 = n => String(n).padStart(2, '0'), ahora = new Date(), hoy = ahora.getFullYear() + '-' + p2(ahora.getMonth() + 1) + '-' + p2(ahora.getDate());

// Entiende 8432, 8.432, 8,432.5 y 312,45. Tres cifras después del último signo son miles, salvo que el total sea imposible.
function numero(t, tope) {
  t = String(t === undefined || t === null ? '' : t).replace(/[^\d.,]/g, '').replace(/^[.,]+|[.,]+$/g, ''); if (!t) return null;
  const i = Math.max(t.lastIndexOf('.'), t.lastIndexOf(',')), junto = Number(t.replace(/[.,]/g, '')); if (i < 0) return junto <= tope ? junto : null;
  const conDecimal = Number(t.slice(0, i).replace(/[.,]/g, '') + '.' + t.slice(i + 1)), miles = t.length - i - 1 === 3 && junto <= tope && !/^0/.test(t), v = Math.round(miles ? junto : conDecimal);
  return v <= tope ? v : null;
}
const conPuntos = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

let g = null; try { if (fm.fileExists(archivo)) g = JSON.parse(fm.readString(archivo)); } catch (e) {}
const crudo = args.shortcutParameter, llego = crudo !== undefined && crudo !== null; let leido = false;
if (llego) {
  const r = Array.isArray(crudo) ? crudo : String(crudo).split(/\r?\n/), p = numero(r[0], 200000), c = numero(r[1], 20000), antes = g && g.f === hoy ? g : {};
  leido = p !== null || c !== null;   // con el iPhone bloqueado Salud no contesta: se deja lo que había
  if (leido) { g = { f: hoy, h: p2(ahora.getHours()) + ':' + p2(ahora.getMinutes()), p: p !== null ? p : antes.p, c: c !== null ? c : antes.c }; fm.writeString(archivo, JSON.stringify(g)); }
}
const hay = !!g && g.f === hoy, ver = v => hay && typeof v === 'number' ? conPuntos(v) : '–', pasos = ver(g && g.p), kcal = ver(g && g.c), estado = hay ? 'Hoy, ' + g.h : 'Tocá para actualizar';
const C = { fondo: new Color('#0b0b0c'), lima: new Color('#a9ff1f'), gris: new Color('#b4b4bc'), blanco: new Color('#ffffff'), fuego: new Color('#ff7433') };

function escribir(en, t, fuente, color) { const x = en.addText(String(t)); x.font = fuente; if (color) x.textColor = color; x.lineLimit = 1; x.minimumScaleFactor = 0.5; return x; }
function icono(en, n, lado, color) { const i = en.addImage(SFSymbol.named(n).image); i.imageSize = new Size(lado, lado); i.tintColor = color; }
function base() { const w = new ListWidget(); w.refreshAfterDate = new Date(Math.min(Date.now() + 15 * 60000, new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 1, 0, 0, 5).getTime())); w.url = 'shortcuts://run-shortcut?name=Pulso%20Salud'; return w; }
function dato(en, n, color, valor, unidad, z) {
  const f = en.addStack(); f.centerAlignContent(); icono(f, n, z * 0.8, color); f.addSpacer(6);
  const t = f.addStack(); t.layoutVertically(); escribir(t, valor, Font.blackSystemFont(z), C.blanco); escribir(t, unidad, Font.mediumSystemFont(12), C.gris);
}
function chico() {
  const w = base(); w.backgroundColor = C.fondo; w.setPadding(12, 14, 12, 14);
  dato(w, 'figure.walk', C.lima, pasos, 'pasos', 26); w.addSpacer(6); dato(w, 'flame.fill', C.fuego, kcal, 'kcal activas', 26); w.addSpacer(6); escribir(w, estado, Font.mediumSystemFont(11), C.gris); return w;
}
function mediano() {
  const w = base(); w.backgroundColor = C.fondo; w.setPadding(14, 18, 14, 18);
  const f = w.addStack(); f.centerAlignContent(); dato(f, 'figure.walk', C.lima, pasos, 'pasos', 36); f.addSpacer(); dato(f, 'flame.fill', C.fuego, kcal, 'kcal activas', 36);
  w.addSpacer(12); escribir(w, estado, Font.mediumSystemFont(12), C.gris); return w;
}
function circular() { const w = base(); w.addAccessoryWidgetBackground = true; const v = w.addStack(); v.layoutVertically(); for (const pone of [x => icono(x, 'figure.walk', 16, C.blanco), x => escribir(x, pasos, Font.blackSystemFont(15))]) { const f = v.addStack(); f.addSpacer(); pone(f); f.addSpacer(); } return w; }
function rectangular() { const w = base(); escribir(w, pasos + ' pasos', Font.boldSystemFont(15)); escribir(w, kcal + ' kcal', Font.boldSystemFont(15)); escribir(w, estado, Font.mediumSystemFont(11)); return w; }
function linea() { const w = base(); escribir(w, pasos + ' pasos, ' + kcal + ' kcal', Font.mediumSystemFont(13)); return w; }

if (config.runsInWidget) {
  const tipo = config.widgetFamily;
  Script.setWidget(tipo === 'accessoryCircular' ? circular() : tipo === 'accessoryRectangular' ? rectangular() : tipo === 'accessoryInline' ? linea() : tipo === 'small' ? chico() : mediano());
} else if (llego) Script.setShortcutOutput(leido ? pasos + ' pasos y ' + kcal + ' kcal' : 'Salud no pasó datos');
else await mediano().presentMedium();
Script.complete();
`;
const enUso = () => { try { return esIphone() && localStorage.getItem('pulso-widget') === '1'; } catch { return false; } };
window.WidgetRacha = { datos, enlace, codigo, codigoSalud, esIphone, enUso };
}
