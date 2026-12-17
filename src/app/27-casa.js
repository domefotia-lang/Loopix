// 🏠 v374 · «Serata a casa» completa: non una lista, una serata intera in un colpo d'occhio, per il martedì sera.
// 1 · una ricetta per due (video vero, dal server con il filtro «solo i migliori») · 2 · un gioco di coppia (una domanda o una sfida, scritti da Reelta)
// 3 · l'atmosfera (una ricerca di musica su Spotify, niente playlist inventate) + «telefoni giù». «Stasera questa» la propone all'altra persona.
var CASA_Q = { it: 'cena veloce per due ricetta', en: 'easy dinner for two recipe', es: 'cena rápida para dos receta' };
var CASA_GIOCHI = [
  'Raccontatevi il primo ricordo che avete l’uno dell’altra: chi ricorda più dettagli?',
  'Tre cose: ognuno scrive tre posti dove vorrebbe andare quest’anno. Quanti in comune?',
  'Due verità e una bugia sulla vostra infanzia. Chi indovina di più vince il dolce.',
  'La canzone che vi fa pensare all’altro: fatela partire e spiegate perché.',
  'Cosa vi ha fatto ridere di più questo mese? A turno, finché uno non ride.',
  'Il viaggio perfetto, senza limiti di soldi: in 2 minuti, poi confrontate.',
  'Una cosa piccola che l’altro fa e che vi rende felici. Ognuno ne dice due.',
  'Quiz lampo: il piatto preferito, la paura più strana, il film del cuore dell’altro.',
  'Disegnate l’altro in 60 secondi, senza guardare il foglio. Vietato offendersi.',
  'Cosa volete fare insieme prima della fine dell’anno? Sceglietene una e mettetela nei piani.',
  'Il momento più bello dell’ultimo anno insieme: ognuno il suo, senza dirselo prima.',
  'Gioco del «preferiresti»: a turno, tre domande ciascuno.',
  'Una cosa che non sapete ancora dell’altro: fatevi una domanda a testa, risposta sincera.',
  'Mimate un film a testa: chi indovina in meno tempo sceglie il prossimo film da vedere.'
];
var CASA_MUSICA = [['🎷', 'Jazz per cena', 'dinner jazz'], ['🕯️', 'Acustico e tranquillo', 'acoustic chill evening'], ['🇮🇹', 'Cena all’italiana', 'italian dinner music'], ['💃', 'Si balla in cucina', 'kitchen dance party']];
var CASA = { seen: {}, g: -1, mu: -1, rec: null, list: [] };
function casaRecipes(cb) {
  var lon = isLon(cityGet() || 'Londra'), L = window.LX_LANG || 'it', q = lon ? CASA_Q.en : (CASA_Q[L] || CASA_Q.it);
  if (CASA.list.length) { cb(CASA.list); return; }
  mbCall({ a: 'insp', q: q, lang: lon ? 'en' : L, reg: lon ? 'GB' : (cityRegion(cityGet() || '') || 'GB') }).then(function (x) { CASA.list = (x && x.items || []).filter(function (v) { return v && v.id; }); cb(CASA.list); }, function () { cb([]); });
}
function casaNext() {
  var L = CASA.list.filter(function (v) { return !CASA.seen[v.id]; }); if (!L.length) { CASA.seen = {}; L = CASA.list; }
  CASA.rec = L.length ? L[Math.floor(Math.random() * L.length)] : null; if (CASA.rec) CASA.seen[CASA.rec.id] = 1;
  var g; do { g = Math.floor(Math.random() * CASA_GIOCHI.length); } while (g === CASA.g && CASA_GIOCHI.length > 1); CASA.g = g;
  var m; do { m = Math.floor(Math.random() * CASA_MUSICA.length); } while (m === CASA.mu && CASA_MUSICA.length > 1); CASA.mu = m;
}
function casaOpen() {
  track('casa-apri'); var M = $('casaM'); if (M) M.remove(); M = el('div', 'mod open casam'); M.id = 'casaM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card casac'); M.appendChild(C); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  var hd = el('div', 'dch'); if (titoOn()) hd.appendChild(titoSvg('tmini')); hd.appendChild(el('h2', null, '🏠 ' + LXT('La vostra serata a casa'))); C.appendChild(hd);
  var B = el('div'); C.appendChild(B); B.appendChild(el('p', 'hint', '✨ ' + LXT('Preparo la serata…')));
  var draw = function () {
    B.textContent = ''; casaNext(); var r = CASA.rec, mu = CASA_MUSICA[CASA.mu];
    var s1 = el('div', 'dcs'); s1.appendChild(el('span', 'dcn', '1')); var t1 = el('div'); t1.appendChild(el('b', null, '🍳 ' + LXT('Ricetta per due')));
    t1.appendChild(el('small', null, r ? r.t : LXT('Nessuna ricetta adesso: provate più tardi.'))); s1.appendChild(t1);
    if (r) { var vb = el('button', 'dcv', '▶'); vb.type = 'button'; vb.setAttribute('aria-label', LXT('Guarda la ricetta')); vb.onclick = function () { ogView([ogLV({ id: r.id, t: r.t, ch: r.ch }, '')], 0); track('casa-ricetta-video'); }; s1.appendChild(vb); }
    var s2 = el('div', 'dcs'); s2.appendChild(el('span', 'dcn', '2')); var t2 = el('div'); t2.appendChild(el('b', null, '🎲 ' + LXT('Il gioco di stasera'))); t2.appendChild(el('small', 'casag', LXT(CASA_GIOCHI[CASA.g]))); s2.appendChild(t2);
    var s3 = el('div', 'dcs'); s3.appendChild(el('span', 'dcn', '3')); var t3 = el('div'); t3.appendChild(el('b', null, mu[0] + ' ' + LXT(mu[1]))); t3.appendChild(el('small', null, '📵 ' + LXT('E poi telefoni giù per un’ora.'))); s3.appendChild(t3);
    var sp = el('a', 'dcv casasp', '♫'); sp.href = 'https://open.spotify.com/search/' + encodeURIComponent(mu[2]); sp.target = '_blank'; sp.rel = 'noopener noreferrer'; sp.setAttribute('aria-label', LXT('Apri la musica su Spotify')); sp.onclick = function () { track('casa-musica'); }; s3.appendChild(sp);
    B.appendChild(s1); B.appendChild(s2); B.appendChild(s3);
    var A = el('div', 'dca'), go = el('button', 'btn go', '👍 ' + LXT(ogDuo() ? 'Stasera questa' : 'Lo voglio')), re = el('button', 'btn-o', '🔀 ' + LXT('Un’altra serata'));
    go.type = re.type = 'button'; re.onclick = function () { track('casa-altra'); draw(); };
    go.onclick = function () { if (typeof ogFull === 'function' && ogFull()) { ogFullMsg(); return; } casaGo(r); M.remove(); };
    A.appendChild(go); A.appendChild(re); B.appendChild(A);
  };
  var only = el('button', 'lnk dcx', '🍳 ' + LXT('Solo la ricetta')); only.type = 'button'; only.onclick = function () { M.remove(); track('casa-solo-ricetta'); ogStrada('ricette'); }; C.appendChild(only); // v374: la strada «Ricette» ora vive qui
  var ft = el('button', 'lnk dcx', LXT('Chiudi')); ft.type = 'button'; ft.onclick = function () { M.remove(); }; C.appendChild(ft);
  document.body.appendChild(M);
  casaRecipes(function () { if (M.isConnected) draw(); });
}
function casaGo(r) {
  var t = LXT('Serata a casa') + (r ? ': ' + clean(r.t, 60) : ''), v = {}; v[me.name] = 1;
  ideaAct({ t: 'idea', a: 'add', i: { id: 'ca' + (r ? String(r.id).replace(/[^\w]/g, '') : String(Date.now())).slice(0, 20), k: 'ricetta', p: t, o: r ? 'https://www.youtube.com/shorts/' + r.id : '', ts: Date.now(), v: v, q: '' } });
  track('casa-stasera'); try { ogSaid(ogDuo(), t); } catch (e) {}
}
