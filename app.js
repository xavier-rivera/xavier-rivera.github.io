// Estado, guardado, navegación, planes, actividad y jugador. El HTML lo arma vistas.js.
{
const $ = (q, d = document) => d.querySelector(q), main = $('#main'), hoja = $('#hoja'), jug = $('#jugador');
const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fecha = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const correr = (f, n) => { const d = fecha(f); d.setDate(d.getDate() + n); return dia(d); };
const lunes = (f = dia()) => correr(f, -((fecha(f).getDay() + 6) % 7));
const entre = (v, a, b, def) => Number.isFinite(+v) && v !== '' && v != null ? Math.min(b, Math.max(a, +v)) : def;
const TABS = ['inicio', 'explorar', 'planes', 'actividad', 'crear', 'guardados'], PORNIVEL = 300, POREJ = 10, NADA = { q: '', tipo: '', zona: '', n: '', min: '', eq: '', l: '' };

// ---------- guardado: copia local + base privada de la cuenta ----------
// mod: cuándo cambió cada campo. Así un entrenamiento cargado en un equipo no pisa el plan elegido en otro.
const CAMPOS = ['fav', 'prop', 'perfil', 'plan', 'planesFin', 'voz', 'sonido'];
const PERFIL = { ini: 'AR', nombre: '', meta: 15, metaSem: 3, nivel: 'Principiante', obj: 'Cuerpo completo', edad: '18 a 64', eq: [], onb: false };
const vacio = () => ({ hist: [], borr: [], fav: [], prop: [], perfil: { ...PERFIL }, plan: null, planesFin: [], voz: true, sonido: true, upd: 0, desde: 0, mod: {} });
function normal(x) {                               // también convierte lo guardado por la primera versión
  const d = { ...vacio(), ...x }; d.perfil = { ...PERFIL, ...x?.perfil };
  if (!x?.mod) d.mod = Object.fromEntries(CAMPOS.filter(k => x && k in x).map(k => [k, d.upd || 0]));
  return d;
}
function unir(a, b) {
  a = normal(a); b = normal(b); const r = { ...a, mod: {} };
  for (const k of CAMPOS) { const ta = a.mod[k] || 0, tb = b.mod[k] || 0; r[k] = (ta >= tb ? a : b)[k]; r.mod[k] = Math.max(ta, tb); }
  if (r.plan && a.plan && b.plan && a.plan.id === b.plan.id && a.plan.ini === b.plan.ini) r.plan = { ...r.plan, hechos: { ...b.plan.hechos, ...a.plan.hechos } };
  r.upd = Math.max(a.upd, b.upd); r.desde = Math.max(a.desde, b.desde);
  r.borr = [...new Set([...a.borr, ...b.borr])].filter(i => i > r.desde).sort((x, y) => y - x).slice(0, 1000);
  const h = new Map(), fuera = new Set(r.borr);
  for (const x of [...b.hist, ...a.hist]) if (x.id > r.desde && !fuera.has(x.id)) h.set(x.id, { ...h.get(x.id), ...x });
  r.hist = ordenar([...h.values()]); return r;
}
const ordenar = h => h.sort((x, y) => y.f.localeCompare(x.f) || y.id - x.id).slice(0, 2000).map((x, i) => { if (i < 150 || !x.ej) return x; const { ej, ...r } = x; return r; });
let D = normal((() => { try { return JSON.parse(localStorage.getItem('pulso') || 'null'); } catch { return null; } })()), nube = null, subiendo = Promise.resolve();
const NAT = window.PulsoNativo || null;              // solo existe en la app instalada de iPhone o Android
const local = () => { const t = JSON.stringify(D); try { localStorage.setItem('pulso', t); } catch {} NAT?.escribir(t); };
function guardar(...campos) { D.upd = Date.now(); for (const k of campos) D.mod = { ...D.mod, [k]: D.upd }; local(); subir(); }
function subir() {
  if (!nube) return;
  subiendo = subiendo.then(async () => {
    const f = await nube.get(); if (f.metadata?.fromCache && !f.exists) return;
    if (f.exists) D = unir(D, f.data()); local(); await nube.set(JSON.parse(JSON.stringify(D)));
  }).catch(() => {});                              // queda en este dispositivo y se reintenta con el próximo cambio
}
const cargado = (async () => {
  if (NAT) try { const t = await NAT.leer(); if (t) { D = unir(D, JSON.parse(t)); local(); alPerfil(); if (!jug.open && !hoja.open) pintar(); } } catch {}
  try {
    const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.collection('data/users/' + id).doc('estado'), f = await ref.get(); nube = ref;
    if (f.exists) { D = unir(D, f.data()); local(); alPerfil(); if (onbAbierto() && !faltaOnb()) hoja.close(); if (!jug.open) pintar(); }
    if (D.upd) subir();
  } catch {}
})();

// ---------- cálculos ----------
const xp = () => D.hist.reduce((a, h) => a + (h.xp || 0), 0), nivel = (x = xp()) => 1 + Math.floor(x / PORNIVEL);
const minutos = l => Math.floor(l.reduce((a, h) => a + (h.seg || 0), 0) / 60), minHoy = () => minutos(D.hist.filter(h => h.f === dia()));
const desdeDia = f => D.hist.filter(h => h.f >= f && h.f <= dia());
function racha() { const s = new Set(D.hist.map(h => h.f)); let f = dia(), n = 0; if (!s.has(f)) f = correr(f, -1); while (s.has(f)) { n++; f = correr(f, -1); } return n; }
function mejorRacha() { let m = 0, n = 0, ant = ''; for (const f of [...new Set(D.hist.map(h => h.f))].sort()) { n = ant && correr(ant, 1) === f ? n + 1 : 1; m = Math.max(m, n); ant = f; } return m; }
const semana = () => [...'LMMJVSD'].map((d, i) => { const f = correr(lunes(), i); return { f, dia: d, min: minutos(D.hist.filter(h => h.f === f)), hoy: f === dia() }; });
const entrenosSemana = () => desdeDia(lunes()).length;
function totales(sub = U.sub) { const l = sub === 'semana' ? desdeDia(lunes()) : sub === 'mes' ? desdeDia(dia().slice(0, 8) + '01') : D.hist;
  return { entrenos: l.length, min: minutos(l), xp: l.reduce((a, h) => a + (h.xp || 0), 0), km: Math.round(l.reduce((a, h) => a + (h.km || 0), 0) * 10) / 10 }; }
function logros() {
  const n = D.hist.length, m = minutos(D.hist), r = mejorRacha(), por = {}; for (const h of D.hist) por[lunes(h.f)] = (por[lunes(h.f)] || 0) + 1;
  const sem = Math.max(0, ...Object.values(por)), km = D.hist.reduce((a, h) => a + (h.km || 0), 0), tipos = new Set(D.hist.map(h => rut(h.rid)?.tipo).filter(Boolean)).size;
  return [['uno', 'Primer paso', 'Completá tu primer entrenamiento', 'rayo', n, 1], ['diez', 'En marcha', 'Sumá 10 entrenamientos', 'correr', n, 10], ['cincuenta', 'Ya es costumbre', 'Sumá 50 entrenamientos', 'trofeo', n, 50],
    ['racha3', 'Tres seguidos', 'Entrená 3 días consecutivos', 'fuego', r, 3], ['racha7', 'Semana completa', 'Entrená 7 días consecutivos', 'fuego', r, 7], ['racha30', 'Mes encendido', 'Entrená 30 días consecutivos', 'fuego', r, 30],
    ['meta', 'Meta cumplida', `Hacé ${D.perfil.metaSem} entrenamientos en una semana`, 'calendario', sem, D.perfil.metaSem], ['min100', '100 minutos', 'Acumulá 100 minutos de movimiento', 'reloj', m, 100], ['min1000', '1.000 minutos', 'Acumulá 1.000 minutos de movimiento', 'reloj', m, 1000],
    ['nivel5', 'Nivel 5', 'Llegá al nivel 5', 'chispa', nivel(), 5], ['variado', 'De todo un poco', 'Probá 4 tipos de rutina', 'lista', tipos, 4], ['plan', 'Plan terminado', 'Completá un plan de entrenamiento', 'trofeo', D.planesFin.length, 1], ['km25', '25 kilómetros', 'Registrá 25 km en actividades', 'caminar', km, 25],
  ].map(([id, t, sub, ic, v, max]) => ({ id, t, sub, ic, ok: v >= max, avance: Math.min(1, v / max) }));
}
const ganados = () => logros().filter(l => l.ok).map(l => l.id), nuevos = antes => logros().filter(l => l.ok && !antes.includes(l.id));
const planDe = id => PLAN.find(p => p.id === id);
const diasPlan = p => p.semanas.flatMap((w, s) => w.map((r, d) => r ? `${s}-${d}` : null)).filter(Boolean);
function planHoy() {                               // s y d empiezan en 0; el día 0 es el día en que se empezó
  const a = D.plan, p = a && planDe(a.id); if (!p) return null;
  const todos = diasPlan(p), n = Math.max(0, Math.round((fecha(dia()) - fecha(a.ini)) / 864e5)); let s = Math.floor(n / 7), d = n % 7;
  if (s >= p.semanas.length) [s, d] = (todos.find(k => !a.hechos[k]) || todos[todos.length - 1]).split('-').map(Number);   // se pasó la fecha: lo que quedó pendiente
  return { plan: p, s, d, rut: rut(p.semanas[s][d]) || null, hecho: !!a.hechos[`${s}-${d}`], pct: todos.filter(k => a.hechos[k]).length / todos.length };
}
function marcarPlan(k) {                           // devuelve el plan si con esto quedó terminado
  const p = planDe(D.plan?.id); if (!p || !k) return null; D.plan = { ...D.plan, hechos: { ...D.plan.hechos, [k]: Date.now() } };
  if (!diasPlan(p).every(x => D.plan.hechos[x])) { guardar('plan'); return null; }
  D.planesFin = [...new Set([...D.planesFin, p.id])]; D.plan = null; guardar('plan', 'planesFin'); return p;
}

// ---------- estado de pantalla ----------
const U = { tab: 'inicio', q: '', f: { ...NADA }, slide: 0, sub: 'semana', foto: null, analizando: false, notaIA: '', plan: null, semana: 0, onb: 0, C: { eq: [], obj: 'Cuerpo completo', edad: '18 a 64', ritmo: 'Normal', min: 10, zona: 'todo', fijos: [] } };
delete U.f.q;
const cuidado = () => U.C.edad === '6 a 12' || U.C.edad === '65+';
function alPerfil() { const p = D.perfil; if (p.onb) Object.assign(U.C, { eq: [...(p.eq || [])], obj: p.obj || U.C.obj, edad: p.edad || U.C.edad }); if (cuidado() && U.C.ritmo === 'Intenso') U.C.ritmo = 'Normal'; }
let nueva = null;
const rut = id => RUT.find(r => r.id === id) || D.prop.find(r => r.id === id) || (nueva?.id === id ? nueva : null);
window.Pulso = { get D() { return D; }, get S() { return S; }, U, get J() { return J; }, rut, calc: { xp, nivel, racha, minHoy, semana, entrenosSemana, totales, logros, planHoy } };

// ---------- Salud (Apple Salud o Health Connect) ----------
// El permiso y los datos son de cada teléfono: no van a la copia de la cuenta.
const S = { hay: !!NAT, nombre: NAT?.salud.nombre || '', app: NAT?.plataforma || '', on: false, visto: false, estado: '', guarda: false, hoy: null, cargando: false };
try { Object.assign(S, JSON.parse(localStorage.getItem('pulso-salud') || '{}')); } catch {}
const saludLocal = () => { try { localStorage.setItem('pulso-salud', JSON.stringify({ on: S.on, visto: S.visto })); } catch {} };
const TIPOSALUD = { Fuerza: 'fuerza', Cardio: 'cardio', HIIT: 'hiit', Yoga: 'yoga', Movilidad: 'movilidad', Core: 'core' };
const pintarSalud = () => { if (hoja.open && actual()?.tipo === 'salud') repintarHoja(); else if (!hoja.open && !jug.open && U.tab === 'actividad') pintar(); };
async function leerSalud() {
  if (!S.hay || !S.on || S.cargando) return; S.cargando = true;
  try { const e = await NAT.salud.estado(); S.estado = e.estado; S.guarda = e.guarda; S.hoy = e.estado === 'ok' ? await NAT.salud.hoy() : null; } catch { S.hoy = null; }
  S.cargando = false; pintarSalud();
}
async function conectarSalud() {
  if (!S.hay || S.cargando) return; S.cargando = true; pintarSalud(); let r;
  try { r = await NAT.salud.pedir(); } catch { r = { estado: 'error' }; }
  S.cargando = false; S.visto = true; S.estado = r.estado; S.guarda = !!r.guarda; S.on = r.estado === 'ok'; saludLocal();
  if (S.on) { if (hoja.open && actual()?.tipo === 'salud') hoja.close(); aviso(`${S.nombre} conectada`); leerSalud(); } else pintarSalud();
}
const aSalud = h => { if (S.hay && S.on && S.guarda && h.seg >= 60) NAT.salud.guardar({ id: String(h.id), titulo: h.t, tipo: TIPOSALUD[rut(h.rid)?.tipo] || 'otro', inicio: h.id - h.seg * 1000, fin: h.id }).catch(() => {}); };

// ---------- voz y sonido ----------
let tts = NAT?.tts || null, audio;
window.claude?.use('tts').then(t => { tts = t || tts; }).catch(() => {});
window.Pulso.hayVoz = () => !!tts || 'speechSynthesis' in window;
function decir(txt) {
  if (tts) return tts.speak(txt, { language: 'es' }).catch(e => { if (e?.code === 'not_granted') tts = null; });
  if (!('speechSynthesis' in window)) return Promise.resolve();
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'es-AR';
  u.voice = speechSynthesis.getVoices().find(v => /^es[-_](AR|419|MX|US)/.test(v.lang)) || null;
  return new Promise(r => { u.onend = u.onerror = r; speechSynthesis.speak(u); });
}
// Audios grabados: se bajan una vez y se toca solo la parte pedida.
let turnoVoz = 0, sonando = null, hablando = false; const buffers = {};
const abrirAudio = () => { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} return audio; };
const cortarAudio = () => { const s = sonando; sonando = null; try { s?.stop(); } catch {} };
async function tocar(id, i = 0, hasta = i + 1) {
  const c = abrirAudio(), m = VOCES[id], yo = turnoVoz; if (!c || !m || m[hasta] == null) throw Error('sin audio');
  const b = await (buffers[id] ??= fetch(`voz/${id}.mp3`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(x => new Promise((ok, mal) => c.decodeAudioData(x, ok, mal))).catch(e => { delete buffers[id]; throw e; }));
  if (yo !== turnoVoz) return; if (c.state !== 'running') await Promise.race([c.resume(), new Promise((_, mal) => setTimeout(mal, 1500, Error('audio en pausa')))]); if (yo !== turnoVoz) return;
  await new Promise(ok => { const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.onended = ok; sonando = s; s.start(0, m[i], m[hasta] - m[i]); });
}
// Dice una lista de partes en orden. Cada parte es un texto o { t: texto, a: audio, i: parte del audio }; sin audio, la lee la voz del teléfono.
async function hablar(partes, alEmpezar) {
  callar(); const yo = turnoVoz, l = [].concat(partes).map(p => p.t ? p : { t: p });
  if (!alEmpezar && !l.some(p => VOCES[p.a])) { await decir(l.map(p => p.t).join(' ')); return yo === turnoVoz; }
  for (const [k, p] of l.entries()) { if (yo !== turnoVoz) return false; alEmpezar?.(k); try { if (!VOCES[p.a]) throw 0; await tocar(p.a, p.i || 0); } catch { if (yo !== turnoVoz) return false; await decir(p.t); } }
  return yo === turnoVoz;
}
const deEj = (e, i) => ({ t: i ? e.pasos[i - 1] : e.t + '.', a: e.id, i });   // 0 es el nombre; 1 a 3, los pasos
const callar = () => { turnoVoz++; hablando = false; cortarAudio(); marcarGuia(-1); try { tts?.stop(); window.speechSynthesis?.cancel(); } catch {} }, coach = p => { if (D.voz) hablar(p); };
let guiando = null;
function marcarGuia(k) {
  if (k < 0) guiando = null; const b = $('.guia span', hoja); if (b) b.textContent = k < 0 ? 'Escuchar la guía' : 'Detener la guía';
  hoja.querySelectorAll('.pasos li').forEach((l, i) => l.classList.toggle('dice', i === k - 1)); if (J && k > 0) poner('#j-c', ej(J.fase === 'rest' ? J.i + 1 : J.i).pasos[k - 1]);
}
async function guiar(id) {
  const e = EJID[id] || (J && ej(J.fase === 'rest' ? J.i + 1 : J.i)); if (!e) return; if (guiando) return callar(); if (!window.Pulso.hayVoz() && !VOCES[e.id]) return aviso('Este teléfono no tiene una voz disponible');
  abrirAudio(); const p = [0, 1, 2, 3].map(i => deEj(e, i)); const h = hablar(p, k => { guiando = e.id; marcarGuia(k); }); if (await h) callar();
}
function bip(f = 660, s = .11) { if (!audio || !D.sonido) return; const o = audio.createOscillator(), g = audio.createGain(), n = audio.currentTime; o.frequency.value = f; g.gain.setValueAtTime(.16, n); g.gain.exponentialRampToValueAtTime(.001, n + s); o.connect(g).connect(audio.destination); o.start(); o.stop(n + s); }

// ---------- pintar ----------
const clave = f => f?.id ? '#' + CSS.escape(f.id) : f?.dataset?.a ? `[data-a="${f.dataset.a}"]` + ['id', 'k'].map(k => f.dataset[k] !== undefined ? `[data-${k}="${CSS.escape(f.dataset[k])}"]` : '').join('') : '';
function conFoco(caja, hacer) {                    // repinta sin perder el foco, el cursor ni los carruseles
  const f = document.activeElement, q = caja.contains(f) ? clave(f) : '', sel = q && f.selectionStart != null ? [f.selectionStart, f.selectionEnd] : null;
  const x = [...caja.querySelectorAll('.chips,.riel')].map(e => e.scrollLeft); hacer();
  const n = caja.querySelectorAll('.chips,.riel'); if (n.length === x.length) n.forEach((e, i) => { e.scrollLeft = x[i]; });
  const e = q && caja.querySelector(q); if (e) { e.focus({ preventScroll: true }); if (sel) try { e.setSelectionRange(...sel); } catch {} }
}
function pintar() {
  ($('#estado') || $('#cab')).innerHTML = Vistas.cabecera(); $('#nav').innerHTML = Vistas.nav();
  conFoco(main, () => { main.innerHTML = U.tab === 'planes' && U.plan ? Vistas.plan(U.plan) : Vistas[U.tab](); }); minis(main);
  const p = $('#pista'); if (p) { p.scrollLeft = U.slide * p.clientWidth; p.onscroll = () => { const n = Math.round(p.scrollLeft / (p.clientWidth || 1)); if (n !== U.slide) { U.slide = n; main.querySelectorAll('.puntos button').forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); } }; }
}
function resultados() { const r = $('#res'); if (r) { r.innerHTML = Vistas.resultados(); minis(r); } }
function minis(donde) {
  if (!window.THREE) return; const cola = [...donde.querySelectorAll('[data-mini]')];
  (function paso() { let el; while ((el = cola.shift()) && (!el.isConnected || !EJID[el.dataset.mini])); if (!el) return;
    let src; try { src = Figura.foto(EJID[el.dataset.mini]); } catch {} if (src && !el.querySelector('img')) { const i = new Image(); i.alt = ''; i.src = src; el.prepend(i); } setTimeout(paso, 0); })();
}
const escena = (caja, e) => { if (!caja) return; caja.dataset.ej = e.id; if (window.THREE) try { Figura.mostrar(caja, e); } catch (x) { console.warn('3D', e.id, x); } };   // sin 3D el entrenamiento sigue
window.tresListo = () => { minis(main); if (hoja.open) minis(hoja); if (jug.open) minis(jug); const e = $('.escena[data-ej]'); if (e) { escena(e, EJID[e.dataset.ej]); if (J) { Figura.mover(J.anda); vista3d(); } } };
let tAviso; function aviso(t) { const a = $('#aviso'); if (!a) return; a.textContent = t; ($('dialog[open]') || document.body).append(a); a.classList.add('v'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('v'), 2800); }
const sacarAviso = d => { const a = $('#aviso'); if (d.contains(a)) document.body.append(a); };
let conPlan = false;
function ruta(primera) {
  let h = location.hash.slice(1); if (h === 'progreso') { history.replaceState(null, '', '#actividad'); h = 'actividad'; }
  const n = TABS.includes(h) ? h : 'inicio', cambio = n !== U.tab; if (cambio) { if (!conPlan) U.plan = null; if (!conFiltro) { U.q = ''; limpiarF(); } } conPlan = conFiltro = false; U.tab = n; pintar();
  if (cambio && primera !== true) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}
