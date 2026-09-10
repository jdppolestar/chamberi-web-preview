
const $ = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fecha = (iso) => { const [y,m,d] = iso.split('-'); return `${+d} ${MES[+m-1]}`; };
const fechaLarga = (iso) => { const [y,m,d] = iso.split('-'); return `${+d} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][+m-1]}`; };
const pts = (p) => { const e = Math.floor(p), h = (p-e) >= .5; return (e || !h ? String(e) : '') + (h ? '½' : ''); };
// "FM Jorge Castellanos Vazquez" -> "J. Castellanos" (solo movil, donde no cabe entero)
const arbCorto = (a) => { const p = String(a).replace(/^(FM|IM|GM|WFM|WIM|WGM|CM|AFM|AIM)\s+/, '').split(/\s+/);
  return p.length > 1 ? p[0][0] + '. ' + p[1] : p[0]; };
const corto = (nm) => { const i = nm.indexOf(','); if (i < 0) return nm; const ap = nm.slice(0,i).trim(), no = nm.slice(i+1).trim(); return ap + (no ? ', ' + no[0] + '.' : ''); };

const J = {}; DATOS.jugadores.forEach(j => J[j.n] = j);
const NR = DATOS.n_rondas;

// resultados y emparejamientos por jugador/ronda
const RES = {}, PAR = {};
DATOS.jugadores.forEach(j => RES[j.n] = Array(NR).fill(null));
DATOS.rondas.forEach((r, i) => {
  r.partidas.forEach(p => {
    PAR[p.b + ':' + i] = { riv: p.n, color: 'b', mesa: p.mesa };
    PAR[p.n + ':' + i] = { riv: p.b, color: 'n', mesa: p.mesa };
    if (!r.jugada) return;
    if (p.r.startsWith('1-0'))      { RES[p.b][i] = '1'; RES[p.n][i] = '0'; }
    else if (p.r.startsWith('0-1')) { RES[p.b][i] = '0'; RES[p.n][i] = '1'; }
    else if (p.r.includes('1/2'))   { RES[p.b][i] = '½'; RES[p.n][i] = '½'; }
  });
  r.byes.forEach(b => { if (RES[b.j]) RES[b.j][i] = 'B'; });
});

// estado de cada ronda: jugada | curso (emparejada, sin jugar) | futura
const estadoRonda = (r) => r.jugada ? 'jugada' : ((r.partidas.length || r.byes.length) ? 'curso' : 'futura');
const ETIQ = { jugada: 'Jugada', curso: 'Emparejada', futura: 'Sin emparejar' };

// avisos y cronicas de Jorge (en produccion, la meta _torneo_notas)
const NOTAS = {
  1: { cronica: { titular: 'Arrancamos con nueve byes',
        texto: 'Primera ronda del social con el grupo a medio llenar: ocho mesas y nueve descansos. Cuatro victorias limpias con blancas y el liderato repartido entre siete. A partir de la segunda ya empareja de verdad.' } },
  2: { aviso: { titular: 'Vuelve el grupo grande',
        texto: 'Tras el descanso, once mesas y solo tres byes: la ronda que empareja de verdad a los cuatro líderes. Ojo a la mesa 1, que decide el liderato.' } },
};

let ronda = DATOS.rondas.findIndex(r => estadoRonda(r) === 'curso');
if (ronda < 0) ronda = DATOS.rondas.map(estadoRonda).lastIndexOf('jugada');
if (ronda < 0) ronda = 0;
let yo = localStorage.getItem('tv-yo') ? +localStorage.getItem('tv-yo') : null;
let tab = null;

// pestaña por defecto: emparejada sin jugar -> Ronda; recien jugada -> Clasificacion
const MQ = matchMedia('(min-width:1000px)');
let ancho = MQ.matches;
MQ.addEventListener('change', e => { ancho = e.matches; tab = null; render(); });
// En escritorio la pestana Ronda no existe: los emparejamientos viven siempre en el rail.
const tabPorDefecto = () => (!ancho && estadoRonda(DATOS.rondas[ronda]) === 'curso') ? 'ronda' : 'clas';

