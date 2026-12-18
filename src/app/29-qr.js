/* v376 · QR fatto nel telefono: il link dell'invito non va a nessun servizio esterno.
   Modo «byte», correzione M, versioni 1–15 (bastano per un link di invito). */
var QR_EC = [0, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44], [30, 1, 50, 4, 51], [22, 6, 36, 2, 37], [22, 8, 37, 1, 38], [24, 4, 40, 5, 41], [24, 5, 41, 5, 42]];
var QR_AL = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70]];
var QR_EXP = [], QR_LOG = [];
(function () { var x = 1; for (var i = 0; i < 255; i++) { QR_EXP[i] = x; QR_LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11D; } for (i = 255; i < 512; i++) QR_EXP[i] = QR_EXP[i - 255]; })();
function qrMul(a, b) { return a && b ? QR_EXP[QR_LOG[a] + QR_LOG[b]] : 0; }
function qrRS(data, n) {
  var g = [1], i, j;
  for (i = 0; i < n; i++) { var ng = []; for (j = 0; j <= g.length; j++) ng[j] = (j < g.length ? g[j] : 0) ^ (j ? qrMul(g[j - 1], QR_EXP[i]) : 0); g = ng; }
  /* g è dal grado più alto: g[0] = 1 */
  var r = []; for (i = 0; i < n; i++) r[i] = 0;
  data.forEach(function (d) { var f = d ^ r[0]; r.shift(); r.push(0); for (j = 0; j < n; j++) r[j] ^= qrMul(g[j + 1], f); });
  return r;
}
function qrBytes(s) { return Array.from(new TextEncoder().encode(s)); }
function qrMake(text) {
  var bytes = qrBytes(text), v, ec, cap;
  for (v = 1; v <= 15; v++) { ec = QR_EC[v]; cap = ec[1] * ec[2] + (ec[3] || 0) * (ec[4] || 0); if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= cap * 8) break; }
  if (v > 15) return null;
  var bits = [], push = function (val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  push(4, 4); push(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { push(b, 8); });
  push(0, Math.min(4, cap * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  var dc = []; for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var k = 0; k < 8; k++) b = (b << 1) | bits[i + k]; dc.push(b); }
  for (i = 0; dc.length < cap; i++) dc.push(i % 2 ? 0x11 : 0xEC);
  /* blocchi + correzione, poi intreccio */
  var blocks = [], pos = 0, groups = [[ec[1], ec[2]], [ec[3] || 0, ec[4] || 0]];
  groups.forEach(function (gr) { for (var n = 0; n < gr[0]; n++) { var d = dc.slice(pos, pos + gr[1]); pos += gr[1]; blocks.push({ d: d, e: qrRS(d, ec[0]) }); } });
  var data = [], mx = Math.max.apply(null, blocks.map(function (b) { return b.d.length; }));
  for (i = 0; i < mx; i++) blocks.forEach(function (b) { if (i < b.d.length) data.push(b.d[i]); });
  for (i = 0; i < ec[0]; i++) blocks.forEach(function (b) { data.push(b.e[i]); });
  /* la griglia: M[y][x] valore, F[y][x] parte fissa */
  var N = v * 4 + 17, M = [], F = [], y, x;
  for (y = 0; y < N; y++) { M.push(new Array(N).fill(false)); F.push(new Array(N).fill(false)); }
  var set = function (x, y, d) { M[y][x] = !!d; F[y][x] = true; };
  var finder = function (cx, cy) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var xx = cx + dx, yy = cy + dy; if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; var d = Math.max(Math.abs(dx), Math.abs(dy)); set(xx, yy, d !== 2 && d !== 4); } };
  for (i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  finder(3, 3); finder(N - 4, 3); finder(3, N - 4);
  var al = QR_AL[v], la = al.length;
  for (i = 0; i < la; i++) for (k = 0; k < la; k++) { if ((i === 0 && k === 0) || (i === 0 && k === la - 1) || (i === la - 1 && k === 0)) continue; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(al[i] + dx, al[k] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }
  var drawFmt = function (mask) {
    var d = (0 << 3) | mask, r = d; for (var j = 0; j < 10; j++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    var b = ((d << 10) | r) ^ 0x5412, g = function (j) { return (b >>> j) & 1; };
    for (j = 0; j <= 5; j++) set(8, j, g(j));
    set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
    for (j = 9; j < 15; j++) set(14 - j, 8, g(j));
    for (j = 0; j < 8; j++) set(N - 1 - j, 8, g(j));
    for (j = 8; j < 15; j++) set(8, N - 15 + j, g(j));
    set(8, N - 8, true);
  };
  drawFmt(0);
  if (v >= 7) { var r2 = v; for (i = 0; i < 12; i++) r2 = (r2 << 1) ^ ((r2 >>> 11) * 0x1F25); var vb = (v << 12) | r2; for (i = 0; i < 18; i++) { var bt = (vb >>> i) & 1, a = N - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bt); set(c, a, bt); } }
  /* dati a zig-zag */
  var bi = 0, tot = data.length * 8;
  for (var right = N - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (var vert = 0; vert < N; vert++) for (var j = 0; j < 2; j++) {
      x = right - j; var up = ((right + 1) & 2) === 0; y = up ? N - 1 - vert : vert;
      if (!F[y][x] && bi < tot) { M[y][x] = ((data[bi >>> 3] >>> (7 - (bi & 7))) & 1) === 1; bi++; }
    }
  }
  var MASKS = [function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; }, function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; },
    function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; }, function (x, y) { return x * y % 2 + x * y % 3 === 0; }, function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }];
  var apply = function (m) { for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++) if (!F[yy][xx] && MASKS[m](xx, yy)) M[yy][xx] = !M[yy][xx]; };
  var score = function () {
    var p = 0, dark = 0, yy, xx, run, line, s;
    for (var dir = 0; dir < 2; dir++) for (yy = 0; yy < N; yy++) {
      run = 1; line = '';
      for (xx = 0; xx < N; xx++) { var c = dir ? M[xx][yy] : M[yy][xx]; line += c ? '1' : '0'; if (xx && c === (dir ? M[xx - 1][yy] : M[yy][xx - 1])) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
      s = line.split('10111010000').length - 1 + line.split('00001011101').length - 1; p += s * 40;
    }
    for (yy = 0; yy < N - 1; yy++) for (xx = 0; xx < N - 1; xx++) { var q = M[yy][xx]; if (q === M[yy][xx + 1] && q === M[yy + 1][xx] && q === M[yy + 1][xx + 1]) p += 3; }
    for (yy = 0; yy < N; yy++) for (xx = 0; xx < N; xx++) if (M[yy][xx]) dark++;
    return p + (Math.ceil(Math.abs(dark * 20 - N * N * 10) / (N * N)) - 1) * 10;
  };
  var best = 0, bs = Infinity;
  for (var m = 2; m < 8; m++) { /* 0 e 1 sono validi, ma alcuni lettori li leggono peggio */ apply(m); drawFmt(m); var sc = score(); if (sc < bs) { bs = sc; best = m; } apply(m); }
  apply(best); drawFmt(best);
  return M;
}
function qrCanvas(text, px, fc) {
  var M = qrMake(text); if (!M) return null;
  var N = M.length, q = 4, s = Math.max(2, Math.floor((px || 240) / (N + q * 2))), c = document.createElement('canvas');
  c.width = c.height = (N + q * 2) * s; var g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  var fin = function (x, y) { return (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7); };
  for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) if (M[y][x]) { g.fillStyle = fc && fin(x, y) ? fc : '#16151A'; g.fillRect((x + q) * s, (y + q) * s, s, s); }
  c.className = 'qrc'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'QR dell’invito');
  return c;
}