const ir = t => { if (hoja.open) hoja.close(); if (U.tab === t) { pintar(); scrollTo(0, 0); } else location.hash = t; };
let conFiltro = false; const limpiarF = () => { for (const k in U.f) U.f[k] = ''; };

// ---------- hojas: una pila, para poder volver ----------
let pila = [], diaPlan = null;
const actual = () => pila[pila.length - 1], onbAbierto = () => hoja.open && actual()?.tipo === 'onb';
function mostrarHoja(y = 0) {
  const h = actual(); Figura.soltar(); sacarAviso(hoja); let html = h.html();
  if (!html.includes('data-a="cerrar"') && h.tipo !== 'onb') html = `<button class="cerrar" data-a="cerrar" aria-label="Cerrar">${I.x}</button>` + html;
  conFoco(hoja, () => { hoja.innerHTML = html; }); if (!hoja.open) hoja.showModal(); hoja.scrollTop = y; minis(hoja); if (h.e) escena($('.escena', hoja), h.e);
}
function abrir(html, x = {}) { if (x.sobre && hoja.open) actual().y = hoja.scrollTop; else pila = []; pila.push({ html, ...x }); mostrarHoja(); }
const repintarHoja = () => mostrarHoja(hoja.scrollTop);
hoja.addEventListener('close', () => { if (onbAbiertoAlCerrar()) terminarOnb(); if (guiando) callar(); Figura.soltar(); pila = []; diaPlan = null; sacarAviso(hoja); hoja.innerHTML = ''; if (!jug.open) pintar(); });
hoja.addEventListener('click', e => { if (e.target === hoja && !onbAbierto()) hoja.close(); });
const onbAbiertoAlCerrar = () => actual()?.tipo === 'onb' && !D.perfil.onb;
const verRutina = (r, sobre) => { if (r) abrir(() => Vistas.rutina(r, { nueva: r === nueva }), { tipo: 'rutina', r, sobre }); else aviso('Esa rutina ya no está'); };
const verDemo = (e, volver) => { if (e) abrir(() => Vistas.demo(e, { volver }), { tipo: 'demo', e, sobre: volver }); };