function bloqueYo() {
  if (yo === null) {
    const opts = DATOS.jugadores.slice().sort((a,b) => a.nombre.localeCompare(b.nombre))
      .map(j => `<option value="${j.n}">${esc(j.nombre)}</option>`).join('');
    return `<div class="tv-yo tv-yo--vacio"><div class=txt>
      <div class=l2 style="margin:0 0 .5rem">¿Juegas el torneo? Elige tu nombre y verás arriba tu mesa, tu color y tu rival en cada ronda.</div>
      <select id=tv-elige><option value="">Elige tu nombre…</option>${opts}</select></div></div>`;
  }
  const j = J[yo], r = DATOS.rondas[ronda], est = estadoRonda(r);
  const p = PAR[yo + ':' + ronda];
  let mesa = '—', l1 = '', l2 = '';
  const puesto = `${j.puesto}º con ${pts(j.pts)} pt${j.pts === 1 ? '' : 's'}`;
  if (est === 'futura') {
    l1 = `La ronda ${r.n} todavía no está emparejada`;
    l2 = `${esc(j.nombre)} · vas ${puesto}`;
  } else if (!p) {
    mesa = 'B';
    l1 = `Esta ronda <span class="col col--n">descansas</span>`;
    l2 = `${esc(j.nombre)} · vas ${puesto} · el bye suma ½ punto`;
  } else {
    mesa = p.mesa || '·';
    const col = p.color === 'b' ? `<span class=col>blancas</span>` : `<span class="col col--n">negras</span>`;
    const rr = RES[yo][ronda];
    if (est === 'jugada' && rr) {
      const txt = rr === '1' ? 'Ganaste' : rr === '0' ? 'Perdiste' : 'Tablas';
      l1 = `${txt} con ${col} contra <b>${esc(corto(J[p.riv].nombre))}</b>`;
    } else {
      l1 = `Juegas con ${col} contra <b>${esc(corto(J[p.riv].nombre))}</b>`;
    }
    l2 = `${esc(j.nombre)} · vas ${puesto} · jueves ${fechaLarga(r.fecha)}, 19:00`;
  }
  return `<div class=tv-yo><div class=mesa><s>MESA</s><b>${mesa}</b></div><div class=txt>
    <div class=l1>${l1}</div>
    <div class=l2>${l2} · <button id=tv-cambia>cambiar</button></div></div></div>`;
}

function bloqueAviso() {
  const r = DATOS.rondas[ronda], est = estadoRonda(r), n = NOTAS[r.n] || {};
  const cual = est === 'jugada' ? n.cronica : n.aviso;
  if (!cual) {
    const q = est === 'jugada' ? 'Jorge todavía no ha escrito la crónica de esta ronda.'
            : est === 'curso' ? 'Jorge todavía no ha escrito el aviso de esta ronda.'
            : 'Cuando el árbitro publique el emparejamiento, aquí irá el aviso de Jorge.';
    return `<div class="tv-aviso tv-aviso--pendiente"><p>${q}</p></div>`;
  }
  const esCronica = est === 'jugada';
  return `<div class="tv-aviso${esCronica ? ' tv-aviso--cronica' : ''}">
    <p class=eyebrow>${esCronica ? 'Crónica de la ronda' : 'Antes de la ronda'}</p>
    <div class=cuerpo><b class=tit>${esc(cual.titular)}.</b> ${esc(cual.texto)}</div>
    <div class=firma>Jorge Castellanos · ${fechaLarga(r.fecha)} · <button id=tv-mas>seguir leyendo</button></div></div>`;
}

