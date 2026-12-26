// Entrenador 3D: un esqueleto con cinemática inversa. Cada ejercicio es una función
// de la fase t (0..1) que dice dónde van la pelvis, el pecho, los pies y las manos.
{
const TAU = Math.PI * 2, PI = Math.PI, s = Math.sin, c = Math.cos, mx = Math.max, mn = Math.min;
const onda = t => .5 - .5 * c(t * TAU);          // 0 → 1 → 0
const sm = k => k * k * (3 - 2 * k);
const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const lados = t => { const k = s(t * TAU); return [sm(mx(0, k)), sm(mx(0, -k)), k]; };  // izquierda, derecha
const LADO = [.05, -.53, .03], CADERA = [.1, -.42, .1], RODI = [0, .15, 1], JUNTAS = [-.14, -.16, .25];

/* Pose. Eje z = adelante, x = izquierda del entrenador, y = arriba. Distancias en metros.
   p pelvis · a inclinación de la pelvis (+ adelante) · b flexión extra del pecho · tw giro del pecho · r inclinación lateral
   cab flexión de la cabeza · cy giro de la cabeza · lf/rf tobillos · tl/tr punta del pie (+ baja, π = empeine al piso) · yl/yr giro del pie
   kl/kr hacia dónde apunta la rodilla · lh/rh manos relativas al hombro (x hacia afuera) · LH/RH manos absolutas
   codo hacia dónde apunta el codo · pl palmas apoyadas · nuca manos detrás de la cabeza */
const marcha = (alto, zeta, brazo) => t => {
  const k = s(t * TAU), i = mx(0, k), d = mx(0, -k);
  return { p: [0, .93, 0], lf: [.1, .08 + alto * i, zeta * i], rf: [-.1, .08 + alto * d, zeta * d], tl: .5 * i, tr: .5 * d, tw: -.12 * k,
    lh: [.0, -.31 + brazo * .5 * d, .2 - brazo * k], rh: [.0, -.31 + brazo * .5 * i, .2 + brazo * k] };
};
const sentadilla = (baja, manos) => t => {
  const e = onda(t);
  return { p: [0, .93 - baja * e, -.62 * baja * e], a: 1.55 * baja * e, lf: [.17, .08, .02], rf: [-.17, .08, .02], kl: [.25, .15, 1], kr: [-.25, .15, 1], lh: manos(e), rh: manos(e) };
};
const enBarra = (y, z) => ({ LH: [.22, y, z], RH: [-.22, y, z] });
const tabla = (A, ang, manos, pie) => ({                 // cuerpo recto apoyado en las puntas
  p: [0, A[1] + .885 * s(ang), A[2] + .885 * c(ang)], a: PI / 2 - ang, cab: -.12, lf: [.09, ...A.slice(1)], rf: [-.09, ...A.slice(1)], tl: pie, tr: pie,
  kl: [0, -1, .2], kr: [0, -1, .2], codo: [.7, 0, -.7], ...manos });
const PISO = { LH: [.25, .05, .47], RH: [-.25, .05, .47], pl: 1 };
const atrasPiso = { lf: [.09, .07, -.972], rf: [-.09, .07, -.972], tl: 3.05, tr: 3.05, kl: [0, -1, 0], kr: [0, -1, 0] };
const cuatro = { p: [0, .54, 0], a: 1.51, lf: [.1, .065, -.44], rf: [-.1, .065, -.44], tl: 3.05, tr: 3.05, kl: [0, -1, .6], kr: [0, -1, .6], LH: [.19, .05, .47], RH: [-.19, .05, .47], pl: 1, codo: [.3, 0, -1] };
const arribaPiso = { p: [0, .125, 0], a: -PI / 2, lf: [.12, .08, .46], rf: [-.12, .08, .46], kl: [0, 1, .1], kr: [0, 1, .1] };
// cuadros clave: [[t, pose], ...] con todas las poses completas y manos absolutas
const claves = l => t => {
  let i = l.length - 1; while (i && l[i][0] > t) i--;
  const [t0, A] = l[i], [t1, B] = l[i + 1] || [1, l[0][1]]; return entre(llenar(A), llenar(B), sm((t - t0) / (t1 - t0)));
};
const BASE = { p: [0, .93, 0], a: 0, b: 0, r: 0, tw: 0, cab: null, cy: 0, lf: [.1, .08, 0], rf: [-.1, .08, 0], tl: 0, tr: 0, yl: .12, yr: -.12, kl: RODI, kr: RODI, lh: LADO, rh: LADO, codo: [.12, -.2, -1], pl: 0, nuca: 0 };
function llenar(q) { return { ...BASE, ...q, cab: q.cab ?? mn(0, -.55 * ((q.a || 0) + (q.b || 0))) }; }
function entre(A, B, k) {
  const o = {}; for (const n of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const x = A[n], y = B[n]; if (x === undefined || y === undefined) o[n] = k < .5 && x !== undefined ? x : y ?? x; else o[n] = Array.isArray(x) ? mezcla(x, y, k) : x + (y - x) * k;
  } return o;
}
const zpaso = (i, lado) => [lado * .1, .08 + .09 * i + .24 * i * (1 - i), -.74 * i];

// rueda abdominal de rodillas: `cuanto` va de 0 (recogido) a 1 (estirado)
const rodar = cuanto => t => {
  const e = cuanto(t), g = 1.5 - .9 * e, z = .12 + .76 * e;
  return { p: [0, .065 + .47 * s(g), -.42 + .47 * c(g)], a: 1.4 + .1 * e, cab: -.15, lf: [.095, .065, -.84], rf: [-.095, .065, -.84], tl: 3.05, tr: 3.05, kl: [0, -1, .6], kr: [0, -1, .6], LH: [.12, .1, z], RH: [-.12, .1, z], codo: [.5, 0, -1] };
};
const pesaAbajo = { lf: [.2, .08, 0], rf: [-.2, .08, 0], yl: .3, yr: -.3, kl: [.3, .15, 1], kr: [-.3, .15, 1] };
const POSE = {
  marcha: marcha(.3, .2, .2), rodillas: marcha(.46, .28, .24), suave: marcha(.14, .1, .1),
  sentadilla: sentadilla(.4, e => mezcla([.03, -.45, .25], [-.05, .02, .53], e)),
  media: sentadilla(.2, e => mezcla([.03, -.4, .3], [-.05, 0, .53], e)),
  apertura: t => { const g = onda(t) * 1.5, h = [.53 * s(g) - .06 * c(g), 0, .53 * c(g)]; return { lh: h, rh: h }; },
  talones: t => { const e = onda(t) * .1; return { p: [0, .93 + e, .02], lf: [.1, .08 + e, 0], rf: [-.1, .08 + e, 0], tl: e * 6, tr: e * 6, lh: LADO, rh: LADO }; },
  lateral: t => { const [i, d, k] = lados(t); return { p: [k * .05, .92, 0], r: -k * .26, rb: -k * .2, lf: [.17, .08, 0], rf: [-.17, .08, 0], lh: mezcla(CADERA, [-.24, .49, 0], d), rh: mezcla(CADERA, [-.24, .49, 0], i), codo: [1, 0, -.4] }; },
  estrella: t => { const [i, d, k] = lados(t), h = mezcla([.12, -.52, .03], [.46, .28, 0], mx(i, d)); return { p: [k * .1, .93 - .06 * (i + d), 0], lf: [.1 + .38 * i, .08, 0], rf: [-.1 - .38 * d, .08, 0], lh: h, rh: h, codo: [.6, -.3, -1] }; },
  atras: t => { const [i, d, k] = lados(t); return { a: .08, lf: [.1, .08 + .5 * i, -.4 * i], rf: [-.1, .08 + .5 * d, -.4 * d], tl: 1.7 * i, tr: 1.7 * d, kl: [0, -.2 * i, 1], kr: [0, -.2 * d, 1], lh: [0, -.28, .22 - .1 * k], rh: [0, -.28, .22 + .1 * k] }; },
  arriba: t => { const h = mezcla([.08, .02, .1], [.03, .55, 0], onda(t)); return { lh: h, rh: h, codo: [1, -1, 0] }; },
  circulos: t => { const g = t * TAU, h = [.51, .13 * s(g), .13 * c(g)]; return { lh: h, rh: h }; },
  flexion: t => tabla([0, .185, -.84], .31 - .21 * onda(t), PISO, 1.3),
  barraTalon: t => ({ ...POSE.talones(t), ...enBarra(1.03, .36) }),
  barraSent: t => ({ ...sentadilla(.36, () => LADO)(t), ...enBarra(1, .37) }),
  barraFlex: t => tabla([0, .16, -.77], .97 - .22 * onda(t), enBarra(.96, .39), .6),
  bancoSent: t => { const e = onda(t), h = mezcla([.02, -.4, .3], [-.05, -.02, .52], e); return { p: [0, .93 - .36 * e, -.36 * e], a: .05 + .55 * s(PI * e), lf: [.14, .08, .08], rf: [-.14, .08, .08], lh: h, rh: h }; },
  bancoRod: t => { const [i, d] = lados(t); return { p: [0, .57, -.36], a: -.06, lf: [.12, .08 + .26 * i, .1 - .04 * i], rf: [-.12, .08 + .26 * d, .1 - .04 * d], LH: [.29, .5, -.4], RH: [-.29, .5, -.4], pl: 1 }; },
  biceps: t => { const f = .15 + 2.25 * onda(t), h = [.04, -.29 - .27 * c(f), .02 + .27 * s(f)]; return { lh: h, rh: h, codo: [.1, -.5, -1] }; },
  copa: sentadilla(.4, () => [-.13, -.14, .24]),
  banda: t => { const e = onda(t), h = [-.08 + .55 * e, -.06, .5 - .27 * e]; return { lh: h, rh: h, codo: [1, -.6, 0] }; },
  paralelas: t => { const m = marcha(.42, .24, 0)(t); return { ...m, tw: 0, LH: [.34, .98, .05], RH: [-.34, .98, .05] }; },
  suspension: t => { const e = onda(t); return { p: [0, .925 - .1 * e, -.01], lf: [.1, .08, 0], rf: [-.1, .08, 0], LH: [.23, 1.84, .01], RH: [-.23, 1.84, .01], codo: [1, -.3, 0] }; },
  // ---- sin equipo ----
  zancada: t => { const [i, d] = lados(t), e = i + d; return { p: [0, .93 - .35 * e, -.25 * e], a: .08 * e, lf: zpaso(i, 1), rf: zpaso(d, -1), tl: 1.05 * i, tr: 1.05 * d, kl: mezcla(RODI, [.05, -1, .75], i), kr: mezcla(RODI, [-.05, -1, .75], d), lh: JUNTAS, rh: JUNTAS, codo: [.8, -1, -.2] }; },
  'zancada-lateral': t => { const [i, d] = lados(t), k = i - d, e = i + d; return { p: [.25 * k, .8 - .2 * e, -.1 * e], a: .12 + .42 * e, lf: [.55, .08, 0], rf: [-.55, .08, 0], yl: .35, yr: -.35, kl: [.5, .1, 1], kr: [-.5, .1, 1], lh: JUNTAS, rh: JUNTAS, codo: [.8, -1, -.2] }; },
  puente: t => { const h = .24 * onda(t), g = Math.asin(h / .5); return { ...arribaPiso, p: [0, .125 + h, -.5 + .5 * c(g)], a: -PI / 2 - g, cab: g, LH: [.29, .05, -.02], RH: [-.29, .05, -.02], pl: 1, codo: [1, 0, 0] }; },
  plancha: t => { const q = tabla([0, .185, -.84], .12 + .008 * onda(t), {}, 1.3), z = q.p[2] + .45 * c(.12); return { ...q, LH: [.17, .045, z + .265], RH: [-.17, .045, z + .265], pl: 1, codo: [.1, -1, -.7] }; },
  escalador: t => { const [i, d] = lados(t), q = tabla([0, .185, -.84], .31, PISO, 1.3), pie = (e, l) => [l * .09, .185 + .1 * e + .5 * e * (1 - e), -.84 + .74 * e]; return { ...q, lf: pie(i, 1), rf: pie(d, -1), kl: mezcla([0, -1, .5], [.1, -.3, 1], i), kr: mezcla([0, -1, .5], [-.1, -.3, 1], d) }; },
  abdominales: t => { const e = onda(t); return { ...arribaPiso, b: .08 + .72 * e, cab: .12 * e, nuca: 1, codo: [1, .1, -.3] }; },
  bicicleta: t => { const k = s(t * TAU), u = sm(.5 + .5 * k), pie = (e, l) => mezcla([l * .1, .26, .82], [l * .1, .5, .3], e); return { ...arribaPiso, b: .62, cab: .1, tw: .5 * k, lf: pie(1 - u, 1), rf: pie(u, -1), tl: -.2, tr: -.2, nuca: 1, codo: [1, .1, -.2] }; },
  superman: t => { const e = onda(t); return { p: [0, .125, -.08], a: PI / 2, b: -.42 * e, cab: -.1 - .15 * e, ...atrasPiso, lf: [.12, .07 + .17 * e, -.965 + .02 * e], rf: [-.12, .07 + .17 * e, -.965 + .02 * e], tl: 3.05, tr: 3.05, LH: [.24, .06 + .33 * e, .9 - .04 * e], RH: [-.24, .06 + .33 * e, .9 - .04 * e], codo: [1, .3, 0] }; },
  'perro-pajaro': t => { const [i, d] = lados(t), pie = (e, l) => mezcla([l * .1, .065, -.44], [l * .1, .52, -.85], e), mano = (e, l) => mezcla([l * .19, .05, .47], [l * .19, .6, .99], e);
    return { ...cuatro, cab: -.1, lf: pie(d, 1), rf: pie(i, -1), tl: 3.05 - 1.4 * d, tr: 3.05 - 1.4 * i, LH: mano(i, 1), RH: mano(d, -1), pl: 1 }; },
  'gato-vaca': t => { const k = c(t * TAU), g = mx(0, k), v = mx(0, -k); return { ...cuatro, a: 1.51 - .42 * g + .22 * v, b: .85 * g - .48 * v, cab: .45 * g - .45 * v, p: [0, .54 - .01 * g, -.01] }; },
  'perro-abajo': t => { const [i, d] = lados(t), e = onda(t) * .015; return { p: [0, .82 + e, -.17], a: 2.45, cab: .1, lf: [.11, .09 + .07 * i, -.5], rf: [-.11, .09 + .07 * d, -.5], tl: .1 + .5 * i, tr: .1 + .5 * d, kl: [0, .1, 1], kr: [0, .1, 1], LH: [.2, .05, .47], RH: [-.2, .05, .47], pl: 1, codo: [1, 0, -.3] }; },
  cobra: t => { const e = onda(t); return { p: [0, .125, -.08], a: PI / 2 - .16 * e, b: -.12 - .75 * e, cab: -.1 - .1 * e, ...atrasPiso, LH: [.25, .05, .33 - .05 * e], RH: [-.25, .05, .33 - .05 * e], pl: 1, codo: [.35, .3, -1] }; },
  nino: t => { const e = onda(t); return { p: [0, .27 - .015 * e, -.36 - .02 * e], a: 1.66, b: .14, cab: -.12, lf: [.13, .065, -.4], rf: [-.13, .065, -.4], tl: 3.05, tr: 3.05, kl: [.55, -.15, 1], kr: [-.55, -.15, 1], LH: [.2, .05, .58 + .03 * e], RH: [-.2, .05, .58 + .03 * e], pl: 1, codo: [1, .5, 0] }; },
  guerrero: t => { const e = onda(t); return { p: [.08 + .03 * e, .72 - .07 * e, 0], cy: 1.15, lf: [.62, .08, 0], rf: [-.58, .08, 0], yl: PI / 2, yr: -.1, kl: [1, .2, .1], kr: [-.2, .1, 1], lh: [.54, .0, 0], rh: [.54, .0, 0], codo: [0, -1, -.4] }; },
  arbol: t => { const e = onda(t), h = mezcla([-.13, -.14, .24], [-.13, .52, .02], e); return { p: [-.05, .93, 0], lf: [.005, .5, .05], rf: [-.09, .08, 0], tl: 1.15, yl: .7, kl: [1, -.1, .35], lh: h, rh: h, codo: [1, -.5, .1] }; },
  torsion: t => { const k = s(t * TAU); return { tw: .8 * k, cy: .1 * k, lf: [.17, .08, 0], rf: [-.17, .08, 0], p: [0, .915, 0], lh: [-.1, -.12, .28], rh: [-.1, -.12, .28], codo: [1, -.3, -.2] }; },
  boxeo: t => { const [i, d, k] = lados(t), g = [-.07, -.02, .27], h = [-.14, .02, .55]; return { p: [.02 * k, .89, 0], a: .1, tw: -.5 * k, cy: .5 * k, lf: [.15, .08, .14], rf: [-.15, .1, -.16], tr: .25, yr: -.5, lh: mezcla(g, h, i), rh: mezcla(g, h, d), codo: [.4, -1, -.1] }; },
  sumo: t => { const e = onda(t); return { p: [0, .885 - .31 * e, -.07 * e], a: .3 * e, lf: [.36, .08, 0], rf: [-.36, .08, 0], yl: .75, yr: -.75, kl: [1, .1, .8], kr: [-1, .1, .8], lh: JUNTAS, rh: JUNTAS, codo: [.8, -1, -.2] }; },
  tijera: t => { const e = onda(t), v = .07 * s(t * TAU) ** 2, h = [.52 * s(.12 + 2.75 * e), -.53 * c(.12 + 2.75 * e), .03]; return { p: [0, .92 - .08 * e + v, 0], lf: [.09 + .31 * e, .08 + v, 0], rf: [-.09 - .31 * e, .08 + v, 0], tl: v * 5, tr: v * 5, lh: h, rh: h, codo: [.3, -.3, -1] }; },
  salto: claves([
    [0, { LH: [.24, .87, .03], RH: [-.24, .87, .03], lf: [.14, .08, 0], rf: [-.14, .08, 0] }],
    [.38, { p: [0, .58, -.22], a: .75, LH: [.3, .62, -.3], RH: [-.3, .62, -.3], lf: [.14, .08, 0], rf: [-.14, .08, 0] }],
    [.6, { p: [0, 1.17, 0], LH: [.24, 2.13, .06], RH: [-.24, 2.13, .06], lf: [.12, .33, 0], rf: [-.12, .33, 0], tl: .9, tr: .9 }],
    [.8, { p: [0, .72, -.13], a: .45, LH: [.25, .85, .4], RH: [-.25, .85, .4], lf: [.14, .08, 0], rf: [-.14, .08, 0] }]]),
  burpee: (() => {
    const pie = { LH: [.24, .87, -.15], RH: [-.24, .87, -.15], p: [0, .93, -.18], lf: [.13, .08, -.18], rf: [-.13, .08, -.18] }, codo = [.7, 0, -.7];
    const cunc = { p: [0, .4, -.32], a: 1.2, cab: -.4, lf: [.2, .1, -.16], rf: [-.2, .1, -.16], tl: .25, tr: .25, kl: [.45, .3, 1], kr: [-.45, .3, 1], LH: [.2, .05, .36], RH: [-.2, .05, .36], pl: 1, codo };
    const tab = { ...tabla([0, .185, -.95], .31, {}, 1.3), LH: [.2, .05, .36], RH: [-.2, .05, .36], pl: 1 };
    const paso = { ...entre(llenar(cunc), llenar(tab), .5), p: [0, .45, -.22], lf: [.15, .3, -.6], rf: [-.15, .3, -.6], tl: 1, tr: 1, kl: [.25, -1, .6], kr: [-.25, -1, .6] };
    return claves([[0, pie], [.2, cunc], [.28, paso], [.36, tab], [.5, tab], [.58, paso], [.66, cunc], [.84, { ...pie, p: [0, 1.13, -.16], LH: [.22, 2.1, -.1], RH: [-.22, 2.1, -.1], lf: [.11, .29, -.18], rf: [-.11, .29, -.18], tl: .9, tr: .9 }]]);
  })(),
  patinador: t => { const k = s(t * TAU), u = sm(mn(1, mx(0, .5 + .68 * k))), v = 4 * u * (1 - u), pie = (e, l) => { const q = mezcla([-l * .16, .2, -.42], [l * .36, .08, 0], e); q[1] += .1 * v; return q; };
    return { p: [(u - .5) * .52, .74 + .12 * v, -.12], a: .55, tw: (.5 - u) * .6, lf: pie(u, 1), rf: pie(1 - u, -1), tl: .9 * (1 - u), tr: .9 * u, lh: mezcla([-.2, -.4, .28], [.2, -.32, -.28], u), rh: mezcla([.2, -.32, -.28], [-.2, -.4, .28], u) }; },
  isquios: t => { const e = onda(t); return { p: [0, .93 - .03 * e, -.14 * e], a: 1.35 * e, b: .75 * e, cab: .1 * e, lf: [.11, .08, .02], rf: [-.11, .08, .02], lh: mezcla(LADO, [-.06, -.53, .06], e), rh: mezcla(LADO, [-.06, -.53, .06], e) }; },
  cuadriceps: t => { const e = onda(t) * .02; return { p: [-.04, .93, 0], a: .04, lf: [.09, .77 + e, -.21], rf: [-.09, .08, 0], tl: -1.75, kl: [0, -1, .1], LH: [.13, .885 + e, -.25], rh: [.42, .02 + e, .32], codo: [.3, 0, -1] }; },
  'flexion-rodillas': t => { const g = .6 - .34 * onda(t), z = -.42; return { p: [0, .065 + .47 * s(g), z + .47 * c(g)], a: PI / 2 - g, cab: -.12, lf: [.095, .24, z - .38], rf: [-.095, .24, z - .38], tl: 2.7, tr: 2.7, kl: [0, -1, 0], kr: [0, -1, 0], LH: [.25, .05, .37], RH: [-.25, .05, .37], pl: 1, codo: [.7, 0, -.7] }; },
  // ---- con equipo ----
  'remo-mancuernas': t => { const e = onda(t), h = mezcla([0, -.53, .02], [.09, -.2, -.16], e); return { p: [0, .86, -.17], a: .98, lf: [.14, .08, 0], rf: [-.14, .08, 0], lh: h, rh: h, codo: [.35, .7, -1] }; },
  'press-mancuernas': t => { const h = mezcla([.1, .06, .04], [.0, .55, 0], onda(t)); return { lh: h, rh: h, lf: [.13, .08, 0], rf: [-.13, .08, 0], codo: [1, -1, .1] }; },
  'peso-muerto': t => { const e = onda(t), h = mezcla([-.03, -.52, .1], [-.05, -.54, -.04], e); return { p: [0, .93 - .05 * e, -.22 * e], a: 1.15 * e, lf: [.12, .08, 0], rf: [-.12, .08, 0], lh: h, rh: h }; },
  'remo-banda': t => { const e = onda(t), h = mezcla([-.06, -.1, .5], [.14, -.24, .17], e); return { p: [0, .9, -.03], a: .1, b: -.1 * e, lf: [.13, .08, 0], rf: [-.13, .08, 0], lh: h, rh: h, codo: [.45, -.5, -1] }; },
  dominada: t => { const e = onda(t); return { p: [0, 1.1 + .33 * e, -.09], a: -.08, b: -.1 * e, cab: -.05, lf: [.08, .42 + .33 * e, -.36], rf: [-.08, .42 + .33 * e, -.36], tl: 1.6, tr: 1.6, LH: [.29, 2.08, .0], RH: [-.29, 2.08, .0], codo: [1, -.8, .1] }; },
  'fondos-banco': t => { const e = onda(t); return { p: [0, .54 - .25 * e, -.04 + .03 * e], a: -.04, lf: [.11, .075, .62], rf: [-.11, .075, .62], tl: -.15, tr: -.15, LH: [.24, .475, -.29], RH: [-.24, .475, -.29], pl: 1, codo: [.15, .1, -1] }; },
  'subida-banco': (() => {
    const q = (p, a, l, r, b) => ({ p, a, lf: [.1, ...l], rf: [-.1, ...r], LH: [.2, p[1] + .24 + b * .1, p[2] + .24 - b * .2], RH: [-.2, p[1] + .24 - b * .1, p[2] + .24 + b * .2], codo: [.1, -.4, -1] });
    const A = q([0, .93, -.22], 0, [.08, -.22], [.08, -.22], 0), T = q([0, 1.36, .4], 0, [.51, .4], [.51, .4], 0);
    const B = q([0, .92, -.16], .15, [.51, .38], [.08, -.22], -.6), M = q([0, 1.28, .3], .16, [.51, .4], [.5, .02], .6);
    return claves([[0, A], [.2, B], [.38, M], [.52, T], [.6, T], [.72, M], [.86, B]]);
  })(),
  // ---- pesa rusa ----
  'pesa-balanceo': t => { const e = onda(t), g = 1.53 - 1.98 * e, h = [-.143, -.53 * c(g), .53 * s(g)]; return { ...pesaAbajo, p: [0, .92 - .12 * e, -.25 * e], a: e, lh: h, rh: h }; },
  'pesa-sentadilla': sentadilla(.4, () => [-.13, -.14, .26]),
  'pesa-muerto': t => { const e = onda(t), h = mezcla([-.143, -.48, .2], [-.143, -.53, .02], e); return { ...pesaAbajo, p: [0, .92 - .29 * e, -.34 * e], a: 1.1 * e, lh: h, rh: h }; },
  'pesa-remo': t => { const e = onda(t), h = mezcla([-.143, -.5, .02], [-.12, -.25, 0], e); return { p: [0, .86, -.17], a: .98, lf: [.16, .08, 0], rf: [-.16, .08, 0], lh: h, rh: h, codo: [.5, .6, -1] }; },
  'pesa-giro': t => { const k = s(t * TAU); return { p: [0, .135, -.1], a: -.5, cab: .3, tw: .7 * k, lf: [.12, .08, .5], rf: [-.12, .08, .5], kl: [0, 1, .1], kr: [0, 1, .1], lh: [-.13, .05, .3], rh: [-.13, .05, .3], codo: [.8, -.6, -.4] }; },
  // ---- rueda abdominal ----
  'rueda-corta': rodar(t => .5 * onda(t)), 'rueda-larga': rodar(onda), 'rueda-sostenida': rodar(t => .6 + .03 * onda(t)),
  // ---- colchoneta ----
  'elevacion-piernas': t => { const g = .12 + 1.4 * onda(t), y = .125 + .84 * s(g), z = .03 + .84 * c(g), n = [0, 1, -1]; return { ...arribaPiso, lf: [.07, y, z], rf: [-.07, y, z], tl: -PI / 2 - g + .5, tr: -PI / 2 - g + .5, kl: n, kr: n, LH: [.27, .05, -.02], RH: [-.27, .05, -.02], pl: 1, codo: [1, 0, 0] }; },
  barco: t => { const g = .5 + .14 * onda(t), y = .14 + .83 * s(g), z = -.15 + .83 * c(g), n = [0, 1, -.5]; return { p: [0, .14, -.15], a: -.55, cab: .3, lf: [.07, y, z], rf: [-.07, y, z], tl: -PI / 2 - g + .6, tr: -PI / 2 - g + .6, kl: n, kr: n, lh: [.03, -.1, .5], rh: [.03, -.1, .5] }; },
  pinza: t => { const e = onda(t), n = [0, 1, 0]; return { p: [0, .135, -.35], a: .75 * e, b: .5 * e, cab: .1 * e, lf: [.08, .085, .49], rf: [-.08, .085, .49], tl: -1.35, tr: -1.35, kl: n, kr: n, LH: [.13, .24 - .02 * e, .05 + .42 * e], RH: [-.13, .24 - .02 * e, .05 + .42 * e], codo: [1, -.2, -.3] }; },
  mariposa: t => { const e = onda(t); return { p: [0, .135, -.12], a: .2, b: .12, cab: -.05, lf: [.055, .09, .28], rf: [-.055, .09, .28], yl: .5, yr: -.5, kl: [1, .5 - .3 * e, .1], kr: [-1, .5 - .3 * e, .1], LH: [.09, .15, .26], RH: [-.09, .15, .26], codo: [1, -.2, -.3] }; },
  'rodillas-pecho': t => { const e = onda(t), z = -.05 * e, n = [0, .3, -1]; return { ...arribaPiso, lf: [.09, .36, .17 + z], rf: [-.09, .36, .17 + z], tl: -.7, tr: -.7, kl: n, kr: n, LH: [.11, .55, -.13 + z], RH: [-.11, .55, -.13 + z], codo: [1, -.3, 0] }; },
  relajacion: t => { const e = onda(t); return { p: [0, .125, 0], a: -PI / 2, b: -.02 * e, cab: 0, lf: [.19, .09, .87], rf: [-.19, .09, .87], tl: -1.25, tr: -1.25, yl: .4, yr: -.4, kl: [.2, 1, 0], kr: [-.2, 1, 0], LH: [.42, .05, -.03], RH: [-.42, .05, -.03], pl: 1, codo: [1, 0, 0] }; },
  // ---- pesas de arena ----
  'arena-marcha': marcha(.42, .26, .18),
  'arena-patada': t => { const [i, d] = lados(t); return { a: .16 * (i + d), lf: [.1, .08 + .17 * i, -.46 * i], rf: [-.1, .08 + .17 * d, -.46 * d], tl: .5 * i, tr: .5 * d, lh: CADERA, rh: CADERA, codo: [1, 0, -.4] }; },
  'arena-lateral': t => { const [i, d, k] = lados(t); return { p: [-.05 * k, .93, 0], lf: [.1 + .4 * i, .08 + .13 * i, 0], rf: [-.1 - .4 * d, .08 + .13 * d, 0], lh: CADERA, rh: CADERA, codo: [1, 0, -.4] }; },
  'arena-gluteo': t => { const [i, d] = lados(t), pie = (e, l) => mezcla([l * .1, .065, -.44], [l * .1, .93, -.42], e), n = e => mezcla([0, -1, .6], [0, -1, -1], e); return { ...cuatro, cab: -.1, lf: pie(i, 1), rf: pie(d, -1), kl: n(i), kr: n(d) }; },
  'arena-brazos': t => { const g = .12 + 1.4 * onda(t), h = [.53 * s(g), -.53 * c(g), .04]; return { lh: h, rh: h, lf: [.13, .08, 0], rf: [-.13, .08, 0], codo: [0, -.3, -1] }; },
};
// lo que 3D quiere distinto de datos.js (gana). eq3 permite un equipo más preciso para la pose.
const AJUSTE = {
  zancada: { giro: 1.05, foto: .25, seg: 4.6 }, 'zancada-lateral': { giro: .25, foto: .25, seg: 4.6 }, puente: { giro: 1.2, foto: .5, seg: 3.2 }, plancha: { giro: 1.15, foto: .5, seg: 4 },
  escalador: { giro: 1.15, foto: .25, seg: 1.3 }, abdominales: { giro: 1.2, foto: .5, seg: 3 }, bicicleta: { giro: 1.05, foto: .25, seg: 2.4 }, superman: { giro: 1.15, foto: .5, seg: 3.6 },
  'perro-pajaro': { giro: 1.15, foto: .25, seg: 5.6 }, 'gato-vaca': { giro: 1.35, foto: 0, seg: 5 }, 'perro-abajo': { giro: 1.25, foto: .25, seg: 4 }, cobra: { giro: 1.05, foto: .5, seg: 5 }, nino: { giro: 1.2, foto: .5, seg: 6 },
  guerrero: { giro: .25, foto: .5, seg: 5.5 }, arbol: { giro: .25, foto: .5, seg: 6 }, torsion: { giro: .3, foto: .25, seg: 3 }, boxeo: { giro: .75, foto: .25, seg: 1.2 }, sumo: { giro: .35, foto: .5, seg: 3.2 },
  tijera: { giro: .2, foto: .5, seg: 1.3 }, salto: { giro: .8, foto: .6, seg: 2.4 }, burpee: { giro: 1.05, foto: .2, seg: 5 }, patinador: { giro: .35, foto: .25, seg: 2 }, isquios: { giro: 1.15, foto: .5, seg: 5 }, cuadriceps: { giro: 1.05, foto: .5, seg: 5 },
  'flexion-rodillas': { giro: 1.15, foto: .1, seg: 2.8 }, 'remo-mancuernas': { giro: 1.0, foto: .5, seg: 2.8 }, 'press-mancuernas': { giro: .4, foto: .5, seg: 2.8 }, 'peso-muerto': { giro: 1.05, foto: .45, seg: 3.6 },
  'remo-banda': { giro: .8, foto: .5, seg: 2.8 }, dominada: { giro: .55, foto: .5, seg: 3.6, eq3: 'colgar' }, 'fondos-banco': { giro: 1.1, foto: .5, seg: 2.8 }, 'subida-banco': { giro: 1.05, foto: .3, seg: 4.4, eq3: 'escalon' },
};
const SUELO = new Set('flexiones puente plancha escalador abdominales bicicleta superman perro-pajaro gato-vaca perro-abajo cobra nino burpee flexion-rodillas'.split(' '));
const PUNO = new Set('pesa rueda dos una banda alta colgar barra barraIncl paralelas'.split(' '));

const L = { baja: .22, alta: .28, muslo: .44, pierna: .42, brazo: .29, ante: .27 };
let T, render, escena, camara, partes = {}, equipo, colcho, cont, actual, raf = 0, fase = 0, antes = 0, corre = true, ritmo = 1, verMus = false;
let giro = .6, alza = .12, irGiro = null, zoom = 1, foco = { x: 0, y: .93, z: 0, r: .95 }, focoVa = null;
let ultima = null, desde = null, cruce = 1;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const A = e => ({ seg: 3, giro: .6, foto: .5, ...e, ...AJUSTE[e.pose] });

// une varias geometrías en una sola malla: menos dibujos por cuadro
function fundir(lista) {
  const P = [], N = []; for (const [g, m] of lista) { const n = g.index ? g.toNonIndexed() : g; if (m) n.applyMatrix4(m); P.push(...n.attributes.position.array); N.push(...n.attributes.normal.array); }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return o;
}
const M4 = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(sx, sy, sz));

