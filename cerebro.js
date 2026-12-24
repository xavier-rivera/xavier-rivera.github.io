// Pulso con otras apps: un pedido que entiende cualquier modelo (ChatGPT, Gemini, Claude o uno local), la lectura de su respuesta y una nota Markdown para Obsidian u otro segundo cerebro.
// Todo pasa en el teléfono: nada se envía solo.
{
const P = () => window.Pulso, D = () => P().D, quitar = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const minutos = h => Math.round((h.seg || 0) / 60), aptos = () => EJ.filter(e => Gen.apto(e, D().perfil.edad));
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const equipo = () => D().perfil.eq?.length ? D().perfil.eq.map(id => EQ.find(e => e.id === id)?.t).filter(Boolean).join(', ') : 'ninguno';
const celda = s => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();

// No lleva el nombre ni los datos de Salud.
function pedido() {
  const p = D().perfil, h = D().hist.slice(0, 10);
  return `Sos mi entrenador. Armame una rutina para la app Pulso con estos datos.

Objetivo: ${p.obj}. Nivel: ${p.nivel}. Edad: ${p.edad} años. Equipo: ${equipo()}. Meta: ${p.meta} minutos por día, ${p.metaSem} entrenos por semana.
Últimos entrenos:
${h.length ? h.map(x => `- ${x.f}: ${celda(x.t)}, ${minutos(x)} min${x.esf ? `, esfuerzo ${x.esf} de 10` : ''}`).join('\n') : '- Ninguno todavía'}

Usá solo ejercicios de esta lista, con el id exacto:
${aptos().map(e => `- ${e.id}: ${e.t} (${e.zona}, ${e.cat}${e.eq ? `, usa ${EQ.find(q => q.id === e.eq)?.t.toLowerCase()}` : ''})`).join('\n')}

Empezá con un calentamiento y cerrá con movilidad. No repitas el mismo ejercicio dos veces seguidas. Trabajo y pausa van en segundos.
Primero explicame en dos líneas por qué la elegiste y después terminá con este JSON:
\`\`\`json
{"nombre":"Piernas en 10","trabajo":40,"pausa":20,"ejercicios":["marcha","media","isquios"]}
\`\`\``;
}

// Acepta la respuesta entera, con texto alrededor. Devuelve { r, fuera } o { error }.
function leer(txt) {
  txt = String(txt ?? '').slice(0, 100000).replace(/[“”]/g, '"'); let o = null;
  for (let i = txt.indexOf('{'), n = 0; i >= 0 && n < 200; i = txt.indexOf('{', i + 1), n++) for (let j = txt.lastIndexOf('}'), m = 0; j > i && m < 20; j = txt.lastIndexOf('}', j - 1), m++) {
    try { const x = JSON.parse(txt.slice(i, j + 1)); if (Array.isArray(x?.ejercicios)) { o = x; break; } } catch {}
    if (o || !j) break;
  }
  if (!o) return { error: 'No encontramos una rutina en ese texto. Pegá la respuesta completa, con la parte que empieza con {.' };
  const por = new Map(EJ.flatMap(e => [[quitar(e.id), e], [quitar(e.t), e]])), ej = [], fuera = [];
  for (const x of o.ejercicios.slice(0, 80)) {
    const n = typeof x === 'string' ? x : x?.id || x?.nombre || '', e = por.get(quitar(n));
    if (e && Gen.apto(e, D().perfil.edad)) ej.push(e.id); else fuera.push(String(n).slice(0, 40));
  }
  if (!ej.length) return { error: 'Ningún ejercicio de esa rutina está en Pulso para tu edad. Copiá el pedido y probá de nuevo.' };
  const num = (v, a, b, def) => Number.isFinite(+v) && +v > 0 ? Math.round(Math.min(b, Math.max(a, +v))) : def;
  const w = num(o.trabajo, 10, 180, 40), d = num(o.pausa, 5, 180, 20), l = ej.map(id => EJID[id]), mas = k => { const c = {}; for (const e of l) c[e[k]] = (c[e[k]] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1])[0]; };
  const cat = mas('cat')[0], zona = mas('zona'), int = w <= 30 || d >= w ? 1 : w >= 45 && d <= 15 ? 3 : 2;
  return { fuera, r: { id: 'p' + Date.now(), t: String(o.nombre || 'Rutina de tu IA').replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Rutina de tu IA', n: ['', 'Suave', 'Intermedio', 'Avanzado'][int],
    tipo: { fuerza: 'Fuerza', cardio: 'Cardio', yoga: 'Yoga', movilidad: 'Movilidad', core: 'Core', hiit: 'HIIT' }[cat] || 'Fuerza', zona: zona[1] > l.length / 2 ? zona[0] : 'todo', int, eq: [...new Set(l.map(e => e.eq).filter(Boolean))], ej, w, d, min: Math.max(1, Math.round(ej.length * (w + d) / 60)), propia: true } };
}

// Las fechas van como [[enlaces]]: en Obsidian se unen con las notas diarias.
function nota() {
  const p = D().perfil, c = P().calc, t = c.totales('todo'), h = D().hist.slice(0, 60), ph = c.planHoy();
  return `---
tipo: pulso
fecha: ${hoy()}
nivel: ${c.nivel()}
xp: ${c.xp()}
racha: ${c.racha()}
entrenos: ${t.entrenos}
minutos: ${t.min}
tags: [pulso, entrenamiento]
---

# Pulso

## Perfil
- Objetivo: ${p.obj}
- Nivel: ${p.nivel}
- Edad: ${p.edad}
- Equipo: ${equipo()}
- Meta: ${p.meta} minutos por día, ${p.metaSem} entrenos por semana${ph ? `\n- Plan: ${ph.plan.t}, ${Math.round(ph.pct * 100)}% hecho` : ''}

## Entrenos
${h.length ? `| Fecha | Entreno | Minutos | XP | Esfuerzo | Nota |\n| --- | --- | --- | --- | --- | --- |\n${h.map(x => `| [[${x.f}]] | ${celda(x.t)} | ${minutos(x)} | ${x.xp || 0} | ${x.esf || ''} | ${celda(x.nota)} |`).join('\n')}` : 'Todavía no hay entrenos.'}

## Mis rutinas
${D().prop.length ? D().prop.map(r => `### ${celda(r.t)}\n${r.w} s de ejercicio, ${r.d} s de pausa.\n${r.ej.map((id, i) => `${i + 1}. ${EJID[id]?.t || id}`).join('\n')}`).join('\n\n') : 'Todavía no guardaste rutinas propias.'}
`;
}
window.Cerebro = { pedido, leer, nota, archivo: () => `Pulso ${hoy()}` };
}
