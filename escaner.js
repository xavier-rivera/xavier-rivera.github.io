// Escáner del lugar: recorre el entorno con la cámara y reconoce el equipo con un modelo que corre en el teléfono.
// Las imágenes viven solo en memoria mientras el escáner está abierto. Nada se envía ni se guarda.
{
// Lo que devuelve el modelo, en orden: equipo, puntaje que alcanza en una foto y, para la cámara en vivo, el que vale como pista y el que alcanza solo.
const CLASES = [['mancuernas', 0.67, 1.15, 2.28], ['pesa', -0.79, -0.52, 0.26], ['banco', 1.38, 1.76, 2.92], ['alta', 0.24, 1.16, 2.69], ['paralelas', -0.9, -0.55, 0.15], ['colchoneta', -0.26, 0.26, 1.67], ['soga', -1.12, -0.92, -0.04]];
// Se reconoce y se nombra, pero Pulso todavía no tiene ejercicios para usarlo.
const OTROS = { pesa: 'pesa rusa', colchoneta: 'colchoneta', soga: 'soga para saltar' };
const SECTORES = 12, LADO = 224, T_SIN_SENSOR = 24000;
let ia = null, cargando = null;

async function cargar() {
  if (ia) return ia;
  return cargando ??= (async () => {
    const base = new URL('ia/', document.baseURI).href, o = await import(base + 'vision.js');
    Object.assign(o.env.wasm, { numThreads: 1, wasmPaths: { mjs: base + 'motor.mjs', wasm: base + 'motor.wasm' } });
    const modelo = await fetch(base + 'modelo.onnx').then(r => { if (!r.ok) throw Error('modelo'); return r.arrayBuffer(); });
    const s = await o.InferenceSession.create(new Uint8Array(modelo), { executionProviders: ['wasm'] });
    return ia = async x => (await s.run({ x: new o.Tensor('float32', x, [1, 3, LADO, LADO]) })).s.data;
  })().finally(() => { cargando = null; });
}

const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = LADO;
const pincel = lienzo.getContext('2d', { willReadFrequently: true }); pincel.imageSmoothingQuality = 'high';
const medida = f => [f.videoWidth || f.naturalWidth || f.width, f.videoHeight || f.naturalHeight || f.height];
// Las partes en que se mira una imagen: entera, en cuadrados medianos y en cuadrados chicos. El modelo se entrenó con estas mismas partes.
function partes(w, h) {
  const m = Math.min(w, h), r = [[0, 0, w, h]];
  for (const [s, p] of [[.65, .7], [.4, .8]]) {
    const k = m * s, nx = Math.ceil((w - k) / (k * p)) + 1, ny = Math.ceil((h - k) / (k * p)) + 1;
    for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) r.push([(w - k) * a / (nx - 1), (h - k) * b / (ny - 1), k, k]);
  }
  return r.slice(0, 40);
}
// Mira una parte y devuelve lo que reconoce en ella.
async function mirar(f, parte, esFoto) {
  pincel.drawImage(f, ...parte, 0, 0, LADO, LADO);
  const d = pincel.getImageData(0, 0, LADO, LADO).data, n = LADO * LADO, x = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = d[i * 4 + c] / 255;
  const s = await ia(x); return CLASES.flatMap(([eq, foto, pista, solo], i) => s[i] >= (esFoto ? foto : pista) ? [{ eq, p: s[i], fuerte: esFoto || s[i] >= solo }] : []);
}
const nuevaCuenta = () => ({ pistas: {}, foto: {} });
function sumar(cuenta, vistas) {
  const nuevos = [];
  for (const v of vistas) {
    const p = cuenta.pistas[v.eq] ??= { n: 0, mejor: -Infinity }, antes = p.n >= 2; p.n += v.fuerte ? 2 : 1;
    if (v.p > p.mejor) { p.mejor = v.p; const c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d').drawImage(lienzo, 0, 0, 160, 160); cuenta.foto[v.eq] = c.toDataURL('image/jpeg', .7); }
    if (!antes && p.n >= 2) nuevos.push(v.eq);
  }
  return nuevos;
}
const hallados = c => Object.keys(c.pistas).filter(k => c.pistas[k].n >= 2);
const resultado = c => { const l = hallados(c); return { eq: l.filter(k => !OTROS[k]), otros: l.filter(k => OTROS[k]).map(k => OTROS[k]), foto: c.foto }; };

// Mira una imagen completa, parte por parte. Alcanza con una sola imagen, porque se revisa toda.
async function mirarTodo(f, cuenta, sigue = () => true) {
  for (const p of partes(...medida(f))) { if (!sigue()) return; sumar(cuenta, await mirar(f, p, true)); await new Promise(r => setTimeout(r)); }
}
async function deFotos(archivos, sigue) {
  await cargar(); const c = nuevaCuenta(); let leidas = 0;
  for (const a of [...archivos].slice(0, 12)) {
    const url = URL.createObjectURL(a), im = new Image(); im.src = url;
    try { try { await im.decode(); } catch { continue; } leidas++; await mirarTodo(im, c, sigue); } finally { URL.revokeObjectURL(url); }
  }
  return { ...resultado(c), leidas };
}

// Hacia dónde apunta la cámara, en grados, a partir de los tres giros del teléfono.
function rumbo(a, b, g) {
  const r = Math.PI / 180, [cA, sA, sB, cB, cG, sG] = [Math.cos(a * r), Math.sin(a * r), Math.sin(b * r), Math.cos(b * r), Math.cos(g * r), Math.sin(g * r)];
  const x = -(cA * sG + sA * sB * cG), y = -(sA * sG - cA * sB * cG); void cB;
  return (Math.atan2(x, y) / r + 360) % 360;
}

// Abre la cámara sobre `video` y avisa los cambios. Devuelve { fin, cerrar }.
async function abrir(video, { alCambiar, alTerminar, alError }) {
  let vivo = true, flujo = null, reloj = 0, giro = null, base = null, usaSensor = false;
  const cuenta = nuevaCuenta(), hechos = new Set(); let inicio = 0, n = 0;
  const alGiro = e => { if (e.alpha == null) return; usaSensor = true; giro = rumbo(e.alpha, e.beta || 0, e.gamma || 0); base ??= giro; };
  const cerrar = () => { vivo = false; clearTimeout(reloj); removeEventListener('deviceorientation', alGiro); flujo?.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  const fin = () => { if (!vivo) return; cerrar(); alTerminar(resultado(cuenta)); };
  // el permiso de movimiento de iPhone tiene que pedirse dentro del toque, antes de cualquier espera
  const sensor = typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission ? DeviceOrientationEvent.requestPermission().catch(() => 'denied') : Promise.resolve('granted');
  const falla = (tipo, e) => { console.warn('escáner', tipo, e); if (vivo) { cerrar(); alError(tipo); } };
  const estado = (extra = {}) => alCambiar({ hechos, total: SECTORES, eq: resultado(cuenta).eq, sensor: usaSensor, ...extra });
  async function paso() {
    if (!vivo) return;
    if (video.readyState >= 2) {
      // una parte por cuadro, salteadas para cubrir pronto toda la imagen; la entera vuelve cada cuatro
      let nuevos = []; const l = partes(...medida(video)), k = n++, parte = k % 4 ? l[1 + (k - Math.ceil(k / 4)) * 37 % (l.length - 1)] : l[0];
      try { const v = await mirar(video, parte); if (!vivo) return; nuevos = sumar(cuenta, v).filter(q => !OTROS[q]); } catch (e) { return falla('ia', e); }
      const t = Date.now() - inicio, s = usaSensor ? Math.floor((((giro - base + 360 + 15) % 360) / 360) * SECTORES) : Math.min(SECTORES - 1, Math.floor(t / T_SIN_SENSOR * SECTORES));
      hechos.add(s); estado({ actual: s, nuevos });
      if (hechos.size >= SECTORES && t > 6000) return fin();
    }
    reloj = setTimeout(paso, 60);
  }
  (async () => {
    try { flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); }
    catch (e) { return falla(e?.name === 'NotAllowedError' ? 'permiso' : 'camara', e); }
    if (!vivo) return flujo.getTracks().forEach(t => t.stop());
    flujo.getVideoTracks()[0]?.addEventListener('ended', () => falla('camara', 'cortada'));
    video.srcObject = flujo; await video.play().catch(() => {});
    if (await sensor === 'granted') addEventListener('deviceorientation', alGiro);
    try { await cargar(); } catch (e) { return falla('ia', e); }
    if (!vivo) return; inicio = Date.now(); estado({ listo: true }); paso();
  })();
  return { fin, cerrar };
}
window.Escaner = { hay: !window.claude, camara: () => !!navigator.mediaDevices?.getUserMedia, abrir, deFotos, rumbo };
}
