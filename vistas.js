// Pantallas de Pulso: cada función devuelve HTML. No guarda nada: lee Pulso.D, Pulso.U y Pulso.calc.
const esc = v => String(v ?? '').replace(/[&<>"']/g, m => `&#${m.charCodeAt(0)};`);
{
const D = () => Pulso.D, U = () => Pulso.U, K = () => Pulso.calc;
const TABS = [['inicio', 'Inicio', 'casa'], ['explorar', 'Explorar', 'lupa'], ['planes', 'Planes', 'calendario'], ['actividad', 'Actividad', 'barras'], ['crear', 'Crear', 'camara']];
const TIPOS = [['Fuerza', 'mancuernas'], ['Cardio', 'correr'], ['HIIT', 'fuego'], ['Yoga', 'hoja'], ['Movilidad', 'cambio'], ['Core', 'mancha']];
const ZONAS = [['todo', 'Cuerpo entero', 'burpee'], ['piernas', 'Piernas y glúteos', 'sentadillas'], ['core', 'Abdomen', 'plancha'], ['brazos', 'Brazos y hombros', 'flexiones'], ['espalda', 'Espalda', 'superman']];
const NIV = ['Suave', 'Principiante', 'Intermedio', 'Avanzado'], MINS = [['10', 'Hasta 10 min'], ['20', '11 a 20 min'], ['30', '21 a 30 min'], ['45', 'Más de 30 min']], LUG = [['casa', 'En casa'], ['aire', 'Al aire libre']];
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], CAT = { Movimiento: 'correr', Alimentación: 'comida', Descanso: 'luna', Mente: 'mente', Conexión: 'gente' };
const ic = (a, b = 'rayito') => I[a] || I[b] || '';
const rut = id => RUT.find(r => r.id === id) || D().prop.find(r => r.id === id);
const min = r => r.min ?? Math.round(r.ej.length * ((r.w || 40) + (r.d || 20)) / 60), xpDe = r => r.ej.length * 10, propia = r => r.propia || !r.img;
const eqT = r => r.eq?.length ? r.eq.map(e => EQ.find(x => x.id === e)?.t).filter(Boolean).join(', ') : 'Sin equipo';
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, foto = (src, extra = '') => `<img src="${esc(src)}" alt="" loading="lazy"${extra}>`;
const cab = (t, a = '', tag = 'h2') => `<div class="cab"><${tag}>${t}</${tag}>${a}</div>`;
const ver = (a, id, t = 'Ver todo') => `<button class="link" data-a="${a}" data-id="${id}">${t}</button>`;
const fuerza = n => `<i class="int" role="img" aria-label="Intensidad ${n || 1} de 3">${[1, 2, 3].map(k => `<b${k <= (n || 1) ? ' class="on"' : ''}></b>`).join('')}</i>`;
const fav = r => { const q = D().fav.includes(r.id); return `<button class="red" data-a="fav" data-id="${r.id}" aria-pressed="${q}" aria-label="Guardar ${esc(r.t)}">${q ? I.marcado : I.marca}</button>`; };
const tarjeta = (r, pie) => `<article class="rut"><button class="abre" data-a="rutina" data-id="${r.id}"><span class="im${propia(r) ? ' propia" data-mini="' + r.ej[0] : ''}">${propia(r) ? '' : foto(r.img)}${r.nuevo ? '<em>Nueva</em>' : ''}</span><span class="tx"><small>${min(r)} min · ${r.tipo || 'A medida'}</small><strong>${esc(r.t)}</strong><small class="g">${pie ? esc(pie) : `${r.n} · ${eqT(r)}`}</small></span></button>${fav(r)}</article>`;
const fila = r => `<div class="item"><button class="fila" data-a="rutina" data-id="${r.id}"><span class="mini${propia(r) ? '" data-mini="' + r.ej[0] : ' f'}">${propia(r) ? '' : foto(r.img)}</span><div><h3>${esc(r.t)}</h3><p class="g p">${min(r)} min · ${r.n} · ${eqT(r)}</p></div></button>${fav(r)}</div>`;
const riel = l => `<div class="riel">${l.join('')}</div>`;
const filaEj = (e, a = 'demo') => `<button class="fila" data-a="${a}" data-id="${e.id}"><span class="mini" data-mini="${e.id}"></span><div><h3>${e.t}</h3><p class="g p">${e.eq ? EQ.find(x => x.id === e.eq).t : 'Sin equipo'}</p></div>${I.der}</button>`;
const lista3d = l => `<div class="lista">${l.map(e => filaEj(e)).join('')}</div>`;
const chip = (a, k, id, t, on, i = '') => `<button data-a="${a}" data-k="${k}" data-id="${id}" aria-pressed="${!!on}">${i}${t}</button>`;
const aro = (n, v, max) => { const L = 314.16; return `<div class="aro"><svg viewBox="0 0 116 116" aria-hidden="true"><circle cx="58" cy="58" r="50"/>${v ? `<circle class="v" cx="58" cy="58" r="50" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - Math.min(1, v / max))}"/>` : ''}</svg>${n}</div>`; };
const consejoC = c => `<button class="con3" data-a="consejo" data-id="${c.id}"><i>${ic(CAT[c.cat], 'chispa')}</i><small class="lima">${c.cat}</small><strong>${esc(c.t)}</strong><small class="g">${c.min} min de lectura</small></button>`;
const colC = c => `<button class="col" data-a="coleccion" data-id="${c.id}">${foto(c.img)}<span><strong>${esc(c.t)}</strong><small>${pl(c.rut.length, 'rutina', 'rutinas')}</small></span></button>`;
const planC = p => `<button class="planc" data-a="plan" data-id="${p.id}">${foto(p.img)}<span><small>${p.n}</small><strong>${esc(p.t)}</strong><small>${esc(p.sub)}</small></span></button>`;
const barra = p => `<div class="prog" role="progressbar" aria-label="Avance del plan" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.min(100, p)}%"></i></div>`;
const activos = () => Object.values(U().f).filter(Boolean).length;
// portada: la rutina del día cambia con la fecha local y respeta la edad del perfil; usa solo las rutinas con foto
const CONFOTO = ['cuerpo', 'sinsaltos', 'movilidad', 'piernas', 'familia', 'fuerza', 'pausa', 'cardio'];
function portada(f = new Date()) {
  const l = CONFOTO.filter(id => rut(id).ej.every(e => Gen.apto(EJID[e], D().perfil.edad || '18 a 64'))), n = Math.round(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / 864e5), usa = [l[n % l.length]];
  const otra = o => { const id = o.find(x => l.includes(x) && !usa.includes(x)); usa.push(id); return id; };
  return [[usa[0], 'Rutina del día'], [otra(['fuerza', 'sinsaltos', 'pausa', 'movilidad']), 'Para empezar'], [otra(['cardio', 'familia', 'movilidad']), 'Al aire libre']];
}

// el plan de hoy: día pendiente, hecho, descanso o invitación
function hoy() {
  const p = K().planHoy();
  if (!p) return `<button class="hoyc nada" data-a="ir" data-id="planes"><i>${ic('calendario')}</i><div><h3>Empezá un plan</h3><p class="g p">Semanas armadas, con días de descanso incluidos</p></div>${I.der}</button>`;
  const r = p.rut, pct = p.pct <= 1 ? p.pct * 100 : p.pct;
  return `<div class="hoyc"><div class="hoyt"><button class="link g" data-a="plan" data-id="${p.plan.id}">${esc(p.plan.t)} · semana ${p.s + 1} de ${p.plan.semanas.length}</button></div>${barra(pct)}
  ${p.hecho ? `<h3 class="con lima">${I.ok}Cumpliste con lo de hoy</h3><p class="g p">Descansá. Mañana seguimos.</p>` : r ? `<div class="hoyr"><div><strong>${esc(r.t)}</strong><p class="g p">${min(r)} min · ${r.n} · ${eqT(r)}</p></div><button class="btn" data-a="planDia" data-id="${p.s}-${p.d}">${I.play}Entrenar</button></div>` : `<h3 class="con">${ic('luna')}Hoy toca descansar</h3><p class="g p">Una caminata suave también suma.</p>`}</div>`;
}
const tira = () => `<ol class="tira">${K().semana().map(d => `<li${d.hoy ? ' class="hoy"' : ''}><span class="${d.min ? 'on' : ''}">${d.min ? I.ok : ''}</span>${d.dia}<b class="sr">${d.min ? `${d.min} minutos` : 'sin actividad'}</b></li>`).join('')}</ol>`;

const Vistas = window.Vistas = {
  portada,
  cabecera: () => { const r = K().racha(); return `<span aria-label="Racha: ${pl(r, 'día', 'días')}"><span class="fu">${I.fuego}</span>${r}</span><span><span class="lima">${I.rayo}</span>Nivel ${K().nivel()}</span><a class="gu" href="#guardados" aria-label="Guardados"${U().tab === 'guardados' ? ' aria-current="page"' : ''}>${U().tab === 'guardados' ? I.marcado : I.marca}</a><button class="av" data-a="perfil" aria-label="Editar perfil">${esc(D().perfil.ini)}</button>`; },
  nav: () => TABS.map(([id, t, i]) => `<a href="#${id}"${id === U().tab ? ' aria-current="page"' : ''}>${ic(i)}${t}</a>`).join(''),

  inicio() {
    const d = D(), n = d.perfil.nombre, rec = Gen.recomendar({ hist: d.hist, perfil: d.perfil }).map(rut).filter(Boolean), hechos = K().entrenosSemana(), meta = d.perfil.metaSem || 3;
    const hero = Vistas.portada();
    return `<div class="hero"><div class="pista" id="pista">${hero.map(([id, e], i) => { const r = rut(id); return `<div class="slide"><img src="${r.img}" alt="" style="object-position:50% 30%"${i ? ' loading="lazy"' : ''}><p class="eti">${e}</p><h2>${r.t}</h2><p class="meta"><span>${min(r)} min</span><span>${r.n}</span><span>${eqT(r)}</span></p><div class="acc"><button class="btn" data-a="rutina" data-id="${id}">Ver rutina</button><button class="red" data-a="empezar" data-id="${id}" aria-label="Empezar ${r.t}">${I.play}</button>${fav(r)}</div></div>`; }).join('')}</div>
    <div class="puntos">${hero.map(([id], i) => `<button data-a="slide" data-id="${i}" aria-label="Ver ${rut(id).t}"${i === U().slide ? ' aria-current="true"' : ''}></button>`).join('')}</div></div>
    <section class="dosc"><div>${cab(n ? `Hola, ${esc(n)}` : 'Tu día', '', 'h1')}${hoy()}</div>
    <div class="sem"><div class="cab"><h3>Tu semana</h3><p class="g p">${hechos} de ${pl(meta, 'entreno', 'entrenos')}</p></div>${tira()}</div></section>
    <section>${cab('Para vos', ver('ir', 'explorar'))}${riel(rec.map(r => tarjeta(r, Gen.porque({ hist: d.hist, perfil: d.perfil }, r.id))))}</section>
    <button class="foto-cta" data-a="ir" data-id="crear"><i>${I.camara}</i><div><h3>${window.claude ? 'Crear rutina con una foto' : 'Escaneá tu lugar'}</h3><p>${window.claude ? 'Usá tu equipo o entrená sin elementos' : 'La cámara reconoce el equipo y armamos la rutina'}</p></div>${I.der}</button>
    ${COL.slice(0, 3).map(c => `<section>${cab(esc(c.t), ver('coleccion', c.id))}<p class="g sub">${esc(c.sub)}</p>${riel(c.rut.map(rut).filter(Boolean).slice(0, 8).map(r => tarjeta(r)))}</section>`).join('')}
    <section>${cab('Más colecciones')}${riel(COL.slice(3).map(colC))}</section>
    <section>${cab('Planes', ver('ir', 'planes'))}${riel(PLAN.map(planC))}</section>
    <section>${cab('Fuera del entrenamiento')}<p class="g sub">Lecturas cortas para moverte, comer, dormir y vivir mejor.</p>${riel(CONSEJO.map(consejoC))}</section>
    <section>${cab('Ejercicios en 3D', ver('ir', 'explorar', `Ver los ${EJ.length}`))}<div class="riel r3">${EJ.slice(0, 12).map(e => `<button class="ej3" data-a="demo" data-id="${e.id}"><span data-mini="${e.id}"></span><strong>${e.t}</strong></button>`).join('')}</div></section>`;
  },

  explorar: () => `${cab('Explorar', '', 'h1')}<div class="busca"><label class="cq">${I.lupa}<input id="q" type="search" aria-label="Buscar rutinas y ejercicios" placeholder="Buscar" autocomplete="off" enterkeyhint="search" value="${esc(U().q)}"></label><button class="btn o" data-a="filtros" aria-label="Filtros${activos() ? `, ${activos()} activos` : ''}">${ic('filtro')}${activos() ? `<b class="num">${activos()}</b>` : '<span class="lg">Filtros</span>'}</button></div>
    <div class="chips" role="group" aria-label="Tipo de entrenamiento">${TIPOS.map(([t, i]) => chip('filtro', 'tipo', t, t, U().f.tipo === t, ic(i))).join('')}</div><div id="res">${Vistas.resultados()}</div>`,
  resultados() {
    const { q, f } = U();
    if (q.trim() || activos()) {
      const l = Gen.buscar({ q, ...f }), e = q.trim() ? Gen.buscarEj(q) : [];
      const eti = { tipo: v => v, n: v => v, zona: v => ZONAS.find(z => z[0] === v)?.[1], min: v => MINS.find(m => m[0] === String(v))?.[1], l: v => LUG.find(m => m[0] === v)?.[1], eq: v => v === 'sin' ? 'Sin equipo' : EQ.find(x => x.id === v)?.t };
      return `<div class="cab"><p role="status"><b>${pl(l.length, 'rutina', 'rutinas')}</b>${e.length ? ` y ${pl(e.length, 'ejercicio', 'ejercicios')}` : ''}</p><button class="link" data-a="limpiar">Limpiar</button></div>${activos() ? `<div class="sel">${Object.entries(f).filter(x => x[1]).map(([k, v]) => `<button data-a="filtro" data-k="${k}" data-id="${esc(v)}" aria-label="Quitar filtro ${esc(eti[k]?.(v))}">${esc(eti[k]?.(v))}${I.x}</button>`).join('')}</div>` : ''}
      ${l.length ? `<div class="grilla">${l.map(r => tarjeta(r)).join('')}</div>` : e.length ? '' : `<div class="vacio"><h2>Nada por acá</h2><p class="g">Probá con otra palabra o sacá un filtro. También podés armar la tuya.</p><button class="btn" data-a="ir" data-id="crear">Crear una rutina</button></div>`}${e.length ? `<section>${cab('Ejercicios')}${lista3d(e)}</section>` : ''}`;
    }
    return `<section>${cab('Por grupo muscular')}<div class="zonas">${ZONAS.map(([id, t, e]) => `<button data-a="filtro" data-k="zona" data-id="${id}"><span data-mini="${e}"></span><strong>${t}</strong></button>`).join('')}</div></section>
    <section>${cab('Según tu tiempo')}<div class="tiempos">${MINS.map(([id, t]) => `<button data-a="filtro" data-k="min" data-id="${id}">${I.reloj}<strong>${t}</strong>${I.der}</button>`).join('')}</div></section>
    <section>${cab('Colecciones')}<div class="cols">${COL.map(colC).join('')}</div></section>
    <section>${cab(`Todas las rutinas`, `<p class="g">${RUT.length}</p>`)}<div class="grilla">${RUT.map(r => tarjeta(r)).join('')}</div></section>
    <section>${cab('Ejercicios en 3D', `<p class="g">${EJ.length}</p>`)}${lista3d(EJ)}</section>`;
  },

  planes() {
    if (U().plan) return Vistas.plan(U().plan);
    const p = K().planHoy();
    return `${cab('Planes', '', 'h1')}${p ? `<section class="pri">${hoy()}</section>` : '<p class="g sub">Elegí un objetivo y seguí un calendario por semanas. Podés pausarlo o cambiarlo cuando quieras.</p>'}<div class="gplan">${PLAN.map(x => planC(x)).join('')}</div>`;
  },
  plan(id) {
    const p = PLAN.find(x => x.id === id), mio = D().plan?.id === id, dn = d => { if (!mio) return `Día ${d + 1}`; const [a, m, x] = D().plan.ini.split('-').map(Number); return DIAS[(new Date(a, m - 1, x + d).getDay() + 6) % 7]; }, h = mio ? D().plan.hechos || {} : {}, s = Math.min(U().semana || 0, p.semanas.length - 1), tot = p.semanas.flat().filter(Boolean).length, hoyP = mio ? K().planHoy() : null;
    return `<div class="tapa">${foto(p.img)}<button class="cerrar" data-a="planVolver" aria-label="Volver a planes">${I.der}</button><div><p class="eti">${D().planesFin?.includes(id) ? 'Ya lo completaste' : 'Plan de entrenamiento'}</p><h1>${esc(p.t)}</h1></div></div>
    <dl class="datos"><div><dt>Semanas</dt><dd>${p.semanas.length}</dd></div><div><dt>Entrenos</dt><dd>${tot}</dd></div><div><dt>Nivel</dt><dd class="t">${p.n}</dd></div></dl>
    <p class="texto">${esc(p.desc)}</p><p class="g p">Equipo: ${eqT(p)}</p>
    ${mio ? `<div class="av2"><p class="p"><b>${Object.keys(h).length} de ${tot}</b> entrenos hechos</p>${barra(Object.keys(h).length / tot * 100)}</div>` : `<button class="btn w fijo" data-a="planEmpezar" data-id="${id}">${D().plan ? 'Cambiar a este plan' : 'Empezar plan'}</button>`}
    <div class="chips sema" role="group" aria-label="Semana">${p.semanas.map((_, i) => chip('semana', 's', i, `Semana ${i + 1}`, i === s)).join('')}</div>
    <ol class="dias">${p.semanas[s].map((r, d) => { const k = `${s}-${d}`, x = r && rut(r), esHoy = hoyP && hoyP.s === s && hoyP.d === d; return `<li${esHoy ? ' class="hoy"' : ''}>${x ? `<button class="fila" ${mio ? `data-a="planDia" data-id="${k}"` : `data-a="rutina" data-id="${r}"`}><span class="mini f">${foto(x.img)}</span><div><p class="p ${esHoy ? 'lima' : 'g'}">${dn(d)}${esHoy ? ' · hoy' : ''}</p><h3>${esc(x.t)}</h3><p class="g p">${min(x)} min · ${x.tipo}</p></div>${h[k] ? `<span class="lima" role="img" aria-label="Hecho">${I.ok}</span>` : I.der}</button>` : `<div class="fila desca"><span class="mini">${ic('luna')}</span><div><p class="p ${esHoy ? 'lima' : 'g'}">${dn(d)}${esHoy ? ' · hoy' : ''}</p><h3>Descanso</h3></div></div>`}</li>`; }).join('')}</ol>
    ${mio ? `<button class="link c" data-a="planDejar">Dejar este plan</button>` : ''}`;
  },

  actividad() {
    const d = D(), c = K(), sub = U().sub || 'semana', t = c.totales(sub), x = c.xp(), m = c.minHoy(), sem = c.semana(), tope = Math.max(d.perfil.meta || 15, ...sem.map(v => v.min)), lg = c.logros(), ok = lg.filter(l => l.ok).length, hs = c.entrenosSemana(), ms = d.perfil.metaSem || 3;
    return `${cab('Actividad', `<button class="btn o ch" data-a="registrar">${I.mas}Registrar</button>`, 'h1')}
    <div class="chips" role="group" aria-label="Período">${[['semana', 'Semana'], ['mes', 'Mes'], ['todo', 'Todo']].map(([id, n]) => chip('sub', '', id, n, id === sub)).join('')}</div>
    <div class="actv"><div><p class="enorme">${t.min}</p><p class="g">${t.min === 1 ? 'minuto' : 'minutos'} ${{ semana: 'esta semana', mes: 'este mes', todo: 'en total' }[sub]}</p>
    <dl class="datos"><div><dt>Entrenos</dt><dd>${t.entrenos}</dd></div><div><dt>XP</dt><dd>${t.xp}</dd></div><div><dt>Km</dt><dd>${(+t.km || 0).toLocaleString('es-AR', { maximumFractionDigits: 1 })}</dd></div></dl></div>
    <figure class="barrasem"><figcaption class="p g">Minutos por día, esta semana</figcaption><ol>${sem.map(v => `<li${v.hoy ? ' class="hoy"' : ''}><b>${v.min || ''}</b><i${v.min ? '' : ' class="no"'} style="height:${v.min ? Math.max(5, v.min / tope * 100) : 1.5}%"></i><span>${v.dia}</span></li>`).join('')}</ol></figure></div>
    <div class="anillos"><div class="anillo"><div><h3>Minutos de hoy</h3><p class="g">${m} de ${d.perfil.meta}</p></div>${aro(m, m, d.perfil.meta)}</div><div class="anillo"><div><h3>Nivel ${c.nivel()}</h3><p class="g">${x % 300} de 300 XP</p></div>${aro(x % 300, x % 300, 300)}</div><div class="anillo"><div><h3>Entrenos de la semana</h3><p class="g">${hs} de ${ms}</p></div>${aro(hs, hs, ms)}</div></div>
    ${Vistas._salud()}
    <section>${cab('Logros', ver('logros', '', `${ok} de ${lg.length}`))}<div class="riel r3">${[...lg].sort((a, b) => b.ok - a.ok || b.avance - a.avance).slice(0, 8).map(Vistas._logro).join('')}</div></section>
    <section>${cab('Historial')}${d.hist.length ? `<ul class="hist">${d.hist.slice(0, 60).map(h => { const dt = h.f ? new Date(h.f + 'T12:00') : new Date(h.id); return `<li><i>${ic(h.tipo === 'manual' ? { Correr: 'correr', Caminar: 'caminar', Bici: 'bici', Bicicleta: 'bici', Fútbol: 'pelota' }[h.dep] || 'reloj' : 'mancuernas')}</i><div><h3>${esc(h.t)}</h3><p class="g p">${dt.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })} · ${Math.max(1, Math.round(h.seg / 60))} min${h.km ? ` · ${(+h.km).toLocaleString('es-AR')} km` : ''}${h.esf ? ` · esfuerzo ${+h.esf}/10` : ''}</p>${h.nota ? `<p class="p">${esc(h.nota)}</p>` : ''}</div><b class="lima">+${+h.xp} XP</b><button class="x" data-a="borrarAct" data-id="${+h.id}" aria-label="Borrar ${esc(h.t)}">${ic('tacho', 'x')}</button></li>`; }).join('')}</ul>` : `<div class="vacio"><h2>Tu primer entreno te espera</h2><p class="g">Cada ejercicio completado suma 10 XP. La racha cuenta los días seguidos con actividad.</p><button class="btn" data-a="ir" data-id="explorar">Elegir una rutina</button></div>`}</section>`;
  },
  _logro: l => `<div class="logro${l.ok ? ' ok' : ''}"><i>${ic(l.ic, 'trofeo')}</i><strong>${esc(l.t)}</strong><small class="g">${esc(l.sub)}</small>${l.ok ? '<small class="lima">Conseguido</small>' : `<div class="prog"><i style="width:${Math.min(1, l.avance || 0) * 100}%"></i></div>`}</div>`,

  guardados() {
    const l = [...D().prop, ...RUT].filter(r => D().fav.includes(r.id));
    return `${cab('Guardados', '', 'h1')}${l.length ? `<div class="grilla">${l.map(r => tarjeta(r)).join('')}</div>` : `<div class="vacio"><h2>Sin rutinas guardadas</h2><p class="g">Tocá el marcador de cualquier rutina y la vas a encontrar acá.</p><button class="btn" data-a="ir" data-id="explorar">Explorar rutinas</button></div>`}`;
  },

  crear() {
    const { C, foto: f, analizando: an, notaIA } = U(), cuid = C.edad === '6 a 12' || C.edad === '65+', [w, d] = RITMO[C.ritmo];
    const op = (k, l, n) => `<div class="op" style="--n:${n}">${l.map(v => { const [id, t] = Array.isArray(v) ? v : [v, v]; return `<button data-a="op" data-k="${k}" data-id="${id}" aria-pressed="${String(C[k]) === String(id)}"${k === 'ritmo' && id === 'Intenso' && cuid ? ' disabled' : ''}>${t}</button>`; }).join('')}</div>`;
    return `<div class="crear"><div>${cab('Armá tu rutina', '', 'h1')}<button class="btn o ch lima" data-a="bienvenida" style="margin-bottom:16px">${I.play}Escuchar bienvenida</button>
    <div class="marco"><div class="parque"><img src="${f ? esc(f.url) : 'img/parque.jpg'}" alt="${f ? 'Tu foto' : 'Parque de calistenia con barras verdes'}">
    ${f ? `<button class="cerrar" data-a="sinfoto" aria-label="Quitar la foto">${I.x}</button><div class="tx"><h3>${an ? 'Buscando equipamiento…' : 'Tu foto está lista'}</h3><p>${an ? 'Puede tardar unos segundos' : 'Analizala o marcá abajo lo que tengas'}</p></div>`
      : `${[['barra-flexiones', 16, 47], ['suspension', 47, 20], ['paralelas-rodillas', 83, 50]].map(([id, x, y]) => `<button class="pto" style="left:${x}%;top:${y}%" data-a="demo" data-id="${id}" aria-label="${EJID[id].t}">${I.mas}</button>`).join('')}<div class="tx"><h3>Explorá las barras</h3><p>Tocá un punto para ver el ejercicio en 3D</p></div>`}</div>
    ${!window.claude ? Vistas._pieEsc() : `<div class="pie">${f ? `<button class="btn w" data-a="analizar"${an ? ' disabled' : ''}>${I.chispa}${an ? 'Analizando…' : 'Analizar con IA'}</button>` : ''}
    <div class="dos"><button class="btn${f ? ' o' : ''}" data-a="camara">${I.camara}Sacar foto</button><button class="btn o" data-a="galeria">${I.foto}Galería</button></div>
    ${notaIA ? `<p role="status">${esc(notaIA)}</p>` : ''}<p class="nota">${I.candado}Claude ve la foto solo si tocás Analizar. Pulso no la guarda.</p>${f ? '' : `<button class="link" data-a="portada">Probar con el parque de la portada</button>`}</div>`}</div></div>
    <div>${cab('¿Qué vas a usar?')}<p class="g p">Podés marcar varias opciones o entrenar sin equipo.</p>
    <div class="eqs">${EQ.map(e => `<button data-a="eq" data-id="${e.id}" aria-pressed="${C.eq.includes(e.id)}">${ic(e.id)}<h3>${e.t}</h3><span class="g p">${e.s}</span></button>`).join('')}</div>
    <button class="sin" data-a="sin" aria-pressed="${!C.eq.length}">${C.eq.length ? '' : I.ok}Sin equipo</button>
    ${C.fijos.length ? `<p class="p" style="margin-top:18px"><b>Entran seguro</b></p><div class="sel">${C.fijos.map(id => `<button data-a="fijo" data-id="${id}" aria-label="Quitar ${EJID[id].t}">${EJID[id].t}${I.x}</button>`).join('')}</div>` : ''}
    <div class="marco form"><h2>Tu entrenamiento</h2>
    <fieldset><legend>Objetivo</legend>${op('obj', ['Cuerpo completo', 'Fuerza', 'Cardio', 'Movilidad', 'Yoga', 'Core'], 2)}</fieldset>
    <fieldset><legend>Zona</legend>${op('zona', [['todo', 'Todo'], ['piernas', 'Piernas'], ['core', 'Abdomen'], ['brazos', 'Brazos'], ['espalda', 'Espalda']], 3)}</fieldset>
    <fieldset><legend>Edad en años</legend>${op('edad', ['6 a 12', '13 a 17', '18 a 64', '65+'], 4)}</fieldset>
    <fieldset><legend>Ritmo</legend>${op('ritmo', ['Suave', 'Normal', 'Intenso'], 3)}<p class="g p" style="margin-top:9px">${w} s de ejercicio · ${d} s de pausa${cuid ? '. Para esta edad no usamos el ritmo intenso.' : ''}</p></fieldset>
    <fieldset><legend>Duración</legend>${op('min', [6, 10, 15, 20, 30, 45].map(n => [n, n + ' min']), 3)}</fieldset>
    <button class="btn w" data-a="generar">Generar rutina${I.flecha}</button><button class="btn o w" data-a="cerebro">Pedírsela a tu IA</button></div></div></div>`;
  },

  _pieEsc: () => `<div class="pie"><button class="btn w" data-a="unaFoto">${I.camara}Reconocer con una foto</button><div class="dos"><button class="btn o" data-a="escanear">Escanear el lugar</button><button class="btn o" data-a="lugar">${I.foto}Galería</button></div><p class="nota">${I.candado}La IA trabaja en tu teléfono. Las imágenes no se envían ni se guardan.</p></div>`,

  // ---------- escáner ----------
  escaner: () => `<div class="es"><video playsinline muted autoplay aria-hidden="true"></video>
    <div class="es-t"><button class="red" data-a="escCerrar" aria-label="Cerrar el escáner">${I.x}</button></div>
    <div class="es-c"><svg viewBox="0 0 200 200" role="img" aria-label="Recorrido del lugar">${Array.from({ length: 12 }, (_, i) => { const p = g => { const r = (g - 90) * Math.PI / 180; return `${(100 + 88 * Math.cos(r)).toFixed(1)} ${(100 + 88 * Math.sin(r)).toFixed(1)}`; }; return `<path d="M${p(i * 30 - 12)}A88 88 0 0 1 ${p(i * 30 + 12)}"/>`; }).join('')}</svg></div>
    <div class="es-b"><p class="es-m" role="status">Preparando la cámara y la IA…</p><div class="sel es-l" aria-live="polite"></div><button class="btn w" data-a="escListo" disabled>Listo, ya mostré todo</button></div></div>`,
  escFalla: tipo => { const [t, p] = { permiso: ['Falta permiso para la cámara', 'Activalo para Pulso en los ajustes del teléfono o del navegador. Mientras tanto, podés usar fotos.'], camara: ['No pudimos abrir la cámara', 'Puede estar en uso por otra app. Cerrala y probá de nuevo, o usá fotos.'], ia: ['No pudimos cargar la IA', 'La primera vez necesita internet. También puede faltarle una actualización a tu teléfono. Podés marcar el equipo a mano.'] }[tipo];
    return `<div class="es-r cu"><h2>${t}</h2><p class="g">${p}</p>${tipo === 'ia' ? '' : `<button class="btn" data-a="unaFoto">Reconocer con una foto</button><button class="btn o" data-a="lugar">Elegir de la galería</button>`}<button class="btn o" data-a="escanear">Probar de nuevo</button><button class="link" data-a="escCerrar">Marcar el equipo a mano</button></div>`; },
  escRes: x => `<div class="es-r cu"><h2>${x.eq.length || x.otros?.length || Object.keys(x.foto).length ? 'Esto encontramos' : 'No reconocimos equipo'}</h2><p class="g">${x.eq.length ? 'La IA puede confundirse. Corregí la lista tocando cada opción.' : 'Marcá lo que haya en el lugar, o seguí sin equipo.'}</p>
    <div class="eqs">${EQ.map(e => `<button data-a="escEq" data-id="${e.id}" aria-pressed="${x.eq.includes(e.id)}">${x.foto[e.id] ? `<img src="${x.foto[e.id]}" alt="">` : ic(e.id)}<h3>${e.t}</h3><span class="g p">${e.s}</span></button>`).join('')}</div>
    ${x.otros?.length ? `<p class="g p">También vimos: ${x.otros.join(', ')}. Todavía no tenemos ejercicios para eso.</p>` : ''}
    ${x.foto.alta ? '<p class="g p">Si la barra te queda a la cintura, marcá Barra fija.</p>' : ''}<p class="g p">Antes de colgarte o apoyarte, fijate que esté firme y seco.</p>
    <button class="btn" data-a="escGenerar">Generar rutina${I.flecha}</button><button class="btn o" data-a="unaFoto">Sacar otra foto</button><button class="btn o" data-a="escanear">Escanear el lugar</button><button class="link" data-a="escCerrar">Cancelar</button></div>`,

  // ---------- hojas ----------
  rutina(r, { nueva } = {}) {
    const pro = propia(r), bl = r.bloques?.length ? r.bloques : null;
    const paso = (id, i) => `<div class="item"><button class="fila" data-a="demo2" data-id="${id}"><span class="mini" data-mini="${id}"></span><div><h3>${EJID[id].t}</h3><p class="g p">${r.w || 40} s</p></div>${nueva ? '' : I.der}</button>${nueva ? `<button class="x" data-a="cambiar" data-id="${i}" aria-label="Cambiar ${EJID[id].t}">${I.cambio}</button><button class="x" data-a="sacar" data-id="${i}" aria-label="Quitar ${EJID[id].t}">${I.x}</button>` : ''}</div>`;
    return `<div class="tapa${pro ? ' lisa' : ''}">${pro ? `<span class="fig" data-mini="${r.ej[0]}"></span>` : foto(r.img)}<div><p class="eti">${r.tipo || 'A tu medida'}</p><h2>${esc(r.t)}</h2></div></div><div class="cu">
    <dl class="datos"><div><dt>Minutos</dt><dd>${min(r)}</dd></div><div><dt>Intensidad</dt><dd>${fuerza(r.int)}</dd></div><div><dt>XP</dt><dd>+${xpDe(r)}</dd></div></dl>
    ${r.desc || r.sub ? `<p class="texto">${esc(r.desc || r.sub)}</p>` : ''}
    <ul class="ficha"><li>${ic('velocidad', 'barras')}<span>${esc(r.n)}</span></li><li>${ic('mancuernas')}<span>${eqT(r)}</span></li><li>${ic('mancha', 'cubo')}<span>${ZONAS.find(z => z[0] === (r.zona || 'todo'))?.[1]}</span></li><li>${I.reloj}<span>${r.w || 40} s de ejercicio, ${r.d ?? 20} s de pausa</span></li></ul>
    ${bl ? bl.map(b => `<section>${cab(b.t, `<p class="g p">${pl(b.hasta - b.desde + 1, 'ejercicio', 'ejercicios')}</p>`)}<div class="pila">${r.ej.slice(b.desde, b.hasta + 1).map((id, i) => paso(id, b.desde + i)).join('')}</div></section>`).join('') : `<section>${cab('Ejercicios', `<p class="g p">${r.ej.length}</p>`)}<div class="pila">${r.ej.map(paso).join('')}</div></section>`}
    ${nueva ? `<button class="link" data-a="generar">Generar otra</button>` : r.propia ? `<button class="link" data-a="borrarProp" data-id="${r.id}">Borrar esta rutina</button>` : ''}</div>
    <div class="abajo"><button class="btn" data-a="empezar" data-id="${r.id}">${I.play}Empezar</button>${nueva ? '<button class="btn o" data-a="guardarNueva">Guardar</button>' : fav(r)}</div>`;
  },
  demo(e, { volver } = {}) {
    const q = U().C.fijos.includes(e.id);
    return `<div class="caja"><div class="escena"></div><div class="vis"><button class="red" data-a="cam" aria-label="Cambiar de ángulo">${ic('camara3d', 'cubo')}</button><button class="red" data-a="mus" aria-pressed="false" aria-label="Resaltar músculos">${ic('mancha', 'cubo')}</button></div></div><div class="cu"><div><h2>${e.t}</h2><p class="g p" style="margin-top:8px">${e.eq ? EQ.find(x => x.id === e.eq).t : 'Sin equipo'} · Arrastrá para girar</p></div>${e.mus?.length ? `<ul class="mus" aria-label="Músculos">${e.mus.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : ''}<button class="btn o ch lima guia" data-a="guia" data-id="${e.id}">${I.voz}<span>Escuchar la guía</span></button><ol class="pasos">${e.pasos.map(p => `<li>${p}</li>`).join('')}</ol>${e.no?.length ? `<p class="g p">No lo incluimos en rutinas para ${e.no.join(' ni ')} años.</p>` : ''}<p class="g p">Si sentís dolor o mareo, pará.</p>
    ${volver ? `<button class="btn o" data-a="volver">Volver a la rutina</button>` : `<button class="btn" data-a="fijo" data-id="${e.id}">${q ? 'Quitar de mi rutina' : 'Agregar a mi rutina'}</button>`}</div>`;
  },
  coleccion: c => `<div class="tapa">${foto(c.img)}<div><p class="eti">Colección</p><h2>${esc(c.t)}</h2></div></div><div class="cu"><p class="texto">${esc(c.sub)}</p><div class="pila">${c.rut.map(rut).filter(Boolean).map(fila).join('')}</div></div>`,
  consejo: c => `<div class="cu lee"><i class="gic">${ic(CAT[c.cat], 'chispa')}</i><p class="eti">${c.cat}</p><h2>${esc(c.t)}</h2><p class="g p">${c.min} min de lectura</p>${c.txt.map(p => `<p class="texto">${esc(p)}</p>`).join('')}</div>`,
  filtros() {
    const f = U().f, g = (t, k, l) => `<fieldset><legend>${t}</legend><div class="chips env">${l.map(([id, n]) => chip('filtro', k, id, n, String(f[k] ?? '') === id)).join('')}</div></fieldset>`, n = Gen.buscar({ q: U().q, ...f }).length;
    return `<div class="cu form2"><h2>Filtros</h2>${g('Tipo', 'tipo', TIPOS.map(t => [t[0], t[0]]))}${g('Zona', 'zona', ZONAS.map(z => [z[0], z[1]]))}${g('Duración', 'min', MINS)}${g('Nivel', 'n', NIV.map(x => [x, x]))}${g('Equipo', 'eq', [['sin', 'Sin equipo'], ...EQ.map(e => [e.id, e.t])])}${g('Lugar', 'l', LUG)}</div><div class="abajo"><button class="btn o" data-a="limpiar">Limpiar</button><button class="btn" data-a="cerrar">Ver ${pl(n, 'rutina', 'rutinas')}</button></div>`;
  },
  perfil() {
    const p = D().perfil;
    return `<form class="cu" id="f-perfil"><h2>Tu perfil</h2><div class="dos ig"><label>Nombre<input id="p-nombre" maxlength="24" autocomplete="given-name" value="${esc(p.nombre)}"></label><label>Iniciales<input id="p-ini" maxlength="3" autocomplete="off" required value="${esc(p.ini)}"></label></div><div class="dos ig"><label>Minutos por día<input id="p-meta" type="number" inputmode="numeric" min="5" max="180" required value="${+p.meta || 15}"></label><label>Entrenos por semana<input id="p-metasem" type="number" inputmode="numeric" min="1" max="7" required value="${+p.metaSem || 3}"></label></div><label>Edad en años<select id="p-edad">${['6 a 12', '13 a 17', '18 a 64', '65+'].map(e => `<option${e === (p.edad || '18 a 64') ? ' selected' : ''}>${e}</option>`).join('')}</select></label><button class="btn">Guardar cambios</button><button type="button" class="link" data-a="salud">${window.Pulso.S.hay ? `Conexión con ${window.Pulso.S.nombre}` : 'Conexión con Salud'}</button><button type="button" class="link" data-a="cerebro">Usar con tu IA</button>${WidgetRacha.esIphone() ? '<button type="button" class="link" data-a="widget">Widget de racha</button><button type="button" class="link" data-a="widgetSalud">Widget de pasos y calorías</button>' : ''}<button type="button" class="link" data-a="privacidad">Privacidad</button><button type="button" class="link" data-a="reset">Borrar mi progreso</button></form>`;
  },
  _salud() {
    const s = window.Pulso.S; if (!s.hay) return '';
    if (!s.on) return `<button class="foto-cta sal" data-a="salud"><i>${ic('corazon', 'chispa')}</i><div><h3>Conectar ${s.nombre}</h3><p>Mirá tus pasos y guardá ahí tus entrenos</p></div>${I.der}</button>`;
    const h = s.hoy, v = (x, u = '') => x == null ? '–' : Math.round(x).toLocaleString('es-AR') + (u && `<small> ${u}</small>`);
    return `<section>${cab(s.nombre, ver('salud', '', 'Ajustes'))}<div class="marco salu"><dl class="datos"><div><dt>Pasos hoy</dt><dd>${v(h?.pasos)}</dd></div><div><dt>Calorías</dt><dd>${v(h?.kcal)}</dd></div><div><dt>Último pulso</dt><dd>${v(h?.pulso)}</dd></div></dl>${h && h.pasos == null && h.kcal == null && h.pulso == null ? `<p class="g p">Sin datos de hoy. Si no aparecen, revisá los permisos en Ajustes.</p>` : ''}</div></section>`;
  },
  salud() {
    const s = window.Pulso.S, ios = s.app === 'ios', falta = s.estado === 'instalar', li = (i, t) => `<li>${ic(i, 'ok')}<span>${t}</span></li>`;
    if (!s.hay) return `<div class="cu lee"><i class="gic">${ic('corazon', 'chispa')}</i><h2>Conectá tu app de salud</h2><p class="texto">Apple Salud y Health Connect solo dan acceso a las apps instaladas en el teléfono. Desde esta página no se puede pedir ese permiso.</p><p class="texto">En la app de Pulso para iPhone y Android vas a poder ver tus pasos, calorías y pulso, y guardar ahí tus entrenamientos.</p><button class="btn" data-a="cerrar">Entendido</button></div>`;
    return `<div class="cu lee"><i class="gic">${ic('corazon', 'chispa')}</i><h2>${s.on ? `${s.nombre} conectada` : `Conectá ${s.nombre}`}</h2><p class="g">${s.on ? 'Podés cambiar los permisos cuando quieras.' : 'Vos elegís qué compartir en la pantalla siguiente.'}</p>
    <ul class="lsal">${li('caminar', 'Leemos tus pasos, calorías activas y pulso para mostrarlos en Actividad.')}${li('mancuernas', 'Guardamos los entrenamientos que hacés en Pulso, de un minuto o más.')}${li('candado', 'Esos datos no salen de tu teléfono y no se usan para publicidad.')}</ul>
    ${falta ? `<p role="status">Hace falta instalar o actualizar Health Connect.</p><button class="btn" data-a="saludAjustes">Abrir Google Play</button>` : s.estado === 'no' ? `<p role="status">Este dispositivo no tiene ${s.nombre}.</p>` : s.on
      ? `${s.guarda ? '' : `<p role="status">Falta el permiso para guardar entrenamientos.</p>`}<p class="g p">${ios ? 'En el iPhone: app Salud, tu foto, Apps, Pulso.' : 'En Health Connect: Permisos de apps, Pulso.'}</p><button class="btn" data-a="saludAjustes">Abrir ${s.nombre}</button><button class="link" data-a="saludNo">Dejar de usar en Pulso</button>`
      : `${s.estado === 'negado' ? `<p role="status">No diste ningún permiso. Podés probar de nuevo o activarlo desde ${s.nombre}.</p><button class="btn o" data-a="saludAjustes">Abrir ${s.nombre}</button>` : s.estado === 'error' ? `<p role="status">No pudimos conectar. Probá de nuevo.</p>` : ''}<button class="btn" data-a="saludSi"${s.cargando ? ' disabled' : ''}>${s.cargando ? 'Conectando…' : 'Continuar'}</button>`}
    <button class="link" data-a="privacidad">Cómo cuidamos tus datos</button></div>`;
  },
  widget: () => { const b = `<a class="btn" data-a="widUsar" href="${esc(WidgetRacha.enlace())}">Actualizar widget</a>`; return `<div class="cu"><h2>Widget de racha</h2><p class="g">Se arma con Scriptable, una app gratuita. Después de cada entreno, tocá «Actualizar widget».</p>
    <section class="cer"><h3>1. Instalá Scriptable</h3><a class="btn o" href="https://apps.apple.com/app/id1405459188" target="_blank" rel="noopener">Abrir en App Store</a></section>
    <section class="cer"><h3>2. Pegá el código</h3><p class="g p">Copialo, abrí Scriptable, tocá + y pegalo. Tocá el título de arriba, poné de nombre <b>Pulso</b> y guardá.</p><button type="button" class="btn o" data-a="widCodigo">Copiar código</button></section>
    <section class="cer"><h3>3. Pasale tu racha</h3><p class="g p">Se abre Scriptable y guarda solo tus días entrenados y tu racha. No sale del teléfono.</p>${b}</section>
    <section class="cer"><h3>4. Ponelo en la pantalla</h3><p class="g p">Mantené apretada la pantalla de inicio, agregá un widget de Scriptable chico o mediano, mantenelo apretado, tocá «Editar widget» y en Script elegí Pulso. También sirve en la pantalla bloqueada.</p></section></div>`; },
  widgetSalud: () => `<div class="cu"><h2>Widget de pasos y calorías</h2><p class="g">Pulso no puede leer Salud desde la web. Lo hace un atajo de tu iPhone, que le pasa los datos a Scriptable.</p>
    <section class="cer"><h3>1. Pegá el código</h3><p class="g p">En Scriptable, tocá +, pegalo y poné de nombre <b>Pulso Salud</b>.</p><a class="btn o" href="https://apps.apple.com/app/id1405459188" target="_blank" rel="noopener">Instalar Scriptable</a><button type="button" class="btn" data-a="widCodigo" data-id="salud">Copiar código</button></section>
    <section class="cer"><h3>2. Creá el atajo</h3><p class="g p">En la app Atajos, tocá +, poné de nombre <b>Pulso Salud</b> y agregá estas acciones en orden. Los nombres pueden variar un poco según tu versión de iOS.</p><ol class="atajo g p">
      <li><b>Buscar muestras de salud</b>: tipo Pasos, fecha de inicio es hoy, agrupar por día.</li><li><b>Calcular estadísticas</b>: suma.</li><li><b>Redondear número</b>.</li>
      <li>Repetí las tres con el tipo <b>Energía activa</b>.</li><li><b>Texto</b>: en el primer renglón, el número redondeado de pasos; en el segundo, el de energía.</li><li><b>Ejecutar script</b> de Scriptable: elegí Pulso Salud y en el parámetro poné ese Texto. Dejá apagado «Ejecutar en la app».</li></ol><p class="g p">Tocá ▶ para probarlo y aceptá el permiso de Salud.</p></section>
    <section class="cer"><h3>3. Ponelo en la pantalla</h3><p class="g p">Agregá un widget de Scriptable, mantenelo apretado, tocá «Editar widget» y en Script elegí Pulso Salud. Al tocarlo se actualiza.</p></section>
    <section class="cer"><h3>4. Que se actualice solo</h3><p class="g p">En Atajos, abrí Automatización, creá una de tipo App con una app que uses seguido, elegí «Se abre» y «Ejecutar inmediatamente», y que ejecute Pulso Salud. Con el iPhone bloqueado, Salud no comparte datos.</p></section>
    <p class="g p">Compará los pasos con la app Salud. Si dan de más y usás Apple Watch, agregá en la búsqueda el filtro Fuente y elegí uno solo. Los datos no salen del teléfono.</p></div>`,
  cerebro: () => `<form class="cu" id="f-cerebro"><h2>Usar con tu IA</h2><p class="g">Sirve con ChatGPT, Gemini, Claude o un modelo en tu computadora.</p>
    <section class="cer"><h3>1. Pedí la rutina</h3><p class="g p">Copia tu objetivo, nivel, rango de edad, equipo y últimos entrenos. No incluye tu nombre ni tus datos de Salud.</p><button type="button" class="btn" data-a="cerPedir">Copiar pedido</button></section>
    <section class="cer"><h3>2. Traé la respuesta</h3><label>Respuesta de tu IA<textarea id="c-txt" rows="4" autocomplete="off" spellcheck="false" placeholder="Pegá acá la respuesta completa"></textarea></label><button class="btn o">Ver rutina</button></section></form>`,
  privacidad: () => `<div class="cu lee"><h2>Privacidad</h2>${(window.PulsoNativo ? ['Tu perfil, tus rutinas y tu historial se guardan en tu teléfono. Pulso no tiene cuentas ni servidores, no muestra publicidad y no usa rastreadores.',
      'Si conectás Apple Salud o Health Connect, Pulso lee pasos, calorías activas y pulso solo para mostrártelos, y escribe los entrenamientos que terminás. No guardamos copias de esas lecturas ni las compartimos con nadie.',
      'Podés sacar el permiso desde los ajustes de tu teléfono. Con Borrar mi progreso, en tu perfil, se elimina el historial de Pulso. Lo que ya guardaste en tu app de salud se borra desde esa app.']
    : !window.claude ? ['Tu perfil, tus rutinas y tu historial se guardan solo en este dispositivo. Pulso no tiene cuentas, no muestra publicidad y no usa rastreadores.', 'Con Borrar mi progreso, en tu perfil, se elimina tu historial. También se pierde si borrás la app o los datos del navegador.']
    : ['Tu progreso se guarda en este dispositivo y en tu espacio privado de esta página.', 'La foto de tu equipo se analiza solo si tocás Analizar, y Pulso no la guarda.', 'Con Borrar mi progreso, en tu perfil, se elimina tu historial.'])
    .concat(window.claude ? [] : 'Cuando escaneás un lugar o elegís fotos, la IA las mira en tu teléfono. Las imágenes no se envían ni se guardan.')
    .concat('Si copiás el pedido para tu IA, esos datos quedan en manos de la app que elijas. Pulso no los envía por su cuenta.').map(t => `<p class="texto">${t}</p>`).join('')}<p class="g p">Pulso acompaña tu actividad física y no reemplaza el consejo médico.</p><p class="g p">Voz grabada con ElevenLabs (elevenlabs.io). Reconocimiento con MediaPipe.</p></div>`,
  registrar() {
    const h = new Date(), f = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
    return `<form class="cu" id="f-registrar"><h2>Registrar actividad</h2><p class="g">Sumá lo que hiciste fuera de Pulso.</p><label>Actividad<select id="r-dep">${['Correr', 'Caminar', 'Bicicleta', 'Natación', 'Fútbol', 'Pádel', 'Básquet', 'Gimnasio', 'Danza', 'Otra'].map(x => `<option>${x}</option>`).join('')}</select></label><div class="dos ig"><label>Minutos<input id="r-min" type="number" inputmode="numeric" min="1" max="600" required></label><label>Kilómetros (opcional)<input id="r-km" type="number" inputmode="decimal" min="0" max="500" step="any"></label></div><label>Fecha<input id="r-fecha" type="date" max="${f}" value="${f}" required></label><label>Nota (opcional)<input id="r-nota" maxlength="140" autocomplete="off"></label><button class="btn">Guardar actividad</button></form>`;
  },
  logros() { const l = K().logros(); return `<div class="cu"><div><h2>Logros</h2><p class="g" style="margin-top:8px">${l.filter(x => x.ok).length} de ${l.length} conseguidos</p></div><div class="glog">${l.map(Vistas._logro).join('')}</div></div>`; },
  onboarding(paso = 0) {
    const p = D().perfil, o = (k, l) => `<div class="onbo">${l.map(([id, t, s]) => `<button data-a="onb" data-k="${k}" data-id="${id}" aria-pressed="${k === 'eq' ? (id === 'nada' ? !p.eq?.length : !!p.eq?.includes(id)) : String(p[k] ?? '') === String(id)}"><strong>${t}</strong>${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
    const P = [
      ['¿Qué buscás?', 'Con esto elegimos tus primeras rutinas.', o('obj', [['Cuerpo completo', 'Sentirme bien', 'Un poco de todo'], ['Fuerza', 'Ganar fuerza', 'Músculos y postura'], ['Cardio', 'Más resistencia', 'Corazón y energía'], ['Movilidad', 'Moverme mejor', 'Estirar y aflojar']])],
      ['¿Cómo venís?', 'Arrancamos desde donde estés.', o('nivel', [['Suave', 'Recién empiezo', 'O vuelvo después de mucho'], ['Principiante', 'Me muevo a veces', 'Una vez por semana'], ['Intermedio', 'Entreno seguido', 'Dos o tres veces'], ['Avanzado', 'Es mi rutina', 'Cuatro veces o más']]) + `<p class="ley">Tu edad</p>` + `<div class="cort">${o('edad', [['6 a 12', '6 a 12'], ['13 a 17', '13 a 17'], ['18 a 64', '18 a 64'], ['65+', '65+']])}</div>`],
      ['¿Qué tenés a mano?', 'Marcá todo lo que puedas usar.', o('eq', EQ.map(e => [e.id, e.t]))+ '<p class="g p">Si no marcás nada, armamos todo sin equipo.</p>'],
      ['¿Cuántos días por semana?', 'Mejor pocos y seguidos que muchos y sueltos.', `<div class="cort">${o('metaSem', [2, 3, 4, 5].map(n => [n, n]))}</div>`],
    ], [t, s, h] = P[paso] || P[0];
    return `<div class="cu onb"><div class="tramos">${P.map((_, i) => `<i style="--v:${i <= paso ? 1 : 0}"></i>`).join('')}</div><h2>${t}</h2><p class="g">${s}</p>${h}</div><div class="abajo"><button class="btn o" data-a="onbSaltar">Saltar</button><button class="btn" data-a="onbSig">${paso >= P.length - 1 ? 'Listo' : 'Seguir'}</button></div>`;
  },

  // ---------- entrenamiento ----------
  jugador: J => `<div class="jg"><div class="escena"></div><div class="jt"><button class="red" data-a="salir" aria-label="Terminar">${I.x}</button><p><span id="j-n"></span><small id="j-b" class="g"></small></p><button class="red" data-a="cola" aria-label="Ver ejercicios">${ic('lista', 'barras')}</button></div><div class="tramos">${J.r.ej.map(() => '<i></i>').join('')}</div>
    <div class="vis"><button class="red" data-a="cam" aria-label="Cambiar de ángulo">${ic('camara3d', 'cubo')}</button><button class="red" data-a="mus" aria-pressed="${!!J.mus}" aria-label="Resaltar músculos">${ic('mancha', 'cubo')}</button><button class="red" data-a="guia" aria-label="Repetir la explicación">${ic('repetir', 'cambio')}</button><button class="red" data-a="voz" aria-label="${D().voz ? 'Silenciar al coach' : 'Activar la voz del coach'}">${D().voz ? I.voz : I.mudo}</button></div>
    <div class="jb"><div class="jn"><div><p class="fase" id="j-f"></p><h2 id="j-t"></h2></div><p class="tiempo" id="j-s" role="timer"></p></div><p class="cue" id="j-c"></p><div class="mandos"><button class="red" data-a="ant" aria-label="Ejercicio anterior">${I.ant}</button><button class="go" data-a="pausa" aria-label="Pausar">${I.pausa}</button><button class="red" data-a="sig" aria-label="Saltear">${I.sig}</button></div></div></div>`,
  colaJug: J => `<div class="cola" role="dialog" aria-label="Ejercicios de la rutina"><div class="cab"><h2>${esc(J.r.t)}</h2><button class="red" data-a="cola" aria-label="Cerrar la lista">${I.x}</button></div><ol class="pila">${J.r.ej.map((id, i) => `<li><button class="fila${i === J.i ? ' ya' : ''}" data-a="irA" data-id="${i}"${i === J.i ? ' aria-current="step"' : ''}><span class="nro">${J.ok?.[i] ? I.ok : i + 1}</span><div><h3>${EJID[id].t}</h3><p class="g p">${J.ok?.[i] ? 'Hecho' : i === J.i ? 'Ahora' : J.salt?.[i] ? 'Salteado' : `${J.r.w || 40} s`}</p></div></button></li>`).join('')}</ol></div>`,
  salirConf: J => `<div class="conf"><div role="alertdialog" aria-label="Terminar rutina"><h2>¿Terminar ahora?</h2><p class="g">${J.hechos ? `Vas a sumar ${J.hechos * 10} XP por lo que completaste.` : 'Todavía no completaste ningún ejercicio.'}</p><button class="btn" data-a="seguir">Seguir entrenando</button><button class="btn o" data-a="fin">Terminar</button></div></div>`,
  fin: (J, r) => `<div class="fin"><p class="eti">${esc(J.r.t)}</p><h2>${r.sube ? `Subiste al nivel ${r.nivel}` : 'Entreno hecho'}</h2><p class="gr">+${r.xp} XP</p><dl class="datos"><div><dt>Ejercicios</dt><dd>${r.hechos}/${J.r.ej.length}</dd></div><div><dt>Tiempo</dt><dd>${Math.floor(r.seg / 60)}:${String(Math.round(r.seg % 60)).padStart(2, '0')}</dd></div><div><dt>${r.racha === 1 ? 'Día' : 'Días'} de racha</dt><dd>${r.racha}</dd></div></dl>
    ${r.logros?.length ? `<div class="glog">${r.logros.map(Vistas._logro).join('')}</div>` : ''}<fieldset class="esf"><legend>¿Cuánto te costó?</legend><div>${Array.from({ length: 10 }, (_, i) => `<button data-a="esfuerzo" data-id="${i + 1}" aria-pressed="false" aria-label="Esfuerzo ${i + 1} de 10">${i + 1}</button>`).join('')}</div><p class="g p"><span>Muy fácil</span><span>Al máximo</span></p></fieldset>
    ${WidgetRacha.enUso() ? `<a class="btn o" data-a="widUsar" href="${esc(WidgetRacha.enlace())}">Actualizar widget</a>` : ''}<button class="btn" data-a="cerrarFin">Listo</button><button class="btn o" data-a="compartir">${ic('compartir', 'flecha')}${window.PulsoNativo ? 'Compartir' : 'Copiar resumen'}</button></div>`,
};
}