// primer uso
const faltaOnb = () => !D.perfil.onb && !D.hist.length;
const PASOS = 4;                                    // pantallas de Vistas.onboarding
function verOnb() { if (U.onb >= PASOS || !Vistas.onboarding(U.onb)) return terminarOnb(true); if (onbAbierto()) mostrarHoja(); else abrir(() => Vistas.onboarding(U.onb), { tipo: 'onb' }); }
function terminarOnb(listo) { D.perfil = { ...D.perfil, onb: true }; guardar('perfil'); alPerfil(); if (hoja.open) hoja.close(); else pintar(); if (listo) aviso('Listo. Ya elegimos rutinas para vos'); if (S.hay && !S.visto) setTimeout(() => { if (!hoja.open && !jug.open) A.salud(); }, 400); }

// ---------- foto ----------
async function tomar(blob) {
  try {
    const im = new Image(), u = URL.createObjectURL(blob); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = u; });
    const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k;
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); if (U.foto) URL.revokeObjectURL(U.foto.url); U.foto = { b, url: URL.createObjectURL(b) }; U.notaIA = ''; U.analizando = false; pintar();
  } catch { aviso('No pudimos abrir esa imagen. Probá con otra.'); }
}
async function analizar() {
  if (!U.foto || U.analizando) return; const esta = U.foto; U.analizando = true; U.notaIA = ''; pintar(); let nota = '';
  try {
    const ia = await Promise.race([window.claude?.use('sample'), new Promise(r => setTimeout(r, 15000, null))]);
    if (!ia || !(await ia.limits()).images) throw { code: 'sin' };
    const r = await ia.json(`Mirá la foto y decí qué equipamiento de ejercicio se ve y se puede usar. Respondé solo JSON: {"equipos":[...]}. Usá solo estos ids: fija (barra horizontal a la altura de la cintura), alta (barra de dominadas), paralelas (dos barras paralelas), banco (banco o asiento firme), mancuernas, banda (banda elástica), pesa (pesa rusa o kettlebell), rueda (rueda abdominal), colchoneta (colchoneta o mat de yoga), arena (pesas de arena para tobillos o muñecas). Incluí solo lo que se ve con claridad; si no hay nada, lista vacía.`, { images: [esta.b] });
    if (U.foto !== esta) return; const l = EQ.filter(e => Array.isArray(r?.equipos) && r.equipos.includes(e.id)); U.C.eq = l.map(e => e.id);
    nota = l.length ? `Encontramos: ${l.map(e => e.t.toLowerCase()).join(', ')}. Confirmalo o corregilo en la lista.` : 'No reconocimos equipamiento. Marcalo en la lista o entrená sin equipo.';
  } catch (e) { nota = e?.code === 'rate_limited' ? 'Hay muchos pedidos ahora. Esperá un minuto o marcá el equipo en la lista.' : 'No pudimos analizar la foto acá. Marcá tu equipo en la lista y seguí igual.'; }
  finally { if (U.foto === esta) { U.notaIA = nota; U.analizando = false; if (U.tab === 'crear' && !jug.open) pintar(); } }
}

