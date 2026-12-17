// 🔒 v373 · «La privacy in breve»: tre blocchi che si capiscono in 10 secondi, presi da privacy.html (che resta il testo completo).
// Solo cose vere: se un giorno cambia cosa mandiamo a qualcuno, va cambiato qui E in privacy.html, insieme.
var PRIV = [
  ['🔒', 'Resta solo tra voi, cifrato', ['I Reel che vi mandate, i piani, la chat e i vostri Sì e No.', 'Le risposte alla domanda del giorno viaggiano cifrate come la chat.', 'Il server vede solo caselle cifrate e le cancella appena arrivano (al massimo dopo 14 giorni).', 'Niente account: niente email, numero di telefono o posizione.']],
  ['✨', 'Cosa vede l’AI (Google Gemini)', ['Per capire un Reel: il link, il titolo e la descrizione pubblici, e il commento che scrivi quando lo mandi.', 'Per Cerca: quello che scrivi nella ricerca.', 'Mai i vostri nomi né la chat. Durante la prova usiamo il piano gratuito di Google, che può usare questi testi per migliorare i suoi servizi.']],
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
  document.body.appendChild(M); try { ok.focus(); } catch (e) {}
}
// in «Oggi», una volta sola (dopo che Tito ha spiegato il sì): una riga che apre la schermata; sparisce appena aperta o chiusa con la ×
function privNote() {
  var B = el('div', 'privn'), g = el('button', 'privgo'); g.type = 'button'; g.appendChild(el('b', null, '🔒 ' + LXT('Cosa resta tra voi e cosa vede l’AI'))); g.appendChild(el('small', null, LXT('10 secondi da leggere')));
  g.onclick = function () { B.remove(); privOpen('oggi'); };
  var x = el('button', 'privx', '×'); x.type = 'button'; x.setAttribute('aria-label', LXT('Chiudi')); x.onclick = function () { put('privok', 1); B.remove(); track('privacy-chiudi'); };
  B.appendChild(g); B.appendChild(x); return B;
}