// 🎟️ v376 · i due QR sono due biglietti diversi: corallo con Tito = invito privato; menta con Tity = per tutti
function qrTicket(kind, url) {
  var T = el('div', 'qrtk qrtk-' + kind), top = el('div', 'qrtkt');
  top.appendChild(el('span', 'qrpill', kind === 'priv' ? '🔒 ' + LXT('Invito privato') : '🌍 ' + LXT('Per tutti')));
  try { top.appendChild(kind === 'priv' ? titoSvg('tmini') : titySvg('tmini')); } catch (e) {}
  T.appendChild(top);
  var cv = qrCanvas(url, 264, kind === 'priv' ? '#B3261E' : '#0B6E5F'), W = el('div', 'qrw');
  if (cv) W.appendChild(cv); else W.appendChild(el('p', null, LXT('Non riesco a fare il QR: usa «Invia su WhatsApp».')));
  T.appendChild(W);
  T.appendChild(el('div', 'qrtkb', kind === 'priv' ? LXT('Entra nel vostro cerchio · vale 24 ore') : LXT('Crea il suo Reelta · nel vostro non entra nessuno')));
  return T;
}
// 🔳 v376 · invito con QR: la persona lo inquadra con la fotocamera ed entra. Vale 24 ore, come il link
function qrInvite(force) {
  if (!me || me.role !== 'host') return;
  if (force !== true && Object.keys(allowed).length >= cap()) { invite(); return; }
  track('invito-qr');
  var u = link(invLang());
  var M = $('qrM'); if (M) M.remove(); M = el('div', 'mod open'); M.id = 'qrM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card qrcard qrpriv'); M.appendChild(C); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  C.appendChild(el('h2', null, LXT('Solo per la tua persona')));
  C.appendChild(el('p', 'qrs', LXT('Lo inquadra con la fotocamera, scrive il nome ed entra con te.')));
  C.appendChild(qrTicket('priv', u));
  var exp = new Date(Date.now() + 864e5); C.appendChild(el('p', 'qrexp', '⏱️ ' + LXT('Vale fino a domani alle') + ' ' + ('0' + exp.getHours()).slice(-2) + ':' + ('0' + exp.getMinutes()).slice(-2)));
  C.appendChild(el('p', 'qrwarn', '🔒 ' + LXT('Fallo vedere solo a chi vuoi con te: chi lo inquadra entra nel vostro cerchio.')));
  var H = el('div', 'qrh'); H.appendChild(el('b', null, LXT('Poi, per averla come app:')));
  H.appendChild(el('p', null, ' iPhone: ' + LXT('Condividi → Aggiungi alla schermata Home')));
  H.appendChild(el('p', null, ' Android: ' + LXT('menu ⋮ → Aggiungi alla schermata Home'))); C.appendChild(H);
  var pub = el('button', 'qrswap', '🌍 ' + LXT('Per tutti gli altri: il QR di «Consiglia Reelta»')); pub.type = 'button'; pub.onclick = function () { M.remove(); qrRecommend(); }; C.appendChild(pub);
  var D = el('div', 'duo'); D.style.marginTop = '12px';
  var w = el('button', 'btn-o', '💬 ' + LXT('Mandalo su WhatsApp')); w.type = 'button'; w.onclick = function () { M.remove(); invite(); };
  var k = el('button', 'btn go', LXT('Fatto')); k.type = 'button'; k.onclick = function () { M.remove(); };
  D.appendChild(w); D.appendChild(k); C.appendChild(D); document.body.appendChild(M);
}
// in Oggi, finché non hai invitato nessuno: la prima cosa da fare, non l'ultima da cercare
function qrOggiBtn() {
  if (!me || me.role !== 'host' || Object.keys(allowed).length) return null;
  var b = el('button', 'ogqr'); b.type = 'button';
  b.appendChild(el('span', 'ogqri', '🔳')); var t = el('span'); t.appendChild(el('b', null, LXT('Invita la tua persona con un QR'))); t.appendChild(el('small', null, LXT('Lo inquadra ed è dentro con te. Vale 24 ore.'))); b.appendChild(t);
  b.onclick = qrInvite; return b;
}
(function () { var b = $('invQr'); if (b) b.onclick = function () { $('invM').classList.remove('open'); qrInvite(true); }; })();

