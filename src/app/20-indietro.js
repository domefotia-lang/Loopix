/* ↩️ v325 · Tasto Indietro di Android (e gesto «indietro» del browser).
   Reelta è una pagina sola: senza una voce nella cronologia, Indietro non faceva niente o chiudeva l'app.
   Qui: un solo segnaposto nella cronologia e un solo gestore che chiude LO STRATO PIÙ IN ALTO, uno per pressione,
   riusando le chiusure che esistono già (le stesse di Esc e dei pulsanti «Chiudi/Annulla»).
   Il blocco con PIN non si chiude mai. Dalla home: il 1° Indietro avvisa, il 2° (entro 2 s) esce. */
var BK = { on: false, exitAt: 0, panes: [], busy: false, t: 0, ready: false, weak: false, d: 0, skip: false };
try { BK.d = history.state && history.state.rlBack ? (+history.state.d || 0) : 0; BK.on = BK.d > 0; } catch (e) {}
// pulsante di chiusura di ogni finestra fissa: Indietro = premere quel pulsante (stessa pulizia di oggi)
var BK_X = { mzD: 'mzDx', ask: 'askNo', pwM: 'pwNo', pinm: 'pNo', idm: 'ino', im: 'imc', invM: 'invX', ntfM: 'ntfX', actM: 'actX', bugM: 'bugX', gd: 'gdX', sumM: 'sumX', demoM: 'demoX', backM: 'backX', fbM: 'fbX', drM: 'drX', instM: 'instX', decM: 'decX', pinM: 'pinX', mvM: 'mvX', refM: 'refNo', svM: 'svNo' };
function bkAct() { var u = navigator.userActivation; return u ? !!u.isActive : null; } // il browser sa se c'è un gesto vero in corso (dito appena alzato, tasto): solo allora Chrome non salta la voce
// v327: una «riserva» di 2 segnaposti validi, messi quando il dito si alza. Così due Indietro di fila funzionano anche se nel frattempo
// si è toccato solo DENTRO il video (YouTube/Instagram sono pagine di altri siti: quei tocchi Reelta non li vede e non può rinnovare il segnaposto).
function bkPush(n, weak) { for (var i = 0; i < n; i++) { try { history.pushState({ rlBack: 1, d: BK.d + 1 }, '', location.href); BK.d++; } catch (e) { break; } } BK.on = BK.d > 0; if (n > 0) BK.weak = !!weak; }
function bkGuard(weak) {
  if (bkAct() === false) weak = true; // niente gesto in corso → Chrome salterebbe la voce: ne basta una «debole», al prossimo tocco vero arrivano quelle valide
  if (weak) { if (BK.d === 0) bkPush(1, true); return; }
  bkPush(BK.weak ? 2 : Math.max(0, 2 - BK.d), false);
}
function bkTop() { // lo strato più in alto, in ordine
  var L = $('lock'); if (L && L.classList.contains('open')) return { k: 'lock' };
  if ($('scopoM')) return { k: 'lock' }; // la prima scelta (Cerca o Libreria) va fatta: Indietro non la salta né chiude ciò che sta sotto
  var A = $('ask'); if (A && A.classList.contains('open')) return { k: 'mod', m: A };
  var ms = [].slice.call(document.querySelectorAll('.mod.open')).filter(function (m) { return m.id !== 'lock'; });
  if (ms.length) return { k: 'mod', m: ms.sort(function (x, y) { return (+x.dataset.bkT || 0) - (+y.dataset.bkT || 0); })[ms.length - 1] }; // la più recente in ordine di apertura (non di posizione nella pagina)
  var E = document.querySelector('.etim'); if (E) return { k: 'rm', m: E };
  var V = $('ideaV'); if (V && V.classList.contains('open')) return { k: 'iv' };
  var D = $('dw'); if (D && D.classList.contains('open')) return { k: 'dw' };
  var P = $('pl'); if (P && P.classList.contains('show')) return { k: 'seq' };
  if (BK.panes.length) return { k: 'pane' };
  return { k: 'home' };
}
function bkCloseMod(m) {
  var b = BK_X[m.id] && $(BK_X[m.id]);
  if (b && !b.hidden) { b.click(); if (!m.classList.contains('open') || !m.isConnected) return; }
  if (!BK_X[m.id]) { m.remove(); return; } // finestre create al volo (smM, dayM, stM…): si tolgono come fa il tocco sul loro sfondo
  m.classList.remove('open');
}
function bkToast(t) {
  var o = $('bkT'); if (o) o.remove();
  o = el('div', 'bkt', t); o.id = 'bkT'; o.setAttribute('role', 'status'); document.body.appendChild(o);
  setTimeout(function () { if (o.isConnected) o.remove(); }, 2000);
}
function bkBack() { // una pressione = al massimo uno strato
  var x = bkTop();
  if (x.k === 'lock') return true; // sicurezza: il blocco resta
  if (x.k === 'mod') { bkCloseMod(x.m); return true; }
  if (x.k === 'rm') { x.m.remove(); return true; }
  if (x.k === 'iv') { ideaViewClose(); return true; }
  if (x.k === 'dw') { dwClose(); return true; }
  if (x.k === 'seq') { closeSeq(); return true; }
  if (x.k === 'pane') { var p = BK.panes.pop(); BK.busy = true; try { showPane(p); } finally { BK.busy = false; } return true; }
  if (Date.now() - BK.exitAt < 2000) return false; // 2° Indietro: si esce
  BK.exitAt = Date.now(); bkToast(LXT('Premi di nuovo Indietro per uscire'));
  return 'exit';
}
(function () {
  var sp = showPane; // la cronologia delle sezioni: Indietro torna a quella di prima
  showPane = function (id) {
    var cur = curPane();
    if (!BK.busy && cur && cur !== id && id !== 'pl' && id !== 'setup' && cur !== 'pl' && cur !== 'setup' && BK.ready) {
      if (BK.panes[BK.panes.length - 1] !== cur) BK.panes.push(cur);
      if (BK.panes.length > 12) BK.panes.shift();
    }
    return sp.apply(this, arguments);
  };
  // ordine di apertura: quando una finestra riceve «open» (o viene aggiunta già aperta) segno l'ora
  var bkN = 0, mark = function (m) { if (m.classList && m.classList.contains('mod') && m.classList.contains('open') && !m.dataset.bkT) m.dataset.bkT = String(++bkN); };
  try {
    new MutationObserver(function (L) {
      L.forEach(function (r) {
        if (r.type === 'attributes') { var m = r.target; if (m.classList.contains('open')) mark(m); else delete m.dataset.bkT; }
        else r.addedNodes.forEach(function (n) { if (n.nodeType === 1) mark(n); });
      });
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  } catch (e) {}
  window.addEventListener('popstate', function (e) {
    var st = e.state; BK.d = st && st.rlBack ? (+st.d || 0) : 0; BK.on = BK.d > 0;
    if (BK.skip) { BK.skip = false; return; } // il salto all'inizio fatto da noi (uscita): non è una pressione
    var r; try { r = bkBack(); } catch (er) { r = true; }
    if (r === true) { if (BK.d === 0) bkGuard(true); } // chiuso qualcosa: se la riserva è finita ne rimetto uno (debole finché non c'è un tocco)
    else if (r === 'exit') { // avviso mostrato: torno all'inizio della cronologia, così il prossimo Indietro esce davvero
      if (BK.d > 0) { BK.skip = true; try { history.go(-BK.d); } catch (er) { BK.skip = false; } }
      clearTimeout(BK.t); BK.t = setTimeout(function () { if (BK.d === 0) bkGuard(true); }, 2000);
    }
  });
  // un tocco o un tasto dell'utente rimette il segnaposto se manca (Chrome conta solo le voci create dopo un gesto)
  // v326 rev. 4: sul telefono il gesto vale solo quando il dito si ALZA (pointerup/touchend/click), non al pointerdown: prima il segnaposto nasceva «debole» e Indietro usciva dall'app
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, function () { if ((BK.d < 2 || BK.weak) && Date.now() - BK.exitAt > 2000) bkGuard(); BK.ready = true; }, true); });
  document.addEventListener('pointerdown', function () { BK.ready = true; }, true);
})();
