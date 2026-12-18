// 💬 v375 · «Una domanda al giorno»: 20 secondi, anche quando non uscite. Ognuno risponde senza vedere l'altro;
// le risposte si vedono solo quando avete risposto tutti e due. Viaggiano cifrate come la chat (stesso canale dei piani, azione «qd»).
// Niente punti, serie o classifiche: è una cosa di coppia, non un gioco a premi.
var QD_LIST = [
  // leggere
  'Qual è il piatto che mangeresti ogni giorno senza stancarti?',
  'Se stasera potessimo cenare in qualsiasi città del mondo, quale sceglieresti?',
  'Qual è la canzone che ti mette di buon umore in un secondo?',
  'Il posto di Londra dove torneresti domani?',
  'Colazione dolce o salata, e quale sarebbe quella perfetta?',
  'Qual è la cosa più bella che hai visto questa settimana?',
  'Un film che rivedresti stasera senza pensarci?',
  'Mare, montagna o città: dove andiamo il prossimo weekend lungo?',
  'Qual è il regalo più bello che hai ricevuto da bambino?',
  'Una cosa che vorresti imparare a fare insieme?',
  // profonde
  'Qual è un momento in cui ti sei sentito davvero orgoglioso di noi?',
  'Cosa ti fa sentire più a casa?',
  'Qual è il ricordo più bello del nostro primo anno?',
  'Cosa vorresti che facessimo più spesso?',
  'Qual è un sogno che non hai ancora raccontato a nessuno?',
  'In cosa sei cambiato da quando stiamo insieme?',
  'Qual è la cosa piccola che faccio e che ti fa sentire amato?',
  'Dove ti immagini tra cinque anni, in una giornata qualsiasi?',
  'Qual è stata la giornata più difficile di quest’anno, e cosa ti ha aiutato?',
  'Una tradizione che vorresti iniziare noi due?',
  // divertenti
  'Se fossimo un piatto, quale saremmo?',
  'Che superpotere sceglieresti, ma solo per le cose di casa?',
  'Qual è la mia frase tipica che riconosceresti ovunque?',
  'Se dovessimo aprire un locale insieme, cosa sarebbe?',
  'Il cartone animato che descrive meglio la nostra coppia?',
  'Qual è la cosa più strana che hai mangiato?',
  'Se avessi un giorno da invisibile a Londra, cosa faresti?',
  'Chi dei due sopravvivrebbe più a lungo su un’isola deserta, e perché?',
  'Quale animale saresti alle 7 del mattino?',
  'Il titolo del film sulla nostra vita?'
];
function qdDay() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
// la stessa domanda per tutti e due (dipende solo dal giorno), e non si ripete per un mese
function qdIdx(day) { var p = String(day || qdDay()).split('-'), n = Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); return ((n * 7) % QD_LIST.length + QD_LIST.length) % QD_LIST.length; }
function qdGet(day) { var o = get('qday', {}); return o[day || qdDay()] || { a: {} }; }
function qdPut(day, rec) { var o = get('qday', {}), keep = {}; o[day] = rec; Object.keys(o).sort().slice(-40).forEach(function (k) { keep[k] = o[k]; }); put('qday', keep); }
// arriva una risposta (mia o di un'altra persona del cerchio)
function qdIn(d, who) {
  var n = who || clean(d.n, 30), day = /^\d{4}-\d{2}-\d{2}$/.test(String(d.day)) ? d.day : '', tx = cleanT(String(d.tx || ''), 300);
  if (!n || !day || !tx) return null;
  var r = qdGet(day); r.a = r.a || {}; if (r.a[n] === tx) return null; r.a[n] = tx; qdPut(day, r);
  if (n !== me.name) { try { ogSoon(); } catch (e) {} }
  return { t: 'idea', a: 'qd', day: day, tx: tx, n: n };
}
function qdDone(day) { var r = qdGet(day), o = ogOthers(); return !!r.a[me.name] && o.length > 0 && o.every(function (x) { return !!r.a[x]; }); }
var QD_DRAFT = {};
function qdCard() {
  if (!ogDuo()) return null; var day = qdDay(), r = qdGet(day), q = LXT(QD_LIST[qdIdx(day)]), o = ogOthers(), who = o.length === 1 ? o[0] : LXT('gli altri');
  if (get('qdhide', '') === day) return null;
  var C = el('div', 'qdc'), mine = r.a[me.name], theirs = o.filter(function (x) { return r.a[x]; });
  C.appendChild(el('b', 'qdh', '💬 ' + LXT('La domanda di oggi'))); C.appendChild(el('p', 'qdq', q));
  if (!mine) {
    if (theirs.length) C.appendChild(el('small', 'qdhint hot', '👀 ' + (o.length === 1 ? who + ' ' + LXT('ha già risposto: tocca a te') : LXT('Qualcuno ha già risposto: tocca a te'))));
    var ta = el('textarea', 'qdin'); ta.maxLength = 300; ta.rows = 2; ta.value = QD_DRAFT[day] || ''; ta.addEventListener('input', function () { QD_DRAFT[day] = ta.value; }); /* v377: se la schermata si ridisegna mentre scrivi, il testo resta */ ta.placeholder = LXT('La tua risposta…'); ta.setAttribute('aria-label', LXT('La tua risposta'));
    var go = el('button', 'btn go qdgo', LXT('Rispondi')); go.type = 'button';
    go.onclick = function () { var v = String(ta.value || '').trim(); if (v.length < 1) { ta.focus(); return; } delete QD_DRAFT[day]; ideaAct({ t: 'idea', a: 'qd', day: day, tx: v }); track('domanda-risposta'); oggiRender(); };
    C.appendChild(ta); C.appendChild(go); if (QD_DRAFT.f === day) setTimeout(function () { try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} }, 0);
    ta.addEventListener('focus', function () { QD_DRAFT.f = day; }); ta.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== ta && ta.isConnected) QD_DRAFT.f = ''; }, 0); });
    C.appendChild(el('small', 'qdhint', '🤫 ' + LXT('La risposta di') + ' ' + who + ' ' + LXT('si vede solo quando avete risposto tutti e due.')));
  } else if (!qdDone(day)) {
    C.appendChild(el('p', 'qdmine', '✓ ' + LXT('Hai risposto. Aspettiamo') + ' ' + who + ' 🤫'));
  } else {
    var L = el('div', 'qdans'); [me.name].concat(o).forEach(function (nm) { if (!r.a[nm]) return; var A = el('div', 'qda'); A.appendChild(el('b', null, nm === me.name ? LXT('Tu') : nm)); A.appendChild(el('p', null, r.a[nm])); L.appendChild(A); }); C.appendChild(L);
    var sv = el('button', 'btn-o qdsv', r.sv ? '❤️ ' + LXT('Salvata') : '🤍 ' + LXT('Ci è piaciuta? Salvala')); sv.type = 'button'; sv.disabled = !!r.sv;
    sv.onclick = function () { r.sv = Date.now(); qdPut(day, r); track('domanda-salvata'); sv.textContent = '❤️ ' + LXT('Salvata'); sv.disabled = true; };
    C.appendChild(sv);
  }
  var x = el('button', 'privx qdx', '×'); x.type = 'button'; x.setAttribute('aria-label', LXT('Nascondi per oggi')); x.onclick = function () { put('qdhide', day); C.remove(); track('domanda-nascondi'); }; C.appendChild(x);
  if (!get('qdseen', '') || get('qdseen', '') !== day) { put('qdseen', day); track('domanda-vista'); }
  return C;
}