function armar() {
  T = window.THREE; if (!T) return false;
  try { render = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch { render = null; return false; }
  render.shadowMap.enabled = true; render.shadowMap.type = T.PCFSoftShadowMap;
  render.outputEncoding = T.sRGBEncoding; render.toneMapping = T.ACESFilmicToneMapping; render.toneMappingExposure = 1.05;
  const el = render.domElement; el.setAttribute('role', 'img'); el.addEventListener('webglcontextlost', e => e.preventDefault());
  escena = new T.Scene(); camara = new T.PerspectiveCamera(30, 1, .1, 30);
  // luz de estudio: principal alta, relleno frío, contraluz lima y otra blanca que recorta la silueta
  escena.add(new T.HemisphereLight(0xe6ecff, 0x1a1d18, .5));
  const luz = (color, f, x, y, z) => { const o = new T.DirectionalLight(color, f); o.position.set(x, y, z); escena.add(o); return o; };
  const sol = luz(0xfff6ea, 1.35, 2.2, 4, 2.8); luz(0xa8c0ff, .3, -3, 1.4, 2.4); luz(0xa9ff1f, .75, -2.6, 2.2, -3); luz(0xffffff, .5, 2.6, 2.6, -3);
  sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -1.7, right: 1.7, top: 2.3, bottom: -1.3, far: 10 }); sol.shadow.radius = 5; sol.shadow.bias = -.0012; sol.shadow.normalBias = .012;
  const col = x => new T.Color(x).convertSRGBToLinear(), M = (x, r = .6, m = 0) => new T.MeshStandardMaterial({ color: col(x), roughness: r, metalness: m });
  const mat = partes.mat = { piel: M(0xe4e7ec, .52), piernaM: M(0xe4e7ec, .52), brazoM: M(0xe4e7ec, .52), remera: M(0x86d60c, .7), coreM: M(0x86d60c, .7), manga: M(0x86d60c, .7), short: M(0x22252c, .82), zapa: M(0xa6ff1c, .45), suela: M(0xf5f5f5), media: M(0xf2f4f7, .8),
    metal: M(0x9aa3ae, .3, .75), goma: M(0x14161a, .7), madera: M(0x4a5560, .7), banda: M(0xff7a2f, .5), pelo: M(0x23262e, .75), colcho: M(0x1f2a10, .95) };
  for (const n in mat) mat[n].userData.base = mat[n].color.clone();
  partes.lima = col(0xa9ff1f); partes.gris = col(0x34383f);
  const disco = new T.CircleGeometry(1.05, 64), piso = new T.Mesh(disco, new T.MeshBasicMaterial({ color: 0x07080a, transparent: true, opacity: .8 })), sombra = new T.Mesh(new T.CircleGeometry(1.6, 48), new T.ShadowMaterial({ opacity: .55 }));
  const aro = new T.Mesh(new T.RingGeometry(1.035, 1.05, 64), new T.MeshBasicMaterial({ color: 0xa9ff1f, transparent: true, opacity: .55 }));
  for (const [o, y] of [[piso, -.012], [sombra, -.001], [aro, -.01]]) { o.rotation.x = -PI / 2; o.position.y = y; escena.add(o); } sombra.receiveShadow = true; partes.piso = [piso, aro];
  colcho = new T.Mesh(new T.BoxGeometry(.76, .016, 2.15), mat.colcho); colcho.position.y = -.0095; colcho.receiveShadow = true; escena.add(colcho);

  const malla = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; escena.add(o); return o; };
  // perfil torneado [y, radio, corrimiento hacia adelante]; aplasta en z con `az`
  const torno = (perfil, az = 1, seg = 26, ini = 0, arco = TAU) => {
    const cur = new T.CatmullRomCurve3(perfil.map(([y, r]) => V(r, y, 0))).getPoints(30).map(q => new T.Vector2(mx(.0005, q.x), q.y)), g = new T.LatheGeometry(cur, seg, ini, arco), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); let k = perfil.length - 2; while (k > 0 && perfil[k][0] > y) k--; const a = perfil[k], b = perfil[k + 1], f = mn(1, mx(0, (y - a[0]) / (b[0] - a[0] || 1))); p.setZ(i, p.getZ(i) * az + (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * sm(f)); }
    g.computeVertexNormals(); if (arco === TAU) coser(g, cur.length, seg); return g;
  };
  function coser(g, n, seg) { const N = g.attributes.normal; for (let j = 0; j < n; j++) { const a = j, b = seg * n + j, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) N.setXYZ(k, x / l, y / l, z / l); } }
  const bola = (r, m) => malla(new T.SphereGeometry(r, 24, 18), m);
  const PECHO = [[-.05, .124], [.03, .138], [.1, .156, .006], [.165, .165, .01], [.215, .156, .004], [.255, .118], [.285, .073], [.303, .056]], PANZA = [[-.02, .1], [.03, .128], [.07, .13, .004], [.15, .126, .004], [.24, .134], [.27, .11]];
  partes.pecho = malla(torno(PECHO, .7, 32), mat.remera); partes.panza = malla(torno(PANZA, .74, 32), mat.coreM);
  const capa = (P, az, ini) => { const o = malla(torno(P.map(([y, r, z]) => [y, r + .004, z]), az, 20, ini, PI * .86), new T.MeshStandardMaterial({ color: partes.lima, emissive: partes.lima, roughness: .5, side: T.DoubleSide })); o.castShadow = false; o.visible = false; return o; };
  partes.dorso = capa(PECHO.slice(1, 6), .7, PI / 2 + PI * .57 - PI / 2 + .0); partes.lumbar = capa(PANZA.slice(2, 5), .74, PI * .57); partes.frente = capa(PANZA.slice(1, 5), .74, -PI * .43);
  partes.pelvis = malla(fundir([[new T.SphereGeometry(1, 28, 20), M4(0, -.005, 0, .148, .108, .112)], [new T.SphereGeometry(1, 20, 16), M4(.062, -.045, -.034, .082, .085, .092)], [new T.SphereGeometry(1, 20, 16), M4(-.062, -.045, -.034, .082, .085, .092)]]), mat.short);
  partes.cuello = malla(torno([[-.02, .062], [.03, .05], [.1, .047], [.13, .05]]), mat.piel);
  // cabeza: cráneo, mandíbula, nariz y orejas en una sola malla
  const craneo = new T.SphereGeometry(1, 32, 24), cp = craneo.attributes.position; for (let i = 0; i < cp.count; i++) { let x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i); const b = mx(0, -y); cp.setXYZ(i, x * (1 - .34 * b * b) * .083, y * (y < 0 ? .125 : .108), z * (z > 0 ? 1 - .1 * b : 1 - .3 * b) * .101 + .012 * b); } craneo.computeVertexNormals();
  partes.cabeza = malla(fundir([[craneo], [new T.SphereGeometry(1, 12, 10), M4(0, -.022, .097, .012, .022, .016, -.25)], ...[1, -1].map(k => [new T.SphereGeometry(1, 12, 10), M4(k * .083, -.012, -.004, .011, .027, .018, 0, k * .3)])]), mat.piel);
  const ceja = new T.BoxGeometry(.028, .0055, .006), ojo = new T.SphereGeometry(1, 12, 10);
  const cara = malla(fundir([1, -1].flatMap(k => [[ceja.clone(), M4(k * .031, .022, .092, 1, 1, 1, 0, k * .28, -k * .08)], [ojo.clone(), M4(k * .03, .001, .0885, .0085, .0065, .004)]])), mat.pelo); cara.castShadow = false; escena.remove(cara); partes.cabeza.add(cara);
  const pelo = new T.SphereGeometry(1, 32, 20, 0, TAU, 0, PI * .56), pp = pelo.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), f = mx(0, z); pp.setXYZ(i, x * .089, mx(y, f > .3 ? .42 + .1 * (1 - Math.abs(x)) : -1) * .117 + .002, z * (z > 0 ? .1 : .108)); } pelo.computeVertexNormals();
  const pm = malla(pelo, mat.pelo); mat.pelo.side = T.DoubleSide; escena.remove(pm); partes.cabeza.add(pm);
  // mano: +y dedos, +z palma. Puño para agarrar.
  const dedo = (x, l, r = .0085) => [new T.SphereGeometry(1, 10, 8), M4(x, .078 + l * .5, .001, r, l * .62, r * 1.05, .1)];
  const mano = k => fundir([[new T.SphereGeometry(1, 16, 12), M4(0, .042, 0, .036, .048, .017)], [new T.SphereGeometry(1, 12, 10), M4(0, .006, 0, .025, .026, .021)], dedo(-.026, .052), dedo(-.0088, .062), dedo(.0088, .058), dedo(.026, .045, .0078), [new T.SphereGeometry(1, 10, 8), M4(-k * .04, .045, .01, .0105, .034, .0105, .15, 0, k * .6)]]);
  const puno = k => fundir([[new T.SphereGeometry(1, 16, 12), M4(0, .02, .004, .037, .036, .029)], [new T.SphereGeometry(1, 12, 10), M4(0, -.004, 0, .025, .024, .022)], ...[-.027, -.009, .009, .027].map(x => [new T.SphereGeometry(1, 10, 8), M4(x, .03, .02, .0105, .02, .018)]), [new T.SphereGeometry(1, 10, 8), M4(-k * .024, .014, .032, .011, .025, .011, 0, 0, k * .9)]]);
  // zapatilla
  const cap = new T.SphereGeometry(1, 28, 18), zp = cap.attributes.position; for (let i = 0; i < zp.count; i++) { const x = zp.getX(i), y = zp.getY(i), z = zp.getZ(i), f = (z + 1) / 2; zp.setXYZ(i, x * (.036 + .016 * s(PI * mn(1, f * .95))), mx(-.35, y) * (y > 0 ? .062 * (1 - .62 * sm(f)) : .04), z * .128); } cap.computeVertexNormals();
  const zapa = fundir([[cap, M4(0, -.052, .052)], [new T.CylinderGeometry(.036, .044, .05, 18), M4(0, -.012, -.012)]]);
  const plant = new T.SphereGeometry(1, 28, 12), sp = plant.attributes.position; for (let i = 0; i < sp.count; i++) { const y = sp.getY(i), z = sp.getZ(i), f = (z + 1) / 2; sp.setXYZ(i, sp.getX(i) * (.041 + .016 * s(PI * mn(1, f * .95))), mx(-.45, mn(.45, y)) * .026, z * .134); } plant.computeVertexNormals();
  const suela = fundir([[plant, M4(0, -.067, .052)]]);
  for (const [l, k] of [['l', 1], ['r', -1]]) {
    const o = partes[l] = {
      muslo: malla(torno([[-.02, .07], [.05, .084], [.16, .083, .006], [.3, .064, .004], [.4, .052], [.46, .05]]), mat.piernaM), corto: malla(torno([[-.05, .07], [.0, .094], [.1, .096], [.2, .092], [.245, .088], [.25, .06]]), mat.short),
      pierna: malla(torno([[-.03, .046], [.03, .051], [.12, .058, -.012], [.22, .048, -.009], [.33, .034], [.42, .033]]), mat.piernaM), media: malla(torno([[.33, .02], [.335, .038], [.4, .037], [.435, .038], [.44, .02]]), mat.media), rodilla: bola(.051, mat.piernaM), pie: new T.Group(),
      trap: malla(torno([[-.05, .045], [.0, .055], [.07, .058], [.12, .058], [.155, .045]]), mat.manga), hombro: malla(new T.SphereGeometry(1, 24, 18), mat.manga), manga: malla(torno([[-.045, .03], [-.02, .056], [.04, .064], [.12, .058], [.165, .055], [.17, .035]]), mat.manga), brazo: malla(torno([[0, .046], [.1, .049, .003], [.2, .042, .002], [.29, .036]]), mat.brazoM),
      codo: bola(.036, mat.brazoM), ante: malla(torno([[-.01, .036], [.06, .041], [.15, .034], [.24, .024], [.275, .023]]), mat.brazoM), mano: malla(mano(k), mat.brazoM), puno: malla(puno(k), mat.brazoM) };
    o.hombro.scale.set(.064, .064, .063); for (const [g, m] of [[zapa, mat.zapa], [suela, mat.suela]]) { const z = new T.Mesh(g, m); z.castShadow = true; o.pie.add(z); } o.pie.rotation.order = 'YXZ'; escena.add(o.pie);
  }
  equipo = new T.Group(); escena.add(equipo);
  let x0 = null, y0 = 0; el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
  el.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; irGiro = null; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (x0 === null) return; giro -= (e.clientX - x0) * .011; alza = mn(.9, mx(-.02, alza + (e.clientY - y0) * .004)); x0 = e.clientX; y0 = e.clientY; });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => x0 = null);
  return true;
}