// ---------- escáner del lugar ----------
const escd = $('#escaner'); let esc3 = null, hallado = { eq: [], foto: {} };
function verEsc(html) { sacarAviso(escd); escd.innerHTML = html; if (!escd.open) escd.showModal(); escd.scrollTop = 0; }
function cerrarEsc() { esc3?.cerrar(); esc3 = null; callar(); sacarAviso(escd); if (escd.open) escd.close(); escd.innerHTML = ''; if (U.tab === 'crear') pintar(); }
const pintarHallado = () => { const y = escd.scrollTop, f = document.activeElement?.dataset?.id; verEsc(Vistas.escRes(hallado)); escd.scrollTop = y; if (f) $(`[data-a=escEq][data-id="${f}"]`, escd)?.focus({ preventScroll: true }); };
function alHallar(r) { esc3 = null; hallado = { eq: [...r.eq], otros: r.otros || [], foto: Object.fromEntries(r.eq.map(k => [k, r.foto[k]])) }; pintarHallado(); coach(r.eq.length ? { t: `Listo. Encontré: ${r.eq.map(k => EQ.find(e => e.id === k).t.toLowerCase()).join(', ')}. Confirmá la lista.`, a: 'hallado' } : { t: 'No reconocí equipo. Marcalo a mano o probá otra vez.', a: 'nohay' }); }
async function escanear() {
  if (!Escaner.camara()) return verEsc(Vistas.escFalla('camara')); esc3?.cerrar(); abrirAudio(); verEsc(Vistas.escaner()); let dicho = 0;
  const m = $('.es-m', escd), l = $('.es-l', escd), arcos = escd.querySelectorAll('.es-c path'), b = $('[data-a=escListo]', escd);
  esc3 = await Escaner.abrir($('video', escd), {
    alCambiar(x) {
      if (x.listo) { b.disabled = false; m.textContent = 'Girá despacio y mostrá todo el lugar'; if (D.voz) hablar({ t: 'Girá despacio y mostrame todo el lugar.', a: 'gira' }); return; }
      arcos.forEach((p, i) => { p.classList.toggle('ok', x.hechos.has(i)); p.classList.toggle('ya', i === x.actual); });
      if (x.nuevos.length) { l.innerHTML = x.eq.map(k => `<span>${I[k]}${EQ.find(e => e.id === k).t}</span>`).join(''); navigator.vibrate?.(40); if (Date.now() - dicho > 2500) { dicho = Date.now(); bip(880, .15); } }
      if (x.hechos.size === 8) m.textContent = 'Ya casi. Seguí hasta completar el círculo';
    }, alTerminar: alHallar, alError(t) { esc3 = null; verEsc(Vistas.escFalla(t)); },
  });
}
async function mirarFotos(l) {
  esc3?.cerrar(); esc3 = null; verEsc(`<div class="es-r cu"><h2>Buscando equipo…</h2><p class="g" role="status">${l.length === 1 ? 'Mirando tu foto' : `Mirando ${Math.min(12, l.length)} fotos`} en este teléfono.</p><button class="link" data-a="escCerrar">Cancelar</button></div>`);
  const pedido = escd.firstChild; try { const r = await Escaner.deFotos(l, () => pedido === escd.firstChild); if (pedido !== escd.firstChild) return; if (!r.leidas) { cerrarEsc(); return aviso('No pudimos abrir esas fotos. Probá con otras'); } alHallar(r); } catch (e) { console.warn('escáner', e); if (pedido === escd.firstChild) verEsc(Vistas.escFalla('ia')); }
}
escd.addEventListener('cancel', e => { e.preventDefault(); cerrarEsc(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && esc3) cerrarEsc(); });
// un ejercicio por cada equipo elegido, distinto al de la última vez cuando se puede
function porEquipo() {
  const l = Gen.opciones(U.C), antes = nueva?.ej || recientes(), f = [...U.C.fijos];
  for (const q of U.C.eq) { if (f.some(id => EJID[id].eq === q)) continue; const o = l.filter(e => e.eq === q), n = o.filter(e => !antes.includes(e.id)), v = n.length ? n : o; if (v.length) f.push(v[Math.floor(Math.random() * v.length)].id); }
  return f;
}

