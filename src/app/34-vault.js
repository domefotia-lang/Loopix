// 🗄️ Reelta Vault (v430): la libreria dei Reel come app a sé. Stesso codice di Reelta; qui solo ciò che è diverso.
// Ogni Reel porta a qualcosa da fare: un posto si decide in Reelta, una ricetta si cucina in Vivelta. E una volta a settimana «Riscopri»: 3 Reel salvati e dimenticati.
var VAULT_REELTA = 'https://joinreelta.github.io/', VAULT_VIVELTA = 'https://joinvivelta.github.io/';
function vaultBtn(r) {
  var k = typeof rcat === 'function' ? rcat(r) : '', b, lab, go;
  if (k === 'ricetta') { lab = '🍳 ' + LXT('Cucinalo con Vivelta'); go = VAULT_VIVELTA; }
  else if (k === 'cibo' || k === 'esperienza' || k === 'viaggio') { lab = '📍 ' + LXT('Decidi in Reelta'); go = VAULT_REELTA + (r.u && /^https:\/\//.test(r.u) ? '?add=' + encodeURIComponent(r.u) : ''); }
  else return null;
  b = el('a', 'r-btn plan vgo', lab); b.href = go; b.target = '_blank'; b.rel = 'noopener'; b.onclick = function () { track(k === 'ricetta' ? 'vault-vivelta' : 'vault-reelta'); };
  return b;
}
function vaultWeek() { return Math.floor(Date.now() / (7 * 864e5)); }
function vaultHash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h >>> 0; }
function vaultRiscopri(vis) {
  var wk = vaultWeek(); if (get('riscNo', 0) === wk) return null;
  var old = vis.filter(function (r) { return r && r.id && +r.ts && Date.now() - +r.ts > 14 * 864e5; });
  if (vis.length < 6 || old.length < 3) return null;
  old.sort(function (a, b) { return vaultHash(a.id + ':' + wk) - vaultHash(b.id + ':' + wk); });
  var pick = old.slice(0, 3), C = el('div', 'vrisc'); C.id = 'vRisc';
  var h = el('div', 'vrh'); h.appendChild(el('b', null, '🔁 ' + LXT('Riscopri'))); h.appendChild(el('small', null, LXT('3 Reel che avevi salvato e forse dimenticato')));
  var x = el('button', 'vrx', '✕'); x.type = 'button'; x.setAttribute('aria-label', LXT('Non ora')); x.onclick = function () { put('riscNo', wk); track('vault-riscopri-no'); C.remove(); }; h.appendChild(x); C.appendChild(h);
  var L = el('div', 'vrl');
  pick.forEach(function (r) {
    var b = el('button', 'vri'); b.type = 'button';
    var t = (r.aiX && r.aiX.p) || r.c || r.ti || LXT('Un Reel salvato'); b.appendChild(el('span', 'vrt', clean(String(t), 60)));
    b.appendChild(el('small', null, whenTxt(r.ts)));
    b.onclick = function () { track('vault-riscopri'); var n = document.querySelector('#feed [data-id="' + r.id + '"]') || (nodes[r.id] && nodes[r.id].el); if (n && n.scrollIntoView) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    L.appendChild(b);
  });
  C.appendChild(L); return C;
}