const Y = () => V(0, 1, 0);
// orienta el eje Y de o en la dirección a→b, con z lo más cerca posible de `frente`
function base(y, frente) { const z = frente.clone().addScaledVector(y, -frente.dot(y)); if (z.lengthSq() < 1e-6) z.set(y.y, y.z, y.x).addScaledVector(y, -(y.y * y.x + y.z * y.y + y.x * y.z)); z.normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); }
function hueso(o, a, b, frente) { o.position.copy(a); o.quaternion.copy(base(b.clone().sub(a).normalize(), frente)); }
let falta = 0;
// el tobillo sube lo justo para que la zapatilla no atraviese el piso
const tobillo = ([x, y, z], g) => V(x, mx(y, ...[[-.08, .16], [-.05, .19], [-.08, -.085], [.02, -.05]].map(([a, b]) => b * s(g) - a * c(g))), z);
function ik(a, meta, l1, l2, guia) {
  const d = meta.clone().sub(a), n0 = d.length(), n = mx(Math.abs(l1 - l2) + .005, mn(n0, l1 + l2 - .002)); falta = mx(falta, n0 - n); d.normalize();
  const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(mx(0, l1 * l1 - x * x)), g = guia.clone().addScaledVector(d, -guia.dot(d));
  if (g.lengthSq() < 1e-6) g.set(d.y, d.z, d.x).addScaledVector(d, -(d.y * d.x + d.z * d.y + d.x * d.z)); g.normalize();
  return [a.clone().addScaledVector(d, x).addScaledVector(g, h), a.clone().addScaledVector(d, n), g];
}