// ---------- jugador ----------
let J = null, reloj = 0, pantalla = null, capa = null;
const ej = (k = J.i) => EJID[J.r.ej[k]], dur = () => ({ prep: 6, work: J.r.w, rest: J.r.d })[J.fase], bloque = () => J.r.bloques?.filter(b => b.desde <= J.i).pop()?.t || '';
const despertar = () => NAT ? NAT.despierto(true) : navigator.wakeLock?.request('screen').then(w => { if (J) pantalla = w; else w.release(); }).catch(() => {});
function empezar(r, previo) {
  if (!r?.ej?.length) return; const pd = diaPlan; if (hoja.open) hoja.close();
  abrirAudio();
  J = previo || { r, i: 0, fase: 'prep', falta: 6, hechos: 0, seg: 0, anda: true, ok: {}, salt: {}, cam: 0, mus: false, pd }; J.fin = Date.now() + J.falta * 1000; J.seg0 = Date.now(); capa = null;
  if (!jug.open) jug.showModal(); jug.innerHTML = Vistas.jugador(J); etapa(J.anda); clearInterval(reloj); reloj = setInterval(tic, 200); despertar();
}
const poner = (q, t) => { const e = $(q, jug); if (e) e.textContent = t; };
const vista3d = () => { Figura.camara?.(J.cam); Figura.musculos?.(J.mus); };
function etapa(conVoz) {
  if (guiando) callar(); const rest = J.fase === 'rest', e = rest ? ej(J.i + 1) : ej(); $('.jg', jug)?.classList.toggle('desc', rest);
  poner('#j-n', `Ejercicio ${J.i + 1} de ${J.r.ej.length}`); poner('#j-f', { prep: 'Preparate', work: 'Dale', rest: 'Descansá. Ahora viene' }[J.fase]); poner('#j-t', e.t); poner('#j-c', e.pasos[0]); poner('#j-b', bloque());
  escena($('.escena', jug), e); vista3d(); botones(); numero(); if (capa?.tipo === 'cola') verCapa('cola', Vistas.colaJug(J));
  if (conVoz) coach(J.fase === 'work' ? [{ t: '¡Dale!', a: 'dale' }, deEj(e, 2)] : [rest ? { t: 'Bien. Descansá. Ahora viene:', a: 'descanso' } : { t: 'Vamos. Empezamos con', a: 'empezamos' }, deEj(e, 0), deEj(e, 1)]);
}
function botones() {
  const p = $('.go', jug), v = $('[data-a=voz]', jug), c = $('[data-a=cam]', jug), m = $('[data-a=mus]', jug); Figura.mover(J.anda);
  if (p) { p.innerHTML = J.anda ? I.pausa : I.play; p.setAttribute('aria-label', J.anda ? 'Pausar' : 'Seguir'); }
  if (v) { v.innerHTML = D.voz ? I.voz : I.mudo; v.setAttribute('aria-label', D.voz ? 'Silenciar al coach' : 'Activar la voz del coach'); }
  c?.setAttribute('aria-label', `Cambiar cámara. Ahora: ${['libre', 'frente', 'costado', 'espalda'][J.cam]}`); m?.setAttribute('aria-pressed', J.mus);
}
function numero() {
  const n = Math.max(0, Math.ceil(J.falta)), el = $('#j-s', jug);
  if (el && el.textContent !== String(n)) { el.textContent = n; if (J.anda && n <= 3 && n > 0) bip(); if (J.fase === 'work' && n === Math.round(J.r.w / 2)) { const t = ej().pasos[2]; if (!guiando) { poner('#j-c', t); if (J.anda) coach(deEj(ej(), 3)); } } }
  jug.querySelectorAll('.tramos i').forEach((t, k) => { t.style.setProperty('--v', J.ok[k] ? 1 : k === J.i && J.fase === 'work' ? 1 - J.falta / J.r.w : J.salt[k] ? 1 : 0); t.className = J.salt[k] ? 's' : ''; });
}
function tic() {
  if (!J?.anda) return; const a = Date.now(); if (J.fase !== 'prep') J.seg += Math.min(2, (a - J.seg0) / 1000); J.seg0 = a; J.falta = (J.fin - a) / 1000;
  if (J.falta > 0) return numero(); bip(990, .3);
  if (J.fase === 'work') { J.ok[J.i] = 1; delete J.salt[J.i]; J.hechos = Object.keys(J.ok).length; if (J.i + 1 >= J.r.ej.length) return terminar(); if (J.r.d > 0) pasar('rest'); else { J.i++; pasar('work'); } }
  else { if (J.fase === 'rest') J.i++; pasar('work'); }
}
function pasar(f) { J.fase = f; J.falta = dur(); J.fin = Date.now() + J.falta * 1000; J.seg0 = Date.now(); etapa(J.anda); }
function pausar(v) { if (!J || J.fase === 'fin' || J.anda === v) return; J.anda = v; if (v) { J.fin = Date.now() + J.falta * 1000; J.seg0 = Date.now(); } else callar(); botones(); }
function saltar(d) {
  if (!J || J.fase === 'fin') return;
  if (d > 0) { if (J.fase === 'rest') J.i++; else if (J.fase === 'work') { if (!J.ok[J.i]) J.salt[J.i] = 1; if (J.i + 1 >= J.r.ej.length) return terminar(); J.i++; } }
  else if (J.fase !== 'rest' && J.i > 0 && J.falta > dur() - 3) J.i--;
  pasar('work');
}
function verCapa(tipo, html) { quitarCapa(); const n = jug.children.length; jug.insertAdjacentHTML('beforeend', html); capa = { tipo, els: [...jug.children].slice(n) }; minis(jug); }
function quitarCapa() { capa?.els.forEach(e => e.remove()); capa = null; }
function cerrarJug() { clearInterval(reloj); callar(); Figura.soltar(); NAT?.despierto(false); pantalla?.release().catch(() => {}); pantalla = null; J = null; capa = null; sacarAviso(jug); jug.close(); jug.innerHTML = ''; pintar(); }
const idNuevo = () => { let i = Date.now(); while (D.hist.some(h => h.id === i)) i++; return i; };
function terminar() {
  clearInterval(reloj); Figura.soltar(); quitarCapa(); if (!J.hechos) { cerrarJug(); return aviso('Completá un ejercicio para sumar XP'); }
  const r = J.r, antes = nivel(), log = ganados(), gana = J.hechos * POREJ, seg = Math.round(J.seg), ph = planHoy(), id = idNuevo();
  D.hist = ordenar([{ id, f: dia(), t: r.t, seg, xp: gana, rid: r.id, tipo: 'rutina', ej: r.ej.filter((_, i) => J.ok[i]) }, ...D.hist]);
  const k = J.pd || (ph && !ph.hecho && ph.rut?.id === r.id ? `${ph.s}-${ph.d}` : null), fin = J.hechos * 2 >= r.ej.length ? marcarPlan(k) : null; guardar(); aSalud(D.hist.find(h => h.id === id));
  J.fase = 'fin'; J.anda = false; J.hid = id; const sube = nivel() > antes, res = { xp: gana, seg, hechos: J.hechos, racha: racha(), sube, nivel: nivel(), logros: nuevos(log), plan: fin }; J.res = res;
  sacarAviso(jug); jug.innerHTML = Vistas.fin(J, res); $('[data-a=cerrarFin]', jug)?.focus({ preventScroll: true }); if (fin) aviso(`Terminaste el plan ${fin.t}`);
  callar(); coach(sube ? { t: `¡Excelente! Subiste al nivel ${nivel()}.`, a: 'nivel' } : { t: `¡Buen trabajo! Sumaste ${gana} puntos.`, a: 'fin' });
}
function salir() { if (!J) return; if (J.fase === 'fin') return cerrarJug(); if (capa?.tipo === 'conf') return; pausar(false); verCapa('conf', Vistas.salirConf(J)); $('[data-a=seguir]', jug)?.focus(); }
jug.addEventListener('cancel', e => { e.preventDefault(); if (capa?.tipo === 'cola') quitarCapa(); else salir(); });
document.addEventListener('visibilitychange', () => { if (!J || J.fase === 'fin') return; if (document.hidden) pausar(false); else despertar(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) leerSalud(); });

