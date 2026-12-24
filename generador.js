// Generador de rutinas, recomendaciones y búsqueda. Puro: no toca la pantalla ni guarda nada.
// En bloques, desde y hasta son índices de ej y hasta está INCLUIDO.
{
const llano = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const cuidada = edad => edad === '6 a 12' || edad === '65+';
const apto = (e, edad) => !e.no.includes(edad) && !(cuidada(edad) && e.imp === 'alto');
const azar = l => l[Math.floor(Math.random() * l.length)];
const NOMBREZ = { piernas: 'piernas', core: 'core', brazos: 'brazos', espalda: 'espalda' };

const norm = (c = {}) => {
  const edad = c.edad || '18 a 64', ritmo = RITMO[c.ritmo] ? c.ritmo : 'Normal';
  return { eq: c.eq || [], obj: c.obj || 'Cuerpo completo', edad, ritmo: cuidada(edad) && ritmo === 'Intenso' ? 'Normal' : ritmo,
    min: Math.max(3, Math.round(+c.min || 10)), zona: c.zona || 'todo', fijos: c.fijos || [], evitar: c.evitar || [] };
};
const OBJ = {
  'Cuerpo completo': e => e.g.includes('f') || e.g.includes('c'),
  Fuerza: e => e.g.includes('f') && e.cat === 'fuerza',
  Cardio: e => e.g.includes('c'),
  Movilidad: e => e.g.includes('m') && e.cat !== 'fuerza',
  Yoga: e => e.cat === 'yoga',
  Core: e => e.zona === 'core' && e.cat !== 'movilidad',
};
const permitidos = c => EJ.filter(e => apto(e, c.edad) && (!e.eq || c.eq.includes(e.eq)) && !(c.ritmo === 'Suave' && e.imp === 'alto'));

// Ejercicios del bloque principal. Si el pedido es muy angosto, se abre de a un paso.
function opciones(c) {
  c = norm(c); const base = permitidos(c), obj = base.filter(OBJ[c.obj] || OBJ['Cuerpo completo']);
  if (c.obj === 'Core') return obj.length >= 4 ? obj : base.filter(e => e.mus.includes('abdomen') || e.mus.includes('lumbares') || e.zona === 'core');
  let l = c.zona === 'todo' ? obj : obj.filter(e => e.zona === c.zona);
  if (l.length < 4 && c.zona !== 'todo') l = [...new Set([...l, ...base.filter(e => e.zona === c.zona && e.cat !== 'movilidad'), ...obj.filter(e => e.zona === 'todo')])];
  if (l.length < 4) l = [...new Set([...l, ...obj])];
  if (l.length < 4 || (c.obj === 'Yoga' && c.min > 10)) l = [...new Set([...l, ...base.filter(e => e.cat === 'movilidad' && !e.eq)])];
  return l;
}
// En pedidos angostos suma ejercicios de apoyo, siempre dentro de lo permitido: entran de a uno, antes de repetir los pedidos.
function apoyo(c, l) {
  if (l.length >= 8) return []; const base = permitidos(c), libre = x => x.filter(e => !l.includes(e)).sort(() => Math.random() - .5), calma = c.obj === 'Yoga' || c.obj === 'Movilidad';
  const grupos = calma ? [base.filter(e => e.g.includes('m') && e.cat !== 'fuerza' && e.cat !== 'cardio')]
    : [base.filter(e => e.zona === (c.obj === 'Core' ? 'core' : c.zona) && e.cat !== 'movilidad'), c.obj === 'Core' ? base.filter(e => e.zona === 'espalda' && e.cat === 'fuerza') : [], base.filter(OBJ[c.obj === 'Core' ? 'Fuerza' : c.obj] || OBJ['Cuerpo completo']), base.filter(OBJ['Cuerpo completo'])];
  return [...new Set(grupos.flatMap(libre))].slice(0, 8 - l.length);
}
const INICIO = ['suave', 'marcha', 'circulos', 'torsion', 'lateral', 'apertura', 'gato-vaca', 'media', 'estrella'];
const CIERRE = ['nino', 'isquios', 'cuadriceps', 'cobra', 'apertura', 'lateral', 'torsion', 'gato-vaca'];
const lleva = min => min <= 7 ? [1, 1] : min <= 15 ? [2, 1] : min <= 20 ? [3, 2] : min <= 30 ? [4, 3] : [5, 4];

function elegir(c, l, n, previos, sig, extra = []) {                      // cada lugar toma el candidato con menos "costo"
  const res = [...previos], usos = {}, intenso = c.ritmo === 'Intenso', hayEq = l.some(e => e.eq);
  let sinEq = 0; const eqUsado = new Set();
  for (let k = 0; k < n; k++) {
    const ant = EJID[res[res.length - 1]], ant2 = EJID[res[res.length - 2]];
    let costo = e => (usos[e.id] || 0) * 12 + Math.random() * 4
      + (ant && e.zona === ant.zona && e.zona !== 'todo' ? 4 : 0)            // alterna zonas
      + (ant && ant.imp === 'alto' && e.imp === 'alto' ? 5 : 0)              // no encadena saltos
      + (ant && !!ant.suelo !== !!e.suelo && ant2 && !!ant2.suelo !== !!ant.suelo ? 2 : 0) // evita subir y bajar del piso
      + (c.evitar.includes(e.id) ? 5 : 0) + (extra.includes(e) ? 6 : 0) - (intenso && e.imp === 'alto' ? 2 : 0)
      + (hayEq ? (e.eq ? (sinEq || k === 0 ? -5 : 5) - (eqUsado.has(e.eq) ? 0 : 3) : 0) : 0)
      + (e === EJID[previos[previos.length - 1]] ? 8 : 0);
    let mejor = null, m = Infinity;
    for (const e of l) { if (e === ant || (k === n - 1 && e.id === sig)) continue; const v = costo(e); if (v < m) { m = v; mejor = e; } }
    mejor ||= l.find(e => e !== ant) || l[0];
    usos[mejor.id] = (usos[mejor.id] || 0) + 1; if (mejor.eq) { sinEq = 0; eqUsado.add(mejor.eq); } else sinEq++;
    res.push(mejor.id);
  }
  return res.slice(previos.length);
}
function suaves(c, ids, n, fuera) {
  const l = ids.filter(id => apto(EJID[id], c.edad) && !fuera.includes(id)), orden = [];
  while (orden.length < n) { const q = l.filter(id => !orden.includes(id)), v = (q.length ? q : l).filter(id => id !== orden[orden.length - 1]).slice(0, 5); orden.push(azar(v.filter(id => !c.evitar.includes(id)).length > 1 ? v.filter(id => !c.evitar.includes(id)) : v)); }
  return orden;
}

function crear(cfg) {
  const c = norm(cfg), pedidos = opciones(c), extra = apoyo(c, pedidos), l = [...pedidos, ...extra], [a, z] = lleva(c.min), n = c.min - a - z, yoga = c.obj === 'Yoga';
  const ini = yoga ? suaves(c, ['nino', 'gato-vaca', 'circulos', 'torsion', 'lateral', 'suave'], a, [])
    : [azar(c.edad === '65+' ? ['suave'] : ['suave', 'marcha']), ...suaves(c, INICIO.slice(2), a - 1, [])];
  const fin = suaves(c, yoga ? ['isquios', 'cuadriceps', 'gato-vaca', 'cobra'] : CIERRE.slice(1), z - 1, [ini[ini.length - 1]]);
  fin.push(azar(c.edad === '65+' ? ['apertura', 'isquios'].filter(i => i !== fin[fin.length - 1]) : ['nino', 'isquios', 'lateral'].filter(i => i !== fin[fin.length - 1])));
  // los elegidos por la persona entran repartidos en el bloque principal
  const fijos = [...new Set(c.fijos)].filter(id => EJID[id] && apto(EJID[id], c.edad)).slice(0, n);
  let medio = elegir(c, l, n - fijos.length, ini, fin[0], extra);
  fijos.forEach((id, k) => medio = medio.filter((x, i) => x !== id || medio.length <= 1));
  medio = [...medio, ...elegir(c, l.filter(e => !fijos.includes(e.id)).length > 1 ? l.filter(e => !fijos.includes(e.id)) : l, n - fijos.length - medio.length, [...ini, ...medio], fin[0], extra)];
  fijos.forEach((id, k) => medio.splice(Math.round((k + .5) * (medio.length + 1) / fijos.length), 0, id));
  const ej = [...ini, ...medio, ...fin], relevo = [...l.map(e => e.id), ...INICIO].filter(id => apto(EJID[id], c.edad));
  for (let i = 1; i < ej.length; i++) if (ej[i] === ej[i - 1]) {               // red de seguridad: nunca dos iguales seguidos
    const j = fijos.includes(ej[i]) && i - 1 >= a && i > 1 ? i - 1 : i;
    ej[j] = relevo.find(id => id !== ej[j - 1] && id !== ej[j + 1] && id !== ej[j]);
  }
  const [w, d] = RITMO[c.ritmo], z2 = c.obj === 'Core' ? 'core' : c.zona, m = medio.map(id => EJID[id]);
  const cardio = m.filter(e => e.cat === 'cardio').length / m.length, tipo = c.obj === 'Cuerpo completo' ? (cardio > .5 ? 'Cardio' : 'Fuerza') : c.obj === 'Cardio' && c.ritmo === 'Intenso' ? 'HIIT' : c.obj;
  return { id: 'p' + Date.now(), t: z2 !== 'todo' && c.obj !== 'Core' ? `${c.obj === 'Cuerpo completo' ? 'Entreno' : c.obj} de ${NOMBREZ[z2]} a medida` : `${c.obj} a medida`,
    n: { Suave: 'Suave', Normal: 'Intermedio', Intenso: 'Avanzado' }[c.ritmo], tipo, zona: z2, int: { Suave: 1, Normal: 2, Intenso: 3 }[c.ritmo],
    eq: [...new Set(ej.map(id => EJID[id].eq).filter(Boolean))], ej, w, d, min: Math.round(ej.length * (w + d) / 60),
    bloques: [{ t: 'Calentamiento', desde: 0, hasta: a - 1 }, { t: 'Principal', desde: a, hasta: a + n - 1 }, { t: 'Vuelta a la calma', desde: a + n, hasta: ej.length - 1 }], propia: true };
}

// Cambia un ejercicio por otro parecido: misma zona si se puede, sin repetir los vecinos.
function alternativa(cfg, ej, i) {
  i = +i; const c = norm(cfg), e = EJID[ej[i]], calmo = e.cat === 'movilidad' || e.cat === 'yoga';
  const borde = calmo || e.id === 'suave' || i === 0, l = borde ? permitidos(c).filter(x => i === 0 ? INICIO.includes(x.id) : x.cat === 'movilidad' || x.cat === 'yoga') : ((p) => p.some(x => !ej.includes(x.id)) ? p : [...p, ...apoyo(c, p)])(opciones(c));
  const sirve = x => x.id !== ej[i] && x.id !== ej[i - 1] && x.id !== ej[i + 1], v = l.filter(sirve), nuevos = v.filter(x => !ej.includes(x.id));
  const parecidos = nuevos.filter(x => x.zona === e.zona);
  return (azar(parecidos.length ? parecidos : nuevos.length ? nuevos : v.length ? v : EJ.filter(x => apto(x, c.edad) && !x.eq && sirve(x)))).id;
}

// ---- recomendaciones: puntos con un motivo que se puede mostrar ----
const ORDEN = ['Suave', 'Principiante', 'Intermedio', 'Avanzado'];
const dia = f => { const [a, m, d] = f.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
const hoyN = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
function motivos({ hist = [], perfil = {} } = {}, r) {
  const edad = perfil.edad || '18 a 64', eq = perfil.eq || [], h = hoyN(), m = [];
  if (!r.ej.every(id => apto(EJID[id], edad))) return null; if (!r.eq.every(x => eq.includes(x))) return null;
  const ult = hist.filter(x => x.f && h - dia(x.f) <= 14).sort((a, b) => b.id - a.id), de = x => RUT.find(q => q.id === x.rid) || RUT.find(q => q.t === x.t);
  const dias = new Set(ult.map(x => h - dia(x.f))), pausa = ult.length ? Math.min(...dias) : null;
  const seguidos = [0, 1, 2].every(k => dias.has(k)) || [1, 2, 3].every(k => dias.has(k)), suave = r.int === 1;
  const nivel = ORDEN.indexOf(perfil.nivel), dn = nivel < 0 ? ORDEN.indexOf(r.n) - 1 : ORDEN.indexOf(r.n) - nivel;
  m.push([dn > 0 ? -3 * dn : dn * 1.2, '']); if (nivel >= 0 && !dn) m.push([2, `Va con tu nivel: ${r.n.toLowerCase()}`]);
  const o = perfil.obj; if (o && (o === r.tipo || (o === 'Cuerpo completo' && r.zona === 'todo' && r.int > 1) || (o === 'Cardio' && r.tipo === 'HIIT') || (o === 'Movilidad' && r.tipo === 'Yoga'))) m.push([3, `Suma a tu objetivo: ${o.toLowerCase()}`]);
  if (r.eq.length) m.push([1.5, `Usa tu equipo: ${r.eq.map(x => EQ.find(q => q.id === x).t.toLowerCase()).join(' y ')}`]);
  if (seguidos) m.push(suave ? [5, 'Venís de varios días seguidos: toca aflojar'] : [-2 * r.int, '']);
  const ayer = ult.filter(x => h - dia(x.f) <= 1).map(de).filter(Boolean);
  if (ayer.length && !seguidos) { const zs = ayer.map(x => x.zona).filter(z => z !== 'todo');
    if (zs.includes(r.zona)) m.push([-4, '']); else if (zs.length && r.zona !== 'todo') m.push([3, `Ayer u hoy trabajaste ${zs[0]}: ahora otra zona`]);
    if (ayer.some(x => x.int === 3)) m.push(suave ? [4, 'Para recuperarte de tu última sesión fuerte'] : [-r.int, '']); }
  if (!ult.length) m.push(r.min <= 10 ? [2.5, hist.length ? 'Corta, para volver a empezar' : 'Corta, ideal para empezar'] : [-1, '']);
  else if (pausa >= 4) m.push(r.min <= 12 && r.int < 3 ? [2.5, `Pasaron ${pausa} días: volvé con algo corto`] : [-1, '']);
  const mins = ult.slice(0, 6).map(x => x.seg / 60).filter(Boolean); if (mins.length > 1) { const prom = mins.reduce((a, b) => a + b, 0) / mins.length; if (Math.abs(prom - r.min) <= 4) m.push([1.5, `Dura parecido a lo que solés entrenar`]); }
  const k = ult.slice(0, 5).findIndex(x => de(x) === r); if (k >= 0) m.push([-6 + k, '']);
  if (r.nuevo) m.push([1, 'Recién llegada']);
  if (edad === '65+' && /mayores/.test(r.id)) m.push([4, 'Pensada para 65 años o más']); if (edad === '6 a 12' && /chicos|familia/.test(r.id)) m.push([4, 'Pensada para chicos']); if (edad === '13 a 17' && r.id === 'teens') m.push([4, 'Pensada para tu edad']);
  if (edad !== '65+' && /mayores/.test(r.id)) m.push([-9, '']); if (edad !== '6 a 12' && r.id === 'chicos') m.push([-6, '']); if (/18|65/.test(edad) && r.id === 'teens') m.push([-4, '']);
  return m;
}
function recomendar(x) {
  const l = RUT.map((r, i) => { const m = motivos(x, r); return m && { r, p: m.reduce((a, b) => a + b[0], 0) - i / 1000 }; }).filter(Boolean).sort((a, b) => b.p - a.p);
  const sal = [], tipos = {}; for (const q of l) if (sal.length < 6 && (tipos[q.r.tipo] || 0) < 3) { sal.push(q.r.id); tipos[q.r.tipo] = (tipos[q.r.tipo] || 0) + 1; }
  for (const q of l) if (sal.length < 6 && !sal.includes(q.r.id)) sal.push(q.r.id); return sal;
}
function porque(x, id) {
  const r = RUT.find(q => q.id === id); if (!r) return ''; const m = (motivos(x, r) || []).filter(q => q[1] && q[0] > 0).sort((a, b) => b[0] - a[0]);
  return m.length ? m[0][1] : `${r.tipo} en ${r.min} minutos`;
}

// ---- búsqueda ----
const RANGO = { 10: [0, 10], 20: [11, 20], 30: [21, 30], 45: [31, 999] }, ZT = { piernas: 'piernas', core: 'core abdomen', brazos: 'brazos', espalda: 'espalda', todo: 'cuerpo completo' };
const indice = new Map(RUT.map(r => [r.id, llano([r.t, r.sub, r.desc, r.tipo, r.n, ZT[r.zona], r.l === 'aire' ? 'aire libre parque' : 'casa', r.eq.length ? r.eq.map(q => EQ.find(e => e.id === q).t).join(' ') : 'sin equipo', ...r.ej.map(i => EJID[i].t + ' ' + EJID[i].mus.join(' '))].join(' '))]));
function buscar({ q, tipo, zona, n, min, eq, l } = {}) {
  const pal = llano(q).split(/\s+/).filter(Boolean), R = RANGO[min], tit = r => pal.length && pal.every(p => llano(r.t).includes(p)) ? 0 : 1;
  return RUT.filter(r => pal.every(p => indice.get(r.id).includes(p)) && (!tipo || r.tipo === tipo) && (!zona || r.zona === zona) && (!n || r.n === n) && (!l || r.l === l) && (!R || (r.min >= R[0] && r.min <= R[1]))
    && (!eq || !eq.length || (eq === 'sin' ? !r.eq.length : [].concat(eq).some(x => r.eq.includes(x))))).sort((a, b) => tit(a) - tit(b));
}
const buscarEj = q => { const p = llano(q).split(/\s+/).filter(Boolean); return EJ.filter(e => p.every(x => llano([e.t, e.id.replace('-', ' '), ...e.mus, e.cat, ZT[e.zona]].join(' ')).includes(x))); };

window.Gen = { crear, opciones, alternativa, recomendar, porque, buscar, buscarEj, apto };
}
