// 💬 v375 · «Una domanda al giorno»: 20 secondi, anche quando non uscite. Ognuno risponde senza vedere l'altro;
// le risposte si vedono solo quando avete risposto tutti e due. Viaggiano cifrate come la chat (stesso canale dei piani, azione «qd»).
// Niente punti, serie o classifiche: è una cosa di coppia, non un gioco a premi.
// v399 · si risponde con un tocco (nessuno ha voglia di scrivere). Ogni riga: domanda, ricerca (0 = niente, 1 = testo pronto, «cibo»/«fare» = «Dove mangiare: …»), 1 = le risposte uguali non sono un accordo, scelte.
// Le domande restano nello stesso ordine e sullo stesso tema di prima: chi ha ancora l'app vecchia risponde alla stessa cosa. Viaggia il testo italiano, ognuno lo legge nella sua lingua.
var QD_ALL = [
  ["Qual è il piatto che mangeresti ogni giorno senza stancarti?", "cibo", 0, [["🍕", "Pizza"], ["🍝", "Pasta"], ["🍣", "Sushi"], ["🍔", "Burger"], ["🌮", "Tacos"], ["🍛", "Curry"]]],
  ["Se stasera potessimo cenare in qualsiasi città del mondo, quale sceglieresti?", 1, 0, [["🇮🇹", "Roma", "Ristorante italiano"], ["🇯🇵", "Tokyo", "Ristorante giapponese"], ["🇫🇷", "Parigi", "Ristorante francese"], ["🇲🇽", "Città del Messico", "Ristorante messicano"], ["🇹🇭", "Bangkok", "Ristorante thailandese"]]],
  ["Che musica ti mette di buon umore in un secondo?", 0, 0, [["🎸", "Rock"], ["🎤", "Pop"], ["💃", "Latina"], ["🎷", "Jazz"], ["🎧", "Elettronica"]]],
  ["Il posto di Londra dove torneresti domani?", "fare", 0, [["🌳", "Un parco"], ["🖼️", "Un museo"], ["🍺", "Un pub"], ["🧺", "Un mercato"], ["🌉", "Lungo il Tamigi"]]],
  ["Qual è la colazione perfetta?", "cibo", 0, [["🥐", "Cornetto e cappuccino"], ["🥞", "Pancake"], ["🍳", "Uova e bacon"], ["🥑", "Toast e avocado"]]],
  ["Com’è andata questa settimana?", 0, 0, [["🥳", "Alla grande"], ["☀️", "Bene"], ["🎢", "Su e giù"], ["😴", "Pesante"]]],
  ["Che film guardiamo stasera?", 0, 0, [["😂", "Una commedia"], ["😱", "Un horror"], ["💘", "Un film romantico"], ["🕵️", "Un giallo"], ["🚀", "Fantascienza"]]],
  ["Mare, montagna o città: dove andiamo il prossimo weekend lungo?", 1, 0, [["🏖️", "Mare", "Weekend al mare vicino a"], ["⛰️", "Montagna", "Weekend in montagna vicino a"], ["🏙️", "Città", "Weekend in una città vicino a"], ["🌾", "Campagna", "Weekend in campagna vicino a"]]],
  ["Quale regalo ti fa più felice?", 0, 0, [["🎁", "Una sorpresa"], ["✈️", "Un viaggio"], ["🍽️", "Una cena"], ["🛍️", "Qualcosa da tenere"]]],
  ["Una cosa che vorresti imparare a fare insieme?", 1, 0, [["👩‍🍳", "Cucinare", "Corso di cucina per due"], ["💃", "Ballare", "Lezione di ballo per due"], ["🏺", "Ceramica", "Corso di ceramica"], ["🎾", "Uno sport", "Lezione di tennis o padel per due"]]],
  ["Cosa funziona meglio tra noi?", 0, 0, [["😂", "Ridiamo tanto"], ["🤝", "Ci aiutiamo"], ["💬", "Parliamo di tutto"], ["🧭", "Proviamo cose nuove"]]],
  ["Cosa ti fa sentire più a casa?", 0, 0, [["🍝", "Una cena in due"], ["🛋️", "Il divano"], ["🎶", "La musica"], ["🫂", "Un abbraccio"]]],
  ["Quale ricordo rifaresti subito?", 0, 0, [["✈️", "Un viaggio"], ["💘", "La prima uscita"], ["🌃", "Una notte fuori"], ["🏠", "Una giornata a casa"]]],
  ["Cosa vorresti che facessimo più spesso?", 1, 0, [["🍽️", "Cene fuori", "Ristorante romantico"], ["🚶", "Passeggiate", "Passeggiata romantica"], ["🚆", "Gite", "Gita di un giorno in treno"], ["🎭", "Spettacoli", "Spettacolo a teatro"], ["🛋️", "Serate a casa"]]],
  ["Quale sogno facciamo per primo?", 0, 0, [["🌍", "Un grande viaggio"], ["🏡", "Una casa nostra"], ["🐶", "Un animale"], ["📚", "Un corso insieme"]]],
  ["Da quando stiamo insieme hai più…?", 0, 0, [["😌", "Calma"], ["😄", "Allegria"], ["💪", "Coraggio"], ["🍝", "Appetito"]]],
  ["Quale gesto ti piace di più?", 0, 0, [["☕", "Il caffè la mattina"], ["💌", "Un messaggio"], ["🫂", "Un abbraccio"], ["🍳", "Una cena pronta"]]],
  ["Tra cinque anni dove ci vedi?", 0, 0, [["🏙️", "In città"], ["🏖️", "Al mare"], ["🌾", "In campagna"], ["🌍", "In un altro Paese"]]],
  ["Dopo una giornata storta, cosa ti aiuta?", 0, 0, [["🛁", "Un bagno caldo"], ["🍕", "Mangiare bene"], ["🚶", "Due passi"], ["💬", "Parlarne"], ["🤫", "Un po’ di silenzio"]]],
  ["Una tradizione che vorresti iniziare noi due?", 1, 0, [["🥞", "Brunch della domenica", "Brunch della domenica"], ["🎬", "Film del venerdì"], ["🗺️", "Un posto nuovo al mese", "Posti insoliti da scoprire"], ["💐", "Una cena speciale al mese", "Ristorante romantico"]]],
  ["Se fossimo un piatto, quale saremmo?", "cibo", 0, [["🍝", "Carbonara"], ["🍣", "Sushi misto"], ["🍫", "Dolce al cioccolato"], ["🌶️", "Qualcosa di piccante"]]],
  ["Che superpotere sceglieresti, ma solo per le cose di casa?", 0, 0, [["🍽️", "Piatti che si lavano da soli"], ["🧺", "Bucato già piegato"], ["🛒", "Frigo sempre pieno"], ["🧹", "Casa sempre in ordine"]]],
  ["Cosa dico più spesso?", 0, 1, [["🕐", "«Arrivo!»"], ["🍽️", "«Cosa mangiamo?»"], ["🤷", "«Decidi tu»"], ["😴", "«Ho sonno»"]]],
  ["Se dovessimo aprire un locale insieme, cosa sarebbe?", "fare", 0, [["☕", "Un caffè"], ["🍷", "Un wine bar"], ["🍕", "Una pizzeria"], ["📚", "Una libreria"], ["🍰", "Una pasticceria"]]],
  ["Che coppia siamo?", 0, 0, [["🐢", "Calma"], ["🧭", "Avventurosa"], ["😂", "Comica"], ["💘", "Romantica"]]],
  ["Cosa avresti il coraggio di assaggiare?", 0, 0, [["🐙", "Polpo"], ["🐌", "Lumache"], ["🦗", "Insetti"], ["🌶️", "Il più piccante"], ["🙅", "Niente di strano"]]],
  ["Un giorno libero a Londra: cosa fai?", "fare", 0, [["🖼️", "Un museo"], ["🛍️", "Un giro per negozi"], ["🌳", "Un parco"], ["🍽️", "Un pranzo lungo"]]],
  ["Chi dei due sopravvivrebbe più a lungo su un’isola deserta?", 0, 1, [["🙋", "Io"], ["👉", "Tu, senza dubbio"], ["🤝", "Solo insieme"], ["💀", "Nessuno dei due"]]],
  ["Quale animale saresti alle 7 del mattino?", 0, 0, [["🦥", "Bradipo"], ["🐓", "Gallo"], ["🐻", "Orso"], ["🐱", "Gatto"]]],
  ["Il film sulla nostra vita sarebbe…", 0, 0, [["😂", "Una commedia"], ["🧭", "Un’avventura"], ["💘", "Una storia d’amore"], ["🎢", "Un po’ di tutto"]]]
], QD_LIST = QD_ALL.map(function (x) { return x[0]; });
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
function qdOpt(day, tx) { return QD_ALL[qdIdx(day)][3].filter(function (x) { return x[0] + ' ' + x[1] === tx; })[0] || null; }
function qdTxt(day, tx) { var x = qdOpt(day, tx); return x ? x[0] + ' ' + LXT(x[1]) : tx; }
// dalle due risposte alla decisione: uguali → «Siete d'accordo, cercatelo»; diverse → una ricerca che va bene a tutti e due
function qdCerca(day, a, b) {
  var VIC = / (vicino a|near|cerca de)$/, Q = QD_ALL[qdIdx(day)], x = qdOpt(day, a), y = qdOpt(day, b), t = function (z) { return LXT(z[2] || z[1]); }; if (!Q[1] || !x || !y || (Q[1] === 1 && (!x[2] || !y[2]))) return '';
  var w = x === y || t(x) === t(y) ? t(x) : t(x).replace(VIC, '') + ' & ' + t(y) + (VIC.test(t(y)) ? '' : ' ' + LXT('insieme')); // «&»: il «+» il server lo toglie
  return clean((Q[1] === 'cibo' ? LXT('Dove mangiare') + ': ' : Q[1] === 'fare' ? LXT('Cosa fare') + ': ' : '') + w, 70);
}
function qdCard() {
  if (!ogDuo()) return null; var day = qdDay(), r = qdGet(day), q = LXT(QD_LIST[qdIdx(day)]), o = ogOthers(), who = o.length === 1 ? o[0] : LXT('gli altri');
  if (get('qdhide', '') === day) return null;
  var C = el('div', 'qdc'), mine = r.a[me.name], theirs = o.filter(function (x) { return r.a[x]; });
  C.appendChild(el('b', 'qdh', '💬 ' + LXT('La domanda di oggi'))); C.appendChild(el('p', 'qdq', q));
  if (!mine) {
    if (theirs.length) C.appendChild(el('small', 'qdhint hot', '👀 ' + (o.length === 1 ? who + ' ' + LXT('ha già risposto: tocca a te') : LXT('Qualcuno ha già risposto: tocca a te'))));
    var manda = function (v) { delete QD_DRAFT[day]; QD_DRAFT.f = QD_DRAFT.w = ''; ideaAct({ t: 'idea', a: 'qd', day: day, tx: v }); track('domanda-risposta'); oggiRender(); };
    var G = el('div', 'qdopt'); QD_ALL[qdIdx(day)][3].forEach(function (x) { var b = el('button', 'qdo'); b.type = 'button'; b.appendChild(el('span', null, x[0])); b.appendChild(el('b', null, LXT(x[1]))); b.onclick = function () { track('domanda-tocco'); manda(x[0] + ' ' + x[1]); }; G.appendChild(b); }); C.appendChild(G);
    var scrivi = function () {
      var ta = el('textarea', 'qdin'); ta.maxLength = 300; ta.rows = 2; ta.value = QD_DRAFT[day] || ''; ta.addEventListener('input', function () { QD_DRAFT[day] = ta.value; }); /* v377: se la schermata si ridisegna mentre scrivi, il testo resta */ ta.placeholder = LXT('La tua risposta…'); ta.setAttribute('aria-label', LXT('La tua risposta'));
      var go = el('button', 'btn go qdgo', LXT('Rispondi')); go.type = 'button';
      go.onclick = function () { var v = String(ta.value || '').trim(); if (v.length < 1) { ta.focus(); return; } manda(v); };
      wr.replaceWith(ta, go); if (QD_DRAFT.f === day) setTimeout(function () { try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} }, 0);
      ta.addEventListener('focus', function () { QD_DRAFT.f = day; }); ta.addEventListener('blur', function () { setTimeout(function () { if (document.activeElement !== ta && ta.isConnected) QD_DRAFT.f = ''; }, 0); });
    };
    var wr = el('button', 'lnk qdwr', '✏️ ' + LXT('Scrivo io')); wr.type = 'button'; wr.onclick = function () { QD_DRAFT.w = QD_DRAFT.f = day; scrivi(); }; C.appendChild(wr); if (QD_DRAFT.w === day) scrivi();
    C.appendChild(el('small', 'qdhint', '🤫 ' + LXT('La risposta di') + ' ' + who + ' ' + LXT('si vede solo quando avete risposto tutti e due.')));
  } else if (!qdDone(day)) {
    C.appendChild(el('p', 'qdmine', qdTxt(day, mine))); C.appendChild(el('small', 'qdhint', '✓ ' + LXT('Hai risposto. Aspettiamo') + ' ' + who + ' 🤫'));
    var cb = el('button', 'lnk qdwr', '↩️ ' + LXT('Cambia risposta')); cb.type = 'button'; cb.onclick = function () { var z = qdGet(day); delete z.a[me.name]; qdPut(day, z); oggiRender(); }; C.appendChild(cb);
  } else {
    var L = el('div', 'qdans'); [me.name].concat(o).forEach(function (nm) { if (!r.a[nm]) return; var A = el('div', 'qda'); A.appendChild(el('b', null, nm === me.name ? LXT('Tu') : nm)); A.appendChild(el('p', null, qdTxt(day, r.a[nm]))); L.appendChild(A); }); C.appendChild(L);
    if (o.length === 1) { var ug = mine === r.a[o[0]] && !QD_ALL[qdIdx(day)][2], qr = qdCerca(day, mine, r.a[o[0]]);
      if (ug) C.appendChild(el('p', 'qdug', '🎉 ' + LXT('Siete d’accordo!')));
      if (qr) { var cq = el('button', 'btn go qdgo qdcq', '🔎 ' + LXT(mine === r.a[o[0]] ? 'Cercatelo adesso' : 'Trovate qualcosa per tutti e due')); cq.type = 'button'; cq.onclick = function () { track('domanda-cerca'); showPane('xpl'); xplAuto = true; xplAns = '-'; inspLoad(inspCity(qr), true); }; C.appendChild(cq); } }
    var sv = el('button', 'btn-o qdsv', r.sv ? '❤️ ' + LXT('Salvata') : '🤍 ' + LXT('Ci è piaciuta? Salvala')); sv.type = 'button'; sv.disabled = !!r.sv;
    sv.onclick = function () { r.sv = Date.now(); qdPut(day, r); track('domanda-salvata'); sv.textContent = '❤️ ' + LXT('Salvata'); sv.disabled = true; };
    C.appendChild(sv);
  }
  var x = el('button', 'privx qdx', '×'); x.type = 'button'; x.setAttribute('aria-label', LXT('Nascondi per oggi')); x.onclick = function () { put('qdhide', day); C.remove(); track('domanda-nascondi'); }; C.appendChild(x);
  if (!get('qdseen', '') || get('qdseen', '') !== day) { put('qdseen', day); track('domanda-vista'); }
  return C;
}
