// 🔒 v373 · «La privacy in breve»: tre blocchi che si capiscono in 10 secondi, presi da privacy.html (che resta il testo completo).
// Solo cose vere: se un giorno cambia cosa mandiamo a qualcuno, va cambiato qui E in privacy.html, insieme.
var PRIV = [
  ['🔒', 'Resta solo tra voi, cifrato', ['I Reel che vi mandate, i piani, la chat e i vostri Sì e No.', 'Le risposte alla domanda del giorno viaggiano cifrate come la chat.', 'Il server vede solo caselle cifrate e le cancella appena arrivano (al massimo dopo 14 giorni).', 'Niente account: niente email, numero di telefono o posizione.']],
  ['✨', 'Cosa vede l’AI (Google Gemini e Groq)', ['Per capire un Reel: il link, il titolo e la descrizione pubblici, e il commento che scrivi quando lo mandi.', 'Per Cerca: quello che scrivi nella ricerca e i titoli dei video trovati. Lo ricevono Gemini e Groq, che lavorano in gara: risponde il più veloce.', 'Mai i vostri nomi né la chat. Durante la prova usiamo il piano gratuito di Google, che può usare questi testi per migliorare i suoi servizi.']],
  ['🚫', 'Cosa non facciamo mai', ['Non vendiamo dati e non mostriamo pubblicità.', 'Le notifiche dicono solo «Hai qualcosa di nuovo su Reelta»: mai chi, mai cosa.', 'I video restano su YouTube, TikTok e Instagram: noi salviamo solo i link.']]
];
function privOpen(src) {
  track('privacy-apri' + (src ? '-' + src : '')); put('privok', 1);
  var M = $('privM'); if (M) M.remove(); M = el('div', 'mod open privm'); M.id = 'privM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card privc'); M.appendChild(C); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  C.appendChild(el('h2', null, '🔒 ' + LXT('La vostra privacy, in breve')));
  PRIV.forEach(function (b) {
    var S = el('section', 'privs'), h = el('h3'); h.appendChild(el('span', 'prive', b[0])); h.appendChild(document.createTextNode(LXT(b[1]))); S.appendChild(h);
    var U = el('ul'); b[2].forEach(function (t) { U.appendChild(el('li', null, LXT(t))); }); S.appendChild(U); C.appendChild(S);
  });
  var A = el('div', 'privb'), ok = el('button', 'btn go', LXT('Ho capito')), all = el('a', 'lnk', LXT('Leggi tutto') + ' ↗');
  ok.type = 'button'; ok.onclick = function () { M.remove(); }; all.href = 'privacy.html'; all.target = '_blank'; all.rel = 'noopener'; all.onclick = function () { track('privacy-tutto'); };
  A.appendChild(ok); A.appendChild(all); C.appendChild(A);
  var er = el('button', 'lnk privera', '🗑️ ' + LXT('Elimina i miei dati')); er.type = 'button'; er.onclick = function () { M.remove(); eraseAll(); }; C.appendChild(er); /* v376 */
  document.body.appendChild(M); try { ok.focus(); } catch (e) {}
}
// in «Oggi», una volta sola (dopo che Tito ha spiegato il sì): una riga che apre la schermata; sparisce appena aperta o chiusa con la ×
function privNote() {
  var B = el('div', 'privn'), g = el('button', 'privgo'); g.type = 'button'; g.appendChild(el('b', null, '🔒 ' + LXT('Cosa resta tra voi e cosa vede l’AI'))); g.appendChild(el('small', null, LXT('10 secondi da leggere')));
  g.onclick = function () { B.remove(); privOpen('oggi'); };
  var x = el('button', 'privx', '×'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = function () { put('privok', 1); B.remove(); track('privacy-chiudi'); };
  B.appendChild(g); B.appendChild(x); return B;
}

// 🗑️ v376 · «Elimina i miei dati»: un tocco (con conferma) e Reelta sparisce da questo telefono e dal server
function eraseAll() {
  ask('🗑️ ' + LXT('Eliminare tutti i tuoi dati?'), LXT('Cancello da questo telefono tutti i cerchi, i Reel, i piani e i messaggi, e dal server la copia di sicurezza, gli avvisi e quello che aspettava di arrivarti. Non si può tornare indietro.') + '\n\n' + LXT('Quello che hai già mandato agli altri resta sui loro telefoni.'), LXT('Elimina tutto'), true).then(function (y) {
    if (!y) return; track('elimina-dati');
    var jobs = [], c = lsGet(LSG + 'bkc');
    try { if (srvOn()) {
      if (bkNorm(c)) jobs.push(bkIds(c).then(function (x) { return mbCall({ a: 'bkdel', id: x.id }); }));
      if (me) jobs.push(pushBoxes().then(function (bs) { return Promise.all(bs.map(function (b) { return Promise.all([mbCall({ a: 'unsub', box: b }), mbCall({ a: 'unsub', box: b, fan: 1, ep: myEp() }), mbCall({ a: 'ack', box: b, upto: 9e15 })]); })); }));
    } } catch (e) {}
    try { if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.ready.then(function (r) { return r.pushManager && r.pushManager.getSubscription(); }).then(function (s) { return s && s.unsubscribe(); })); } catch (e) {}
    var fine = function () {
      try { localStorage.clear(); Storage.prototype.setItem = function () {}; } catch (e) {} try { sessionStorage.clear(); } catch (e) {} /* da qui in poi l'app non riscrive più niente prima di ricaricare */
      try { indexedDB.deleteDatabase('reelta-media' + (window.LX_IDBNS ? '-' + window.LX_IDBNS : '')); } catch (e) {}
      try { if (window.caches) caches.keys().then(function (k) { k.forEach(function (n) { if (!/^loopix-v/.test(n)) caches.delete(n); }); }); } catch (e) {}
      window.__erased = 1;
      // v380 · si vede che è fatto, poi l'app riparte pulita
      try { document.querySelectorAll('.mod.open').forEach(function (m) { m.classList.remove('open'); }); var F = el('div', 'mod open'); F.id = 'eraOk'; F.setAttribute('role', 'alertdialog'); var FC = el('div', 'card eraok'); FC.appendChild(el('div', 'big', '✅')); FC.appendChild(el('h2', null, LXT('Fatto: questo telefono è pulito'))); FC.appendChild(el('p', null, LXT('Abbiamo cancellato i cerchi, i Reel, i piani e i messaggi da qui, e quello che il server teneva per te.'))); F.appendChild(FC); document.body.appendChild(F); } catch (e) {}
      if (!window.__noReload) setTimeout(function () { location.replace(location.pathname); }, 2600);
    };
    var t = setTimeout(fine, 6000); /* senza rete non aspettiamo per sempre: sul server il resto scade da solo */
    Promise.all(jobs.map(function (j) { return Promise.resolve(j).catch(function () {}); })).then(function () { clearTimeout(t); fine(); });
  });
}
(function () { var b = $('eraGo'); if (b) b.onclick = eraseAll; })();