function posar(q) {
  falta = 0;
  const E = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'ZXY')), Q = E(q.a, 0, q.r), Qc = Q.clone().multiply(E(q.b, q.tw, q.rb || 0)), Qk = Qc.clone().multiply(E(q.cab, q.cy, 0));
  const eje = (v, k) => v.applyQuaternion(k), arr = eje(Y(), Q), der = eje(V(1), Q), fr = eje(V(0, 0, 1), Q), arrC = eje(Y(), Qc), derC = eje(V(1), Qc), frC = eje(V(0, 0, 1), Qc), arrK = eje(Y(), Qk), derK = eje(V(1), Qk), frK = eje(V(0, 0, 1), Qk);
  const P = V(...q.p), Mi = P.clone().addScaledVector(arr, L.baja), H = Mi.clone().addScaledVector(arrC, L.alta), cab = H.clone().addScaledVector(arrC, .045).addScaledVector(arrK, .14).addScaledVector(frK, .016), pts = { P, H, cab };
  const poner = (o, x, k) => { o.position.copy(x); o.quaternion.copy(k); };
  poner(partes.pelvis, P, Q); poner(partes.pecho, Mi, Qc); poner(partes.panza, P, Q.clone().slerp(Qc, .3)); poner(partes.dorso, Mi, Qc); poner(partes.lumbar, P, partes.panza.quaternion); poner(partes.frente, P, partes.panza.quaternion);
  hueso(partes.cuello, H.clone().addScaledVector(arrC, -.005), cab, frK); poner(partes.cabeza, cab, Qk);
  const manos = {}, pies = {}, piernas = V(0, 0, 0);
  for (const [l, k] of [['l', 1], ['r', -1]]) {
    const o = partes[l], cad = P.clone().addScaledVector(der, k * .088).addScaledVector(arr, -.03), g0 = V(...q['k' + l]);
    const tob = tobillo(q[l + 'f'], q['t' + l]); let [ro, to, gr] = ik(cad, tob, L.muslo, L.pierna, g0);
    if (ro.y < .054 && q.p[1] > .2) { let a = 0, b = 1; const u = g0.clone().normalize(); for (let n = 0; n < 7; n++) { const m = (a + b) / 2, x = ik(cad, tob, L.muslo, L.pierna, u.clone().lerp(V(k, .45, .3), m)); if (x[0].y < .054) a = m; else { b = m; [ro, to, gr] = x; } } }   // si la rodilla tocara el piso, se abre hacia afuera
    hueso(o.muslo, cad, ro, gr); hueso(o.corto, cad, ro, gr); hueso(o.pierna, ro, to, gr); hueso(o.media, ro, to, gr); o.rodilla.position.copy(ro);
    o.pie.position.copy(to); o.pie.rotation.set(q['t' + l], q['y' + l], 0); pies[l] = to; pts['ro' + l] = ro; pts['to' + l] = to; pts['pu' + l] = V(0, -.03, .16).applyEuler(o.pie.rotation).add(to);
    const ho = H.clone().addScaledVector(derC, k * .178).addScaledVector(arrC, -.052), rel = q[l + 'h'], ab = q[l === 'l' ? 'LH' : 'RH'];
    let meta = ab ? V(...ab) : ho.clone().add(V(rel[0] * k, rel[1], rel[2]).applyAxisAngle(Y(), q.tw)), guia = V(q.codo[0] * k, q.codo[1], q.codo[2]).applyAxisAngle(Y(), ab ? 0 : q.tw);
    if (q.nuca > 0) { meta.lerp(cab.clone().addScaledVector(derK, k * .115).addScaledVector(frK, -.055).addScaledVector(arrK, -.01), q.nuca); guia.lerp(derC.clone().multiplyScalar(k).addScaledVector(arrC, .4).addScaledVector(frC, .15), q.nuca); }
    const [co, ma, gb] = ik(ho, meta, L.brazo, L.ante, guia), an = ma.clone().sub(co).normalize();
    const sube = mx(0, co.clone().sub(ho).normalize().dot(arrC)); ho.addScaledVector(arrC, .03 * sube).addScaledVector(derC, -k * .02 * sube);   // el hombro acompaña al brazo
    hueso(o.brazo, ho, co, gb.clone().negate()); hueso(o.manga, ho, co, gb); hueso(o.ante, co, ma, gb); o.codo.position.copy(co); o.hombro.position.copy(ho); hueso(o.trap, H.clone().addScaledVector(derC, k * .035).addScaledVector(arrC, -.035), ho, arrC);
    // orientación de la mano: junto al antebrazo, o plana si está apoyada
    const palma = q.nuca > .5 ? derK.clone().multiplyScalar(-k) : V(-k, 0, .15).applyAxisAngle(Y(), q.tw), dedos = q.nuca > .5 ? an.clone().lerp(derK.clone().multiplyScalar(-k).addScaledVector(frK, -.9), .55).normalize() : an;
    const qm = base(dedos, palma); if (q.pl > 0) { const alto = mx(0, mn(1, (ma.y - (q.LH && actual?.eq3 !== undefined && ma.y > .4 ? .48 : .05)) / .12)); qm.slerp(base(V(k * .12, 0, 1).normalize(), V(0, -1, 0)), q.pl * (1 - alto)); }
    for (const m of [o.mano, o.puno]) { m.position.copy(ma); m.quaternion.copy(qm); }
    if (partes.agarre === 'barra') o.puno.quaternion.copy(base(an, gb.clone().negate())); manos[l] = ma; pts['co' + l] = co; pts['ma' + l] = ma; pts['ho' + l] = ho;
  }
  manos.dedos = an => V(0, .02, 0).applyQuaternion(partes[an].puno.quaternion).add(manos[an]);
  equipo.userData.mover?.(manos, pies); return pts;
}

