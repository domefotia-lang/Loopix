/* Reelta Vault: i dati di questa app restano separati da quelli di Reelta, anche sullo stesso sito */
(function () { window.LX_APP = 'vault'; window.LX_IDBNS = 'vault'; try { document.documentElement.classList.add('vault'); } catch (e) {}
  var P = Storage.prototype, X = 'rv~', g = P.getItem, s = P.setItem, r = P.removeItem, k = P.key, L = Object.getOwnPropertyDescriptor(P, 'length');
  function own(st) { var o = []; for (var i = 0; i < L.get.call(st); i++) { var kk = k.call(st, i); if (kk && kk.indexOf(X) === 0) o.push(kk); } return o; }
  P.getItem = function (a) { return g.call(this, X + a); };
  P.setItem = function (a, b) { return s.call(this, X + a, b); };
  P.removeItem = function (a) { return r.call(this, X + a); };
  P.key = function (i) { var o = own(this); return o[i] != null ? o[i].slice(X.length) : null; };
  P.clear = function () { var st = this; own(st).forEach(function (x) { r.call(st, x); }); };
  Object.defineProperty(P, 'length', { configurable: true, get: function () { return own(this).length; } });
})();