document.addEventListener('error', e => { if (e.target.tagName === 'IMG' && e.target.closest('main,dialog')) e.target.remove(); }, true);   // foto que no cargó

// ---------- formularios ----------
const val = (q, d) => { const e = $(q); return e ? e.value.trim() : d; };
const FORM = {
  'f-perfil'() {
    const p = D.perfil, nombre = val('#p-nombre', p.nombre).slice(0, 40), ini = val('#p-ini', p.ini).toUpperCase().slice(0, 3);
    D.perfil = { ...p, nombre, ini: ini || nombre.split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase() || 'YO', meta: Math.round(entre(val('#p-meta'), 5, 180, p.meta)), metaSem: Math.round(entre(val('#p-metasem'), 1, 14, p.metaSem)), edad: val('#p-edad', p.edad) || p.edad };
    U.C.edad = D.perfil.edad; if (cuidado() && U.C.ritmo === 'Intenso') U.C.ritmo = 'Normal'; guardar('perfil'); hoja.close(); aviso('Perfil guardado');
  },
  'f-cerebro'() {
    const x = Cerebro.leer(val('#c-txt', '')); if (x.error) { $('#c-txt')?.focus(); return aviso(x.error); }
    nueva = x.r; diaPlan = null; verRutina(nueva); const n = x.fuera.length; if (n) aviso(n === 1 ? 'Un ejercicio no está en Pulso para tu edad y quedó afuera' : `${n} ejercicios no están en Pulso para tu edad y quedaron afuera`);
  },
  'f-registrar'() {
    const num = v => String(v ?? '').replace(',', '.'), min = Math.round(entre(num(val('#r-min')), 0, 1440, 0)), f = val('#r-fecha') || dia(), km = Math.round(entre(num(val('#r-km')), 0, 1000, 0) * 100) / 100, dep = val('#r-dep') || 'Actividad', nota = val('#r-nota', '').slice(0, 300);
    if (min < 1) { $('#r-min')?.focus(); return aviso('Poné cuántos minutos duró'); }
    if (!/^\d{4}-\d\d-\d\d$/.test(f) || f > dia()) { $('#r-fecha')?.focus(); return aviso('Elegí una fecha de hoy o anterior'); }
    const log = ganados(), gana = Math.min(60, min); D.hist = ordenar([{ id: idNuevo(), f, t: dep, seg: min * 60, xp: gana, tipo: 'manual', dep, ...(km && { km }), ...(nota && { nota }) }, ...D.hist]);
    guardar(); hoja.close(); const l = nuevos(log); aviso(l.length ? `+${gana} XP. Nuevo logro: ${l[0].t}` : `Actividad guardada. +${gana} XP`);
  },
};
document.addEventListener('submit', e => { if (FORM[e.target.id]) { e.preventDefault(); FORM[e.target.id](); } });
document.addEventListener('input', e => { if (e.target.id === 'q') { U.q = e.target.value; resultados(); } });
document.addEventListener('change', e => { if (/^f-(lugar|una)$/.test(e.target.id)) { const l = [...e.target.files]; e.target.value = ''; if (l.length) mirarFotos(l); } if (/^f-(camara|galeria)$/.test(e.target.id)) { const f = e.target.files[0]; e.target.value = ''; if (f) tomar(f); } });

// ---------- acciones ----------