function panelRonda(compacto) {
  const r = DATOS.rondas[ronda], est = estadoRonda(r);
  if (est === 'futura') return `<div class=tv-vacio>La ronda ${r.n} se juega el ${fechaLarga(r.fecha)}.<br>El emparejamiento se publica unos días antes.</div>`;
  const ps = r.partidas.slice().sort((a,b) => (a.mesa||99) - (b.mesa||99));
  const byes = r.byes.map(b => esc(corto(J[b.j].nombre))).join(', ');

  if (compacto) {
    // Dos líneas por tablero: cabe el nombre entero y se lee el color de un golpe.
    const mesas = ps.map(p => {
      const mio = yo !== null && (p.b === yo || p.n === yo);
      let rb = '', rn = '';
      if (est === 'jugada') {
        const x = p.r || '';
        if (x.startsWith('1-0'))      { rb = '1'; rn = '0'; }
        else if (x.startsWith('0-1')) { rb = '0'; rn = '1'; }
        else if (x.includes('1/2'))   { rb = '½'; rn = '½'; }
      }
      return `<div class="tv-mesa${mio ? ' tv-mesa--mio' : ''}">
        <div class=tv-mesa__n>${p.mesa || '·'}</div>
        <div class=tv-mesa__j>
          <div class=tv-mesa__l><span class=pieza></span><span class=quien>${esc(J[p.b].nombre)}</span><span class=r>${rb}</span></div>
          <div class=tv-mesa__l><span class="pieza n"></span><span class=quien>${esc(J[p.n].nombre)}</span><span class=r>${rn}</span></div>
        </div></div>`;
    }).join('');
    return `<div class=tv-mesas>${mesas}</div>
      ${byes ? `<p class=tv-nota><b>Sin partida:</b> ${byes}.</p>` : ''}`;
  }

  const filas = ps.map(p => {
    const mio = yo !== null && (p.b === yo || p.n === yo);
    const res = est === 'jugada' ? (p.r || '').replace('1/2-1/2','½-½') : '';
    return `<tr class="${mio ? 'mio' : ''}"><td class=pos>${p.mesa || '·'}</td>
      <td class=nm>${esc(corto(J[p.b].nombre))}</td>
      <td class="res${res ? '' : ' res--vs'}">${res || '–'}</td>
      <td class="nm nm--d">${esc(corto(J[p.n].nombre))}</td></tr>`;
  }).join('');
  return `<table class=tv-t><thead><tr><th class=pos>M</th><th class=nm>Blancas</th>
    <th class=res>${est === 'jugada' ? 'Result.' : ''}</th><th class="nm nm--d">Negras</th></tr></thead>
    <tbody>${filas}</tbody></table>
    ${byes ? `<p class=tv-nota><b>Sin partida esta ronda:</b> ${byes}.</p>` : ''}`;
}

function panelClas() {
  const filas = DATOS.jugadores.map(j => {
    const cel = [];
    for (let i = 0; i < NR; i++) {
      const est = estadoRonda(DATOS.rondas[i]);
      let v = RES[j.n][i], c = 'rd';
      if (i === ronda) c += ' rd--now';
      if (v === 'B') c += ' rd--bye';
      if (v === null) {
        const pp = PAR[j.n + ':' + i];
        if (est === 'curso' && pp) v = `<span class="rd--col${pp.color === 'n' ? ' n' : ''}" title="Juegas con ${pp.color === 'n' ? 'negras' : 'blancas'}"></span>`;
        else if (est === 'curso') { v = 'B'; c += ' rd--bye'; }
        else { v = '·'; c += ' rd--vac'; }
      }
      cel.push(`<td class="${c}">${v}</td>`);
    }
    return `<tr class="${j.puesto <= 3 ? 'podio ' : ''}${j.n === yo ? 'mio' : ''}">
      <td class=pos>${j.puesto}</td><td class=nm>${esc(ancho ? j.nombre : corto(j.nombre))}</td>
      <td class=elo>${j.elo || '—'}</td>
      ${cel.join('')}<td class=pj>${j.pj}</td><td class=pt>${pts(j.pts)}</td></tr>`;
  }).join('');
  let cab = '';
  for (let i = 0; i < NR; i++) cab += `<th class="rd${i === ronda ? ' rd--now' : ''}">R${i+1}</th>`;
  return `<table class=tv-t><thead><tr><th class=pos>#</th><th class=nm>Jugador</th><th class=elo>Elo</th>${cab}
    <th class=pj title="Partidas jugadas">PJ</th><th class=pt>Pts</th></tr></thead><tbody>${filas}</tbody></table>
    <p class=tv-nota>El torneo entero en una tabla: una columna por ronda, la seleccionada sombreada.
    <b>B</b> = descanso (bye). <b>PJ</b> son partidas jugadas de verdad: en un torneo de tres meses hay ausencias
    y sin esa columna la tabla engaña. El orden es provisional por puntos: los desempates los publica el árbitro.</p>`;
}