// 🌍 v376 · il QR di «Consiglia Reelta»: porta alla pagina pubblica, ognuno crea il suo cerchio. Nel tuo non entra nessuno: si può mostrare a chiunque
function qrRecommend() {
  var lg = invLang(), c = ''; try { c = refCode(); } catch (e) {}
  var url = homeUrl() + 'scopri' + (lg === 'en' || lg === 'es' ? '-' + lg : '') + '.html' + (c ? '?r=' + c : '');
  track('consiglia-qr');
  var M = $('qrM'); if (M) M.remove(); M = el('div', 'mod open'); M.id = 'qrM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true');
  var C = el('div', 'card qrcard qrpub'); M.appendChild(C); M.addEventListener('click', function (e) { if (e.target === M) M.remove(); });
  C.appendChild(el('h2', null, LXT('Consiglia Reelta a chiunque')));
  C.appendChild(el('p', 'qrs', LXT('Chi lo inquadra apre Reelta e crea il suo cerchio, separato dal vostro. Nel vostro non entra nessuno: puoi mostrarlo a chi vuoi.')));
  C.appendChild(qrTicket('pub', url));
  var H = el('div', 'qrh'); H.appendChild(el('b', null, LXT('Poi, per averla come app:')));
  H.appendChild(el('p', null, ' iPhone: ' + LXT('Condividi → Aggiungi alla schermata Home')));
  H.appendChild(el('p', null, ' Android: ' + LXT('menu ⋮ → Aggiungi alla schermata Home'))); C.appendChild(H);
  var k = el('button', 'btn go', LXT('Fatto')); k.type = 'button'; k.style.marginTop = '12px'; k.onclick = function () { M.remove(); }; C.appendChild(k);
  document.body.appendChild(M);
}
(function () { var b = $('refQr'); if (b) b.onclick = function () { $('refM').classList.remove('open'); qrRecommend(); }; })();