// ---- equipamiento ----
function tubo(a, b, r, m) { const o = new T.Mesh(new T.CylinderGeometry(r, r, 1, 16), m); o.castShadow = true; tender(o, V(...a), V(...b)); equipo.add(o); return o; }
function tender(o, a, b) { o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(Y(), b.clone().sub(a).normalize()); o.scale.y = mx(.01, a.distanceTo(b)); }
function mancuerna() { const g = new T.Group(), m = partes.mat, eje = new T.Mesh(new T.CylinderGeometry(.013, .013, .2, 12), m.metal); g.add(eje);
  for (const k of [-1, 1]) { const d = new T.Mesh(new T.CylinderGeometry(.05, .05, .06, 6), m.goma); d.position.y = k * .085; d.castShadow = true; g.add(d); } equipo.add(g); return g; }
function banqueta(z) { const m = partes.mat, a = new T.Mesh(new T.BoxGeometry(.85, .06, .36), m.madera); a.position.set(0, .4, z); a.castShadow = a.receiveShadow = true; equipo.add(a); for (const x of [-.34, .34]) for (const k of [-.12, .12]) tubo([x, 0, z + k], [x, .4, z + k], .02, m.metal); }
function portico(y) { const m = partes.mat.metal; tubo([-.6, y, .03], [.6, y, .03], .02, m); for (const x of [-.6, .6]) tubo([x, 0, .03], [x, y + .08, .03], .026, m); }
const EQUIPO = {
  barra(z = .4, y = 1.02) { const m = partes.mat.metal; tubo([-.5, y, z], [.5, y, z], .022, m); for (const x of [-.5, .5]) tubo([x, 0, z], [x, y, z], .024, m); },
  barraIncl() { EQUIPO.barra(.42, .97); }, banco() { banqueta(-.4); }, escalon() { banqueta(.42); },
  paralelas() { const m = partes.mat.metal; for (const x of [-.34, .34]) { tubo([x, .955, -.5], [x, .955, .5], .022, m); for (const z of [-.45, .45]) tubo([x, 0, z], [x, .955, z], .022, m); } },
  alta() { portico(1.87); }, colgar() { portico(2.1); },
  dos() { const a = mancuerna(), b = mancuerna(), neutra = actual?.pose === 'remo-mancuernas'; a.rotation.set(neutra ? PI / 2 : 0, 0, neutra ? 0 : PI / 2); b.rotation.copy(a.rotation); equipo.userData.mover = h => { a.position.copy(h.dedos('l')); b.position.copy(h.dedos('r')); }; },
  una() { const a = mancuerna(); equipo.userData.mover = h => a.position.copy(h.l).add(h.r).multiplyScalar(.5); },
  pesa() {
    const g = new T.Group(), m = partes.mat, pieza = (geo, mt) => { const o = new T.Mesh(geo, mt); o.castShadow = true; g.add(o); return o; }, colgada = actual?.pose === 'pesa-balanceo';
    pieza(new T.SphereGeometry(.088, 28, 20), m.goma).position.y = .165; pieza(new T.CylinderGeometry(.055, .055, .02, 24), m.goma).position.y = .247; pieza(new T.TorusGeometry(.092, .012, 10, 28), m.banda).position.y = .165; g.children[2].rotation.x = PI / 2;
    const asa = new T.CatmullRomCurve3([[-.055, .11], [-.078, .05], [-.066, .008], [0, 0], [.066, .008], [.078, .05], [.055, .11]].map(([x, y]) => V(x, y, 0))); pieza(new T.TubeGeometry(asa, 40, .013, 10), m.metal); equipo.add(g);
    // en el balanceo sigue la línea de los brazos; en los demás cuelga derecha
    equipo.userData.mover = h => { g.position.copy(h.dedos('l')).add(h.dedos('r')).multiplyScalar(.5); if (colgada) { const d = h.l.clone().add(h.r).sub(partes.l.hombro.position).sub(partes.r.hombro.position).normalize(); g.quaternion.copy(base(d, V(0, 1, .01))); } else g.rotation.set(PI, 0, 0); };
  },
  rueda() {
    const g = new T.Group(), m = partes.mat; for (const [r, l, mt] of [[.09, .05, m.goma], [.062, .056, m.banda], [.014, .34, m.metal]]) { const o = new T.Mesh(new T.CylinderGeometry(r, r, l, 32), mt); o.rotation.z = PI / 2; o.castShadow = true; g.add(o); }
    equipo.add(g); equipo.userData.mover = h => { g.position.copy(h.dedos('l')).add(h.dedos('r')).multiplyScalar(.5); g.position.y = .09; };
  },
  arena(mano) {
    const m = partes.mat, l = ['l', 'r'].map(k => { const g = new T.Group(), r = mano ? .036 : .046, o = new T.Mesh(new T.TorusGeometry(r, .021, 12, 28), m.goma), v = new T.Mesh(new T.CylinderGeometry(r + .0225, r + .0225, .016, 28, 1, true), m.banda); o.rotation.x = PI / 2; o.scale.z = 1.9; o.castShadow = true; g.add(o, v); equipo.add(g); return [g, partes[k][mano ? 'ante' : 'pierna']]; });
    equipo.userData.mover = () => { for (const [g, h] of l) { g.quaternion.copy(h.quaternion); g.position.copy(h.position).add(V(0, mano ? .225 : .345, 0).applyQuaternion(h.quaternion)); } };
  },
  arenaMano() { EQUIPO.arena(true); },
  banda() { const o = tubo([0, 0, 0], [1, 0, 0], .012, partes.mat.banda); equipo.userData.mover = h => tender(o, h.dedos('l'), h.dedos('r')); },
};