function panelPartidas() {
  return `<div class=tv-vacio>Aquí van las partidas que Jorge comenta en clase, con el visor del club.<br>
    Todavía no hay ninguna publicada de este torneo.</div>`;
}

function render() {
  if (tab === null || (ancho && tab === 'ronda')) tab = tabPorDefecto();
  const r = DATOS.rondas[ronda], est = estadoRonda(r);
  const TABS = ancho ? [['clas','Clasificación'],['pgn','Partidas']]
                     : [['ronda','Ronda ' + r.n],['clas','Clasificación'],['pgn','Partidas']];
  const panel = tab === 'pgn' ? panelPartidas() : tab === 'ronda' ? panelRonda() : panelClas();

  const cabecera = `
  <div class=tv-cab>
    <h1>${esc(DATOS.titulo)}</h1>
    <div class=tv-ficha>
      <span><b>Grupo ${esc(DATOS.grupo)}</b></span>
      <span>${esc(DATOS.sistema)} a <b>${NR} rondas</b></span>
      <span><b>${DATOS.jugadores.length}</b> jugadores</span>
      <span>${esc(DATOS.ritmo)}</span>
      <span>Árb.: ${esc(ancho ? DATOS.arbitro : arbCorto(DATOS.arbitro))}</span>
      <span><a href="https://chess-results.com/tnr${esc(DATOS.tnr)}.aspx?lan=2&art=4" target=_blank rel=noopener>chess-results</a></span>
    </div>
    <div class=tv-nav>
      <button class=tv-ar id=tv-prev ${ronda === 0 ? 'disabled' : ''} aria-label="Ronda anterior">‹</button>
      <button class=tv-cur id=tv-cur aria-label="Elegir ronda">
        <b>Ronda ${r.n}</b><span class=tv-fecha>${fecha(r.fecha)}</span>
        <span class="tv-est tv-est--${est}"><span class=dot></span>${ETIQ[est]}</span></button>
      <button class=tv-ar id=tv-next ${ronda === NR-1 ? 'disabled' : ''} aria-label="Ronda siguiente">›</button>
    </div>
  </div>`;

  const ficha = '';

  const tabs = `<div class=tv-tabs role=tablist>${TABS.map(([k,t]) =>
    `<button role=tab data-tab="${k}" aria-selected="${k === tab}">${t}</button>`).join('')}</div>`;

  document.getElementById('tv').innerHTML = ancho ? `
    ${cabecera}
    <div class=tv-cols>
      <aside class=tv-rail>
        ${bloqueYo()}
        ${bloqueAviso()}
        <h2>Ronda ${r.n} · ${est === 'jugada' ? 'resultados' : 'emparejamiento'}</h2>
        ${panelRonda(true)}
      </aside>
      <main class=tv-main>${tabs}<div class=tv-panel>${panel}</div></main>
    </div>
    ${ficha}` : `
    ${cabecera}
    <div class=tv-cols><div>
      ${bloqueYo()}
      ${bloqueAviso()}
      ${tabs}
      <div class=tv-panel>${panel}</div>
    </div></div>
    ${ficha}`;

  document.getElementById('tv-prev').onclick = () => { if (ronda > 0) { ronda--; tab = null; render(); } };
  document.getElementById('tv-next').onclick = () => { if (ronda < NR-1) { ronda++; tab = null; render(); } };
  document.querySelectorAll('.tv-tabs button').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
  const sel = document.getElementById('tv-elige');
  if (sel) sel.onchange = () => { if (sel.value) { yo = +sel.value; localStorage.setItem('tv-yo', yo); render(); } };
  const mas = document.getElementById('tv-mas');
  if (mas) mas.onclick = () => { const c = document.querySelector('.tv-aviso .cuerpo');
    c.style.webkitLineClamp = c.style.webkitLineClamp === 'unset' ? '3' : 'unset';
    mas.textContent = c.style.webkitLineClamp === 'unset' ? 'plegar' : 'seguir leyendo'; };
  const cam = document.getElementById('tv-cambia');
  if (cam) cam.onclick = () => { yo = null; localStorage.removeItem('tv-yo'); render(); };
}
render();
