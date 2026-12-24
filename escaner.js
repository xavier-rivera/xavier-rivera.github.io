// Escáner del lugar: recorre el entorno con la cámara y reconoce el equipo con un modelo que corre en el teléfono.
// Las imágenes viven solo en memoria mientras el escáner está abierto. Nada se envía ni se guarda.
{
// clase del modelo → equipo de Pulso. "vale" cuenta como una pista; "fuerte" alcanza sola.
const CLASES = { 'horizontal bar': ['alta', .35, .7], 'parallel bars': ['paralelas', .15, .4], 'park bench': ['banco', .25, .5], dumbbell: ['mancuernas', .55, .8] };
const SECTORES = 12, LADO = 320, T_SIN_SENSOR = 24000;
let ia = null, cargando = null;

async function cargar() {
  if (ia) return ia;
  return cargando ??= (async () => {
    const base = new URL('ia/', document.baseURI).href, v = await import(base + 'vision.js');
    const modelo = await fetch(base + 'modelo.tflite').then(r => { if (!r.ok) throw Error('modelo'); return r.arrayBuffer(); });
    ia = await v.ImageClassifier.createFromOptions({ wasmLoaderPath: base + 'motor.js', wasmBinaryPath: base + 'motor.wasm' }, { baseOptions: { modelAssetBuffer: new Uint8Array(modelo), delegate: 'CPU' }, maxResults: -1 });
    return ia;
  })().finally(() => { cargando = null; });
}

const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = LADO;
const pincel = lienzo.getContext('2d', { willReadFrequently: true });
const medida = f => [f.videoWidth || f.naturalWidth || f.width, f.videoHeight || f.naturalHeight || f.height];
// Mira un cuadrado de la imagen. k corre el cuadrado de una punta (0) a la otra (1); zoom lo achica para ver lo lejano.
function mirar(f, k = .5, zoom = 1) {
  const [w, h] = medida(f), s = Math.min(w, h) / zoom; if (!s) return [];
  pincel.drawImage(f, (w - s) * (w >= h ? k : .5), (h - s) * (w >= h ? .5 : k), s, s, 0, 0, LADO, LADO);
  const r = []; for (const c of ia.classify(lienzo).classifications[0]?.categories || []) { const d = CLASES[c.categoryName]; if (d && c.score >= d[1]) r.push({ eq: d[0], p: c.score, fuerte: c.score >= d[2] }); }
  return r;
}
const nuevaCuenta = () => ({ pistas: {}, foto: {} });
function sumar(cuenta, vistas) {
  const nuevos = [];
  for (const v of vistas) {
    const p = cuenta.pistas[v.eq] ??= { n: 0, mejor: 0 }, antes = p.n >= 2; p.n += v.fuerte ? 2 : 1;
    if (v.p > p.mejor) { p.mejor = v.p; const c = document.createElement('canvas'); c.width = c.height = 160; c.getContext('2d').drawImage(lienzo, 0, 0, 160, 160); cuenta.foto[v.eq] = c.toDataURL('image/jpeg', .7); }
    if (!antes && p.n >= 2) nuevos.push(v.eq);
  }
  return nuevos;
}
const hallados = c => Object.keys(c.pistas).filter(k => c.pistas[k].n >= 2);

// Fotos sueltas: se miran por partes y alcanza con una pista, porque no hay más cuadros para confirmar.
async function deFotos(archivos) {
  await cargar(); const c = nuevaCuenta(); let leidas = 0;
  for (const a of [...archivos].slice(0, 12)) {
    const url = URL.createObjectURL(a), im = new Image(); im.src = url;
    try { await im.decode(); leidas++; for (const [k, z] of [[.5, 1], [0, 1], [1, 1], [.2, 1.7], [.8, 1.7]]) { sumar(c, mirar(im, k, z).map(v => ({ ...v, fuerte: true }))); await new Promise(r => setTimeout(r)); } } catch {} finally { URL.revokeObjectURL(url); }
  }
  return { eq: hallados(c), foto: c.foto, leidas };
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
  const fin = () => { if (!vivo) return; cerrar(); alTerminar({ eq: hallados(cuenta), foto: cuenta.foto }); };
  // el permiso de movimiento de iPhone tiene que pedirse dentro del toque, antes de cualquier espera
  const sensor = typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission ? DeviceOrientationEvent.requestPermission().catch(() => 'denied') : Promise.resolve('granted');
  const falla = (tipo, e) => { console.warn('escáner', tipo, e); if (vivo) { cerrar(); alError(tipo); } };
  const estado = (extra = {}) => alCambiar({ hechos, total: SECTORES, eq: hallados(cuenta), sensor: usaSensor, ...extra });
  function paso() {
    if (!vivo) return;
    if (video.readyState >= 2) {
      let nuevos = []; const vuelta = [[.5, 1], [0, 1], [.5, 1.7], [1, 1]][n++ % 4];
      try { nuevos = sumar(cuenta, mirar(video, ...vuelta)); } catch (e) { return falla('ia', e); }
      const t = Date.now() - inicio, s = usaSensor ? Math.floor((((giro - base + 360 + 15) % 360) / 360) * SECTORES) : Math.min(SECTORES - 1, Math.floor(t / T_SIN_SENSOR * SECTORES));
      hechos.add(s); estado({ actual: s, nuevos });
      if (hechos.size >= SECTORES && t > 6000) return fin();
    }
    reloj = setTimeout(paso, 160);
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