const evaluar = (e, t) => llenar((POSE[e.pose] || POSE.suave)(t));
const enSuelo = e => !!(e.suelo || SUELO.has(e.pose) || SUELO.has(e.id));
// encuadre: mide el movimiento completo para que la figura entre siempre
const medidas = {};
function encuadre(e) {
  if (medidas[e.pose]) return medidas[e.pose];
  const b = new T.Box3(); for (let i = 0; i < 25; i++) { const p = posar(evaluar(e, i / 25)); for (const l of ['mal', 'mar']) if (p[l].y > 1.6) b.expandByPoint(p[l].clone().add(V(0, .16))); for (const k in p) b.expandByPoint(p[k]); b.expandByPoint(p.cab.clone().addScalar(.1)); }
  const eq = A(e).eq3; if (eq === 'colgar') b.expandByPoint(V(0, 2.18, 0)); if (eq === 'alta') b.expandByPoint(V(0, 1.95, 0)); b.min.y = 0;
  const m = b.getCenter(V()), t = b.getSize(V()); return medidas[e.pose] = { x: m.x * .6, y: m.y - (enSuelo(e) ? .02 : 0), z: m.z, alto: t.y, ancho: Math.hypot(t.x, t.z), r: mx(t.y * .5, enSuelo(e) ? .62 : .8) + .08 };
}
function limpiar() { equipo.traverse(o => o.geometry?.dispose()); equipo.clear(); equipo.userData.mover = null; }
function preparar(e, corte) {
  const j = A(e); limpiar(); partes.agarre = ['alta', 'colgar', 'barra', 'barraIncl', 'paralelas'].includes(j.eq3) ? 'barra' : ''; if (j.eq3) EQUIPO[j.eq3]?.();
  const pu = PUNO.has(j.eq3) || e.pose === 'boxeo'; for (const l of ['l', 'r']) { partes[l].puno.visible = pu; partes[l].mano.visible = !pu; }
  colcho.visible = enSuelo(e); const f = encuadre(e); if (corte) { foco = { ...f }; focoVa = null; giro = j.giro; irGiro = null; } else { focoVa = f; irGiro = cerca(j.giro); } alza = enSuelo(e) ? .2 : .1; pintarMus();
}
const cerca = g => g + TAU * Math.round((giro - g) / TAU);
function pintarMus() {
  if (!actual) return; const m = partes.mat, z = verMus ? actual.zona || 'todo' : '', todo = z === 'todo', on = { piernaM: z === 'piernas' || todo, short: false, brazoM: z === 'brazos' || todo, manga: z === 'brazos' || todo, coreM: z === 'core' || todo, remera: todo };
  for (const n in on) { const x = m[n]; x.color.copy(!verMus ? x.userData.base : on[n] ? partes.lima : n === 'short' ? x.userData.base : partes.gris); x.emissive.copy(partes.lima); x.emissiveIntensity = on[n] ? .35 : 0; x.userData.on = on[n]; }
  m.piel.color.copy(m.piel.userData.base).multiplyScalar(verMus ? .55 : 1); partes.dorso.visible = partes.lumbar.visible = z === 'espalda'; partes.frente.visible = false;
}
function latir(t) { if (!verMus) return; const f = .28 + .16 * s(t / 260); for (const n of ['piernaM', 'brazoM', 'manga', 'coreM', 'remera']) if (partes.mat[n].userData.on) partes.mat[n].emissiveIntensity = f; for (const o of [partes.dorso, partes.lumbar]) o.material.emissiveIntensity = f; }
function mirar() {
  const lado = Math.abs(s(giro)), ancho = foco.ancho * (enSuelo(actual) ? .35 + .65 * lado : .8), tan = Math.tan(camara.fov * PI / 360), d = mx((foco.r * 1.12) / tan, (ancho * .5 + .12) / (tan * camara.aspect) + .45) * zoom + .25;
  camara.position.set(foco.x + s(giro) * d * c(alza), foco.y + d * s(alza), foco.z + c(giro) * d * c(alza)); camara.lookAt(foco.x, foco.y, foco.z);
}
function pintar() {
  let q = evaluar(actual, fase); if (cruce < 1 && desde) { const k = sm(cruce), d = { ...desde }; q = juntar(d, q, k); } posar(q); ultima = q; mirar(); render.render(escena, camara);
}
// mezcla dos poses pasando las manos a posiciones absolutas
function manosAbs(q) { const p = posar(q); return { ...q, nuca: 0, LH: p.mal.toArray(), RH: p.mar.toArray(), rb: q.rb || 0 }; }
function juntar(a, b, k) { const m = equipo.userData.mover; equipo.userData.mover = null; const A2 = manosAbs(a), B2 = manosAbs(b); equipo.userData.mover = m; const o = entre(A2, B2, k); o.p[1] += .0; return o; }
function cuadro(ahora) {
  raf = requestAnimationFrame(cuadro); if (!cont?.isConnected) return Figura.soltar();
  const dt = mn(.05, (ahora - antes) / 1000); antes = ahora; const k = 1 - Math.exp(-dt * 7);
  if (irGiro !== null) { giro += (irGiro - giro) * k; if (Math.abs(irGiro - giro) < .004) irGiro = null; }
  if (focoVa) { let q = 0; for (const n in foco) { q = mx(q, Math.abs(focoVa[n] - foco[n])); foco[n] += (focoVa[n] - foco[n]) * k; } if (q < .003) focoVa = null; }
  if (cruce < 1) cruce = mn(1, cruce + dt / .55); if (corre && cruce >= .5) fase = (fase + dt * ritmo / A(actual).seg) % 1; latir(ahora); pintar();
}
const ajustar = () => { if (!cont || !render) return; const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; render.setPixelRatio(mn(2, devicePixelRatio)); render.setSize(w, h); camara.clearViewOffset(); camara.aspect = w / h; zoom = 1; camara.updateProjectionMatrix(); if (actual) pintar(); };
const vigia = new ResizeObserver(ajustar), fotos = {}, sinMov = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// dibuja una imagen fija y deja todo como estaba
function fija(e, w, h, hacer) {
  const g = { actual, fase, giro, alza, irGiro, foco, focoVa, zoom, desde, cruce, verMus }; verMus = false; actual = e; cruce = 1; zoom = 1;
  render.setPixelRatio(1); render.setSize(w, h, false); camara.aspect = w / h; camara.clearViewOffset(); camara.updateProjectionMatrix(); fase = e.t0 ?? A(e).foto; preparar(e, true); const r = hacer();
  partes.piso.forEach(o => o.visible = true); ({ actual, fase, giro, alza, irGiro, foco, focoVa, zoom, desde, cruce, verMus } = g); camara.clearViewOffset(); if (actual) { const v = { giro, alza, irGiro, foco, focoVa }; preparar(actual, true); ({ giro, alza, irGiro, foco, focoVa } = v); } if (cont) { render.domElement.style.cssText += ';'; ajustar(); } return r;
}