const seguro = (b, txt) => { if (b.dataset.ok) return true; b.dataset.ok = 1; b.textContent = txt; return false; };   // pide un segundo toque
const alternar = (l, id) => l.includes(id) ? l.filter(x => x !== id) : [...l, id];
const recientes = () => [...new Set(D.hist.slice(0, 3).flatMap(h => h.ej || []))];
function textoCompartir(id) {
  if (J?.res) return `Completé ${J.r.t} en Pulso: ${J.res.hechos} ejercicios, +${J.res.xp} XP y ${J.res.racha} ${J.res.racha === 1 ? 'día' : 'días'} de racha.`;
  const r = rut(id) || (actual()?.tipo === 'rutina' ? actual().r : null); if (r) return `${r.t} · ${r.min || Math.round(r.ej.length * (r.w + r.d) / 60)} min\n${r.ej.map((x, i) => `${i + 1}. ${EJID[x].t}`).join('\n')}\n${r.w} s de ejercicio, ${r.d} s de pausa.`;
  const t = totales('semana'); return `Mi semana en Pulso: ${t.entrenos} entrenamientos, ${t.min} minutos. Nivel ${nivel()} y ${racha()} días de racha.`;
}
const copiar = async t => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
const A = {
  ir, slide: id => { const p = $('#pista'); p?.scrollTo({ left: id * p.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
  fav: id => { const q = D.fav.includes(id); D.fav = q ? D.fav.filter(x => x !== id) : [id, ...D.fav]; guardar('fav'); if (hoja.open) repintarHoja(); else pintar(); aviso(q ? 'Quitada de Guardados' : 'Guardada'); },
  rutina: id => { diaPlan = null; verRutina(rut(id), hoja.open); }, demo: id => verDemo(EJID[id], hoja.open), demo2: id => verDemo(EJID[id], true),
  volver: () => { pila.pop(); if (pila.length) mostrarHoja(actual().y); else hoja.close(); }, cerrar: () => capa ? quitarCapa() : hoja.close(), empezar: id => empezar(rut(id)),
  perfil: () => abrir(() => Vistas.perfil(), { tipo: 'perfil' }),
  salud: () => { S.visto = true; saludLocal(); abrir(() => Vistas.salud(), { tipo: 'salud', sobre: hoja.open }); }, saludSi: conectarSalud, saludAjustes: () => NAT?.salud.ajustes(),
  saludNo: () => { S.on = false; S.hoy = null; saludLocal(); if (hoja.open) hoja.close(); else pintar(); aviso(`Pulso dejó de usar ${S.nombre}`); },
  cerebro: () => abrir(() => Vistas.cerebro(), { tipo: 'cerebro', sobre: hoja.open }),
  cerPedir: async () => aviso(await copiar(Cerebro.pedido()) ? 'Pedido copiado. Pegalo en tu IA' : 'Tu navegador no dejó copiar el pedido'),
  widget: () => abrir(() => Vistas.widget(), { tipo: 'widget', sobre: hoja.open }), widgetSalud: () => abrir(() => Vistas.widgetSalud(), { tipo: 'widgetSalud', sobre: hoja.open }), widCodigo: async id => aviso(await copiar(id === 'salud' ? WidgetRacha.codigoSalud : WidgetRacha.codigo) ? 'Código copiado. Pegalo en Scriptable' : 'Tu navegador no dejó copiar el código'),
  widUsar: () => { try { localStorage.setItem('pulso-widget', '1'); } catch {} },   // el enlace abre Scriptable; desde acá el botón aparece al terminar cada entreno
  privacidad: () => abrir(() => Vistas.privacidad(), { tipo: 'privacidad', sobre: hoja.open }),
  camara: () => $('#f-camara').click(), galeria: () => $('#f-galeria').click(), analizar, sinfoto: () => { if (U.foto) URL.revokeObjectURL(U.foto.url); U.foto = null; U.notaIA = ''; U.analizando = false; pintar(); },
  portada: async () => { try { await tomar(await (await fetch('img/parque.jpg')).blob()); analizar(); } catch { aviso('No pudimos cargar la foto'); } },
  bienvenida: async () => { if (hablando) return callar(); abrirAudio(); const h = hablar({ t: '¡Bienvenido a Pulso! Hoy entrenamos a tu ritmo. Escaneá el lugar con la cámara, mirá qué equipo encontramos y armamos juntos tu rutina.', a: 'bienvenida' }); hablando = true; if (await h) hablando = false; },
  guia: id => { guiar(id); },
  escanear, unaFoto: () => $('#f-una').click(), lugar: () => $('#f-lugar').click(), escCerrar: cerrarEsc, escListo: () => esc3?.fin(),
  escEq: id => { hallado.eq = alternar(hallado.eq, id); pintarHallado(); }, escGenerar: () => { U.C.eq = EQ.map(e => e.id).filter(id => hallado.eq.includes(id)); const n = U.C.eq.length; cerrarEsc(); A.generar(); if (n && nueva) { const u = new Set(nueva.ej.map(id => EJID[id].eq).filter(Boolean)); if (u.size < n) aviso('Para usar todo el equipo, elegí más minutos o otro objetivo'); } },
  eq: id => { U.C.eq = alternar(U.C.eq, id); pintar(); }, sin: () => { U.C.eq = []; pintar(); },
  op: (id, b) => { const k = b.dataset.k; U.C[k] = k === 'min' ? +id : id; if (cuidado() && U.C.ritmo === 'Intenso') U.C.ritmo = 'Normal'; pintar(); },
  fijo: id => { const q = U.C.fijos.includes(id), e = EJID[id]; U.C.fijos = q ? U.C.fijos.filter(x => x !== id) : [...U.C.fijos, id].slice(-6); if (!q && e.eq && !U.C.eq.includes(e.eq)) U.C.eq = [...U.C.eq, e.eq]; if (hoja.open) hoja.close(); else pintar(); aviso(q ? 'Quitado de tu rutina' : 'Agregado. Generá la rutina en Crear'); },
  generar: () => { nueva = Gen.crear({ ...U.C, fijos: porEquipo(), evitar: nueva?.ej || recientes() }); if (!nueva?.ej?.length) { nueva = null; return aviso('No hay ejercicios para esa combinación. Cambiá el objetivo o el equipo.'); } diaPlan = null; verRutina(nueva); if (U.C.fijos.some(id => EJID[id].no?.includes(U.C.edad) || !nueva.ej.includes(id))) aviso('Algún ejercicio elegido no entró en esta rutina'); },
  guardarNueva: () => { if (!nueva) return; const r = nueva; nueva = null; D.prop = [r, ...D.prop].slice(0, 60); D.fav = [r.id, ...D.fav]; guardar('prop', 'fav'); verRutina(r); aviso('Rutina guardada'); },
  cambiar: i => { const id = nueva && Gen.alternativa(U.C, nueva.ej, +i); if (!id) return aviso('No hay otro ejercicio para cambiar'); nueva.ej[i] = id; repintarHoja(); },
  sacar: i => { if (!nueva) return; i = +i; if (nueva.ej.length < 2) return aviso('Dejá al menos un ejercicio'); nueva.ej.splice(i, 1); nueva.min = Math.max(1, Math.round(nueva.ej.length * (nueva.w + nueva.d) / 60));
    nueva.bloques = nueva.bloques?.map(b => ({ ...b, desde: b.desde > i ? b.desde - 1 : b.desde, hasta: b.hasta >= i ? b.hasta - 1 : b.hasta })).filter(b => b.hasta >= b.desde); repintarHoja(); },
  borrarProp: (id, b) => { if (!seguro(b, 'Tocá de nuevo para borrarla')) return; D.prop = D.prop.filter(r => r.id !== id); D.fav = D.fav.filter(x => x !== id); guardar('prop', 'fav'); hoja.close(); aviso('Rutina borrada'); },
  reset: (id, b) => { if (!seguro(b, 'Se borran XP, racha, historial y plan. Tocá de nuevo')) return; D.hist = []; D.borr = []; D.desde = Date.now(); D.plan = null; D.planesFin = []; guardar('plan', 'planesFin'); hoja.close(); aviso('Progreso borrado'); },

  filtro: (id, b) => { const k = b.dataset.k; if (!(k in U.f)) return; U.f[k] = U.f[k] === id ? '' : id || ''; if (hoja.open) { if (actual().tipo === 'filtros') { repintarHoja(); if (U.tab !== 'explorar') return; conFoco(main, () => { main.innerHTML = Vistas.explorar(); }); return; } }
    if (U.tab === 'explorar' || U.tab === 'guardados') pintar(); else { conFiltro = true; ir('explorar'); } },
  filtros: () => abrir(() => Vistas.filtros(), { tipo: 'filtros' }), limpiar: () => { U.q = ''; limpiarF(); if (hoja.open) repintarHoja(); pintar(); },
  coleccion: id => { const c = COL.find(x => x.id === id); if (c) abrir(() => Vistas.coleccion(c), { tipo: 'coleccion', sobre: hoja.open }); },
  consejo: id => { const c = CONSEJO.find(x => x.id === id); if (c) abrir(() => Vistas.consejo(c), { tipo: 'consejo', sobre: hoja.open }); },
  plan: id => { if (!planDe(id)) return; U.plan = id; U.semana = D.plan?.id === id ? planHoy().s : 0; if (hoja.open) hoja.close(); if (U.tab === 'planes') { pintar(); scrollTo(0, 0); } else { conPlan = true; location.hash = 'planes'; } },
  planVolver: () => { U.plan = null; pintar(); scrollTo(0, 0); },
  planEmpezar: (id, b) => { if (D.plan && D.plan.id !== id && !seguro(b, 'Reemplaza tu plan actual. Tocá de nuevo')) return; D.plan = { id, ini: dia(), hechos: {} }; U.semana = 0; guardar('plan'); pintar(); aviso('Plan empezado. Tu día 1 es hoy'); },
  planDejar: (id, b) => { if (!seguro(b, 'Se pierde el avance. Tocá de nuevo')) return; D.plan = null; guardar('plan'); pintar(); aviso('Dejaste el plan'); },
  planDia: k => { const [s, d] = k.split('-').map(Number), p = planDe(U.tab === 'planes' && U.plan ? U.plan : D.plan?.id), r = rut(p?.semanas[s]?.[d]); if (!r) return aviso('Hoy toca descansar'); verRutina(r); diaPlan = D.plan?.id === p.id ? k : null; },
  semana: n => { U.semana = +n; pintar(); }, sub: id => { U.sub = id; pintar(); },
  registrar: () => abrir(() => Vistas.registrar(), { tipo: 'registrar' }), logros: () => abrir(() => Vistas.logros(), { tipo: 'logros' }),
  borrarAct: (id, b) => { if (!b.dataset.ok) { b.dataset.ok = 1; b.setAttribute('aria-label', 'Tocá de nuevo para borrar'); setTimeout(() => { delete b.dataset.ok; }, 4000); return aviso('Tocá de nuevo para borrar la actividad'); } id = +id; D.hist = D.hist.filter(h => h.id !== id); D.borr = [id, ...D.borr]; guardar(); if (hoja.open) hoja.close(); else pintar(); aviso('Actividad borrada'); },
  onb: (id, b) => { const k = b.dataset.k, p = D.perfil; if (!(k in PERFIL)) return; D.perfil = { ...p, [k]: k === 'eq' ? (EQ.some(e => e.id === id) ? alternar(p.eq, id) : []) : k === 'meta' || k === 'metaSem' ? +id : id }; repintarHoja(); },
  onbSig: () => { U.onb++; verOnb(); }, onbSaltar: () => terminarOnb(),
  compartir: async id => { const t = textoCompartir(id); if (NAT) return NAT.compartir(t).catch(() => {}); try { await navigator.clipboard.writeText(t); aviso('Texto copiado. Pegalo donde quieras'); } catch { aviso('Tu navegador no dejó copiar el texto'); } },

  pausa: () => pausar(!J.anda), sig: () => saltar(1), ant: () => saltar(-1), salir, seguir: () => { quitarCapa(); pausar(true); }, fin: () => terminar(),
  voz: () => { D.voz = !D.voz; if (!D.voz) callar(); guardar('voz'); if (J && J.fase !== 'fin') botones(); else if (hoja.open) repintarHoja(); }, sonido: () => { D.sonido = !D.sonido; guardar('sonido'); if (hoja.open) repintarHoja(); },
  cam: () => { const v = J || actual(); if (!v) return; v.cam = ((v.cam || 0) + 1) % 4; Figura.camara?.(v.cam); if (J) botones(); aviso(`Cámara: ${['libre', 'frente', 'costado', 'espalda'][v.cam]}`); },
  mus: () => { const v = J || actual(); if (!v) return; v.mus = !v.mus; Figura.musculos?.(v.mus); if (J) botones(); else hoja.querySelector('[data-a=mus]')?.setAttribute('aria-pressed', v.mus); },
  cola: () => capa?.tipo === 'cola' ? quitarCapa() : verCapa('cola', Vistas.colaJug(J)), irA: i => { quitarCapa(); J.i = Math.min(J.r.ej.length - 1, Math.max(0, +i)); pasar('work'); },
  esfuerzo: (n, b) => { D.hist = D.hist.map(h => h.id === J.hid ? { ...h, esf: +n } : h); J.esf = +n; guardar(); jug.querySelectorAll('[data-a=esfuerzo]').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  cerrarFin: () => { cerrarJug(); ir('actividad'); },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (b && !b.disabled) return A[b.dataset.a]?.(b.dataset.id, b);
  const l = e.target.closest('#nav a,#cab a'); if (l?.hash.slice(1) === U.tab) { e.preventDefault(); U.plan = null; pintar(); scrollTo(0, 0); }
});
document.addEventListener('keydown', e => {
  if (jug.open && J && J.fase !== 'fin' && !capa) { if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); pausar(!J.anda); } if (e.key === 'ArrowRight') saltar(1); if (e.key === 'ArrowLeft') saltar(-1); }
  else if (hoja.open && $('canvas', hoja) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { if (e.key === 'ArrowRight') Figura.girar(.25); if (e.key === 'ArrowLeft') Figura.girar(-.25); }
});
addEventListener('hashchange', ruta); addEventListener('resize', () => { const p = $('#pista'); if (p) p.scrollLeft = U.slide * p.clientWidth; });
alPerfil(); ruta(true);

// una versión nueva recarga la página: vuelve a donde estabas, con el entrenamiento en pausa y lo escrito en su lugar
const hot = window.claude?.hot; let repuesto = false;
hot?.snapshot?.(() => { const h = hoja.open ? actual() : null, campos = h ? [...hoja.querySelectorAll('input[id],textarea[id],select[id]')].map(e => [e.id, e.value]) : [];
  return JSON.parse(JSON.stringify({ C: U.C, f: U.f, q: U.q, plan: U.plan, semana: U.semana, sub: U.sub, onb: U.onb, nueva, h: h && { tipo: h.tipo, r: h.r?.id, e: h.e?.id }, campos, J: J && J.fase !== 'fin' ? { ...J, anda: false } : null, y: scrollY })); });
hot?.ready?.(d => {
  if (!d?.C) return; repuesto = true; Object.assign(U.C, d.C); Object.assign(U.f, d.f); for (const k of ['q', 'plan', 'semana', 'sub', 'onb']) if (d[k] !== undefined) U[k] = d[k]; nueva = d.nueva || null; pintar(); scrollTo(0, d.y || 0);
  if (d.J) return empezar(d.J.r, d.J); const t = d.h?.tipo;
  if (t === 'onb') verOnb(); else if (t === 'rutina') { if (rut(d.h.r)) verRutina(rut(d.h.r)); } else if (t === 'demo') verDemo(EJID[d.h.e]); else if (['perfil', 'registrar', 'filtros', 'logros', 'cerebro'].includes(t)) { A[t](); for (const [i, v] of d.campos || []) { const e = document.getElementById(i); if (e) e.value = v; } }
});
NAT?.alVolver?.(() => {                           // botón Atrás de Android
  if (jug.open) jug.dispatchEvent(new Event('cancel', { cancelable: true })); else if (hoja.open) { if (pila.length > 1) A.volver(); else hoja.close(); }
  else if (U.plan) A.planVolver(); else if (U.tab !== 'inicio') ir('inicio'); else return true; });
leerSalud();
Promise.race([cargado, new Promise(r => setTimeout(r, 2500))]).then(() => { if (faltaOnb() && !repuesto && !hoja.open && !jug.open) verOnb(); });
}
