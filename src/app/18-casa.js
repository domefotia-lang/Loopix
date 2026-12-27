/* ---- 🏠 gesti di casa: le cose che le persone fanno già ogni giorno nelle altre app ---- */
// ↩️ «Annulla» per 5 secondi dopo le azioni importanti (come Gmail): l'oggetto sparisce subito, l'azione vera parte dopo
var undoCur = null; // undoHid sta in 01-base (serve già all'avvio)
function undoFlush() { if (undoCur) { var u = undoCur; undoCur = null; clearTimeout(u.t); delete undoHid[u.id]; try { u.commit(); } catch (e) {} var T = $('undoT'); if (T) T.remove(); } }
function undoDo(id, label, commit, redraw) {
  undoFlush(); undoHid[id] = 1; try { redraw && redraw(); } catch (e) {}
  var T = el('div', 'undot'); T.id = 'undoT'; T.setAttribute('role', 'status'); T.appendChild(el('span', null, label));
  var b = el('button', null, annullaT()); b.type = 'button'; T.appendChild(b); document.body.appendChild(T);
  var u = { id: id, commit: commit, t: setTimeout(undoFlush, 5000) }; undoCur = u;
  b.onclick = function () { if (undoCur !== u) return; clearTimeout(u.t); undoCur = null; delete undoHid[id]; T.remove(); track('annulla'); try { redraw && redraw(); } catch (e) {} };
}
window.addEventListener('pagehide', undoFlush); document.addEventListener('visibilitychange', function () { if (document.hidden) undoFlush(); });

// 💬 come WhatsApp: scorri un messaggio verso destra per rispondere
(function () {
  var L = $('clog'); if (!L) return; var m = null, x0 = 0, y0 = 0, dx = 0, lock = '';
  L.addEventListener('touchstart', function (e) { var t = e.target.closest && e.target.closest('.msg'); if (!t || e.touches.length !== 1) { m = null; return; } m = t; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; lock = ''; }, { passive: true });
  L.addEventListener('touchmove', function (e) {
    if (!m) return; var ddx = e.touches[0].clientX - x0, ddy = e.touches[0].clientY - y0;
    if (!lock) { if (Math.abs(ddx) > 10 && Math.abs(ddx) > Math.abs(ddy) * 1.5 && ddx > 0) lock = 'x'; else if (Math.abs(ddy) > 10) { lock = 'y'; m = null; return; } }
    if (lock !== 'x') return; dx = Math.max(0, Math.min(90, ddx)); m.style.transform = 'translateX(' + dx + 'px)'; m.classList.toggle('rpl', dx > 60);
  }, { passive: true });
  var end = function () { if (!m) return; var t = m; m = null; t.style.transition = 'transform .18s ease'; t.style.transform = ''; setTimeout(function () { t.style.transition = ''; t.classList.remove('rpl'); }, 200); if (dx > 60 && t.dataset.id) { try { navigator.vibrate && navigator.vibrate(8); } catch (x) {} startReply(t.dataset.id); track('rispondi-swipe'); var i = $('cin'); if (i) i.focus(); } dx = 0; };
  L.addEventListener('touchend', end); L.addEventListener('touchcancel', end);
})();

// 🔄 tira giù per aggiornare (come in tutte le app): in Insieme, Piani e Messaggi
(function () {
  [['feed', function () { render(); }], ['ideas', function () { renderIdeas(); }], ['clog', function () { renderChat(true); }]].forEach(function (p) {
    var S = $(p[0]); if (!S) return; var y0 = null, dy = 0, ind = null;
    var sc = function () { return S.id === 'ideas' ? (S.querySelector('.ilist') || S) : S; };
    S.addEventListener('touchstart', function (e) { var box = sc(); if (box.scrollTop > 0 || e.touches.length !== 1) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
    S.addEventListener('touchmove', function (e) {
      if (y0 === null) return; dy = e.touches[0].clientY - y0; if (dy <= 0) return;
      if (!ind) { ind = el('div', 'ptr'); ind.textContent = '↓'; document.body.appendChild(ind); }
      var k = Math.min(1, dy / 90); ind.style.opacity = String(k); ind.style.transform = 'translateY(' + Math.min(70, dy * 0.6) + 'px) rotate(' + (k * 180) + 'deg)'; ind.textContent = dy > 90 ? '↻' : '↓';
    }, { passive: true });
    S.addEventListener('touchend', function () {
      if (y0 === null) return; y0 = null; var go = dy > 90; dy = 0;
      if (!ind) return; var I = ind; ind = null;
      if (!go) { I.remove(); return; }
      I.classList.add('spin'); I.textContent = '↻'; track('tira-aggiorna');
      var done = function () { try { p[1](); } catch (e) {} setTimeout(function () { I.remove(); }, 250); };
      try { if (typeof srvOn === 'function' && srvOn() && typeof mbPull === 'function') { var r = mbPull(true); if (r && r.then) { r.then(done, done); return; } } } catch (e) {}
      setTimeout(done, 400);
    }, { passive: true });
  });
})();

// 🔒 «Solo voi»: la sicurezza detta semplice, sempre nello stesso modo
function soloVoi(t) { return el('span', 'solov', '🔒 ' + (t || LXT('Solo voi'))); }
(function () { var h = document.querySelector('#chat .head h2'); if (h && !h.querySelector('.solov')) h.appendChild(soloVoi(LXT('Solo voi, cifrato'))); })();

// 💬 Cerca come una chat: la tua domanda in un fumetto a destra, Tito che risponde a sinistra (il gesto che tutti fanno: scrivere a qualcuno)
function qBubble(q, ans) { var d = el('div', 'qbub'); var b = el('div', 'qb'); b.appendChild(el('span', null, q)); if (ans && ans !== '-') b.appendChild(el('small', null, ans)); d.appendChild(b); return d; }

// 🧠 funzioni intelligenti: ognuna compare solo quando serve davvero (così l'app resta semplice)
var SMART_K = { cibo: 1, viaggio: 1, esperienza: 1, compra: 1 };
function smartSapere(r) { var k = r && r.aiX && r.aiX.k; return !k || !!SMART_K[k]; } // posti e cose da comprare (o se non sappiamo ancora cos'è)
function smartGift(r) { if (LX_TOLTI.regali) return false; var k = r && r.aiX && r.aiX.k; return k === 'compra' || (typeof giftXmas === 'function' && giftXmas()); } // cose da comprare, o sotto le feste
function smartLibBridge() { var n = typeof feed !== 'undefined' ? feed.length : 0; return !get('libSeen', 0) && (n >= 3 || n === 0); } // finché non l'hai scoperta
function smartPlus() { return !!get('plusT', 0) || !!get('plusInt', 0); } // Tito Plus nel menu solo dopo che ti è servito qualcosa in più