window.Figura = {
  mostrar(donde, e) {
    if (!render && !armar()) { donde.textContent = 'Tu navegador no pudo abrir la demostración 3D. Seguí los pasos escritos.'; donde.classList.add('sin3d'); return; }
    partes.piso.forEach(o => o.visible = true); const mismo = cont === donde && actual;
    if (cont !== donde) { vigia.disconnect(); cont = donde; donde.append(render.domElement); vigia.observe(donde); }
    if (actual?.id !== e.id) { const suave = mismo && ultima && !sinMov(); desde = suave ? manosAbs(ultima) : null; cruce = suave ? 0 : 1; actual = e; fase = 0; preparar(e, !suave); } else { actual = e; preparar(e, !mismo); }
    render.domElement.setAttribute('aria-label', 'Demostración 3D: ' + e.t);
    corre = true; ajustar(); cancelAnimationFrame(raf); antes = performance.now(); raf = requestAnimationFrame(cuadro);
  },
  mover(v) { corre = v; }, ritmo(v) { ritmo = v; }, girar(v) { giro += v; irGiro = null; },
  camara(n) { if (!actual) return; irGiro = cerca([A(actual).giro, 0, PI / 2, PI][n] ?? A(actual).giro); if (n) alza = mx(.06, mn(.2, alza)); if (sinMov()) { giro = irGiro; irGiro = null; } },
  musculos(v) { verMus = !!v; if (render) pintarMus(); },
  soltar() { cancelAnimationFrame(raf); vigia.disconnect(); cont = null; ultima = null; },
  // miniatura fija, hecha con el mismo modelo
  foto(e) {
    if (fotos[e.id]) return fotos[e.id]; if (cont) return null; if (!render && !armar()) return null;
    return fotos[e.id] = fija(e, 168, 192, () => { partes.piso.forEach(o => o.visible = false); pintar(); return render.domElement.toDataURL('image/png'); });
  },
  // portada con fondo de estudio; la figura queda a la derecha para dejar lugar al texto
  portada(e, { w = 800, h = 500, fondo = ['#26351a', '#0b0b0c'], giro: g } = {}) {
    if (!render && !armar()) return null;
    return fija(e, w, h, () => {
      const lz = document.createElement('canvas'), x = lz.getContext('2d'); lz.width = w; lz.height = h; if (g !== undefined) giro = g;
      const cx = w * .62, piso = enSuelo(e); { const q = posar(evaluar(e, fase)), b = new T.Box3(); for (const k in q) b.expandByPoint(q[k]); b.expandByPoint(q.cab.clone().addScalar(.12)); b.min.y = 0; const m = b.getCenter(V()), z = b.getSize(V()); foco = { x: m.x, y: m.y, z: m.z, alto: z.y, ancho: Math.hypot(z.x, z.z), r: mx(z.y * .5, .5) + .1 }; } let d = x.createRadialGradient(cx, h * .42, 10, cx, h * .42, w * .72); d.addColorStop(0, fondo[0]); d.addColorStop(1, fondo[1]); x.fillStyle = d; x.fillRect(0, 0, w, h);
      x.lineWidth = h * .075; x.globalAlpha = .16; x.strokeStyle = '#a9ff1f'; x.beginPath(); x.arc(cx, h * .47, h * .36, -2.5, .75); x.stroke(); x.globalAlpha = 1;
      d = x.createLinearGradient(0, h * .72, 0, h); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = d; x.fillRect(0, h * .72, w, h * .28);
      partes.piso.forEach(o => o.visible = false); camara.setViewOffset(w, h, -(cx - w / 2), 0, w, h); camara.updateProjectionMatrix(); pintar(); x.drawImage(render.domElement, 0, 0, w, h);
      return lz.toDataURL('image/jpeg', .86);
    });
  },
  // control de calidad: altura mínima real de cada parte, alcance de los huesos y números inválidos
  medir(e, t) {
    if (!render && !armar()) return null; actual = e; preparar(e, true); cruce = 1; posar(evaluar(e, t)); escena.updateMatrixWorld(true); const v = V(), min = {}; let nan = false;
    const ver = (n, o) => { let y = 9; o.traverse(m => { const p = m.isMesh && m.geometry.attributes.position; if (p) for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); y = mn(y, v.y); if (!isFinite(v.x + v.y + v.z)) nan = true; } }); min[n] = +y.toFixed(3); };
    for (const n of ['pelvis', 'pecho', 'panza', 'cabeza']) ver(n, partes[n]); for (const l of ['l', 'r']) for (const n of ['muslo', 'pierna', 'rodilla', 'pie', 'codo', 'ante', partes.l.puno.visible ? 'puno' : 'mano']) ver(n + l, partes[l][n]);
    return { min, nan, falta: +falta.toFixed(3) };
  },
  ids: Object.keys(POSE),
};
}
