/* 🪣 v346 · Il curatore (solo sviluppatore): i Reel di Instagram e TikTok scelti a mano entrano nelle proposte di «Oggi».
   Si tiene solo il link (il video resta su Instagram/TikTok). Il server legge il testo pubblico del Reel (oEmbed) e Gemini propone
   nome, zona e tipo: tu tocchi «✓ Giusto». Funziona sia incollando il link sia con Condividi → Reelta.
   Il server accetta solo telefoni con la chiave sviluppatore firmata: gli altri non vedono niente e non possono scrivere. */
var CURA_RX = /^https:\/\/((www\.)?instagram\.com\/(reels?|p|tv)\/[\w-]{5,40}|(www\.|m\.)?tiktok\.com\/@[\w.-]{1,40}\/video\/\d{8,25}|(vm|vt)\.tiktok\.com\/[\w-]{4,20}|(www\.)?tiktok\.com\/t\/[\w-]{4,20})/;
function curaOk(u) { return CURA_RX.test(String(u || '')); }
function curaOn() { return !!isDev && srvOn() && !window.LX_CURA_OFF; }
var CURA_K = [['cibo', '🍽️', 'Mangiare'], ['drink', '🍸', 'Bere'], ['fare', '🎭', 'Fare']];
// il foglio: prima «Tito legge il Reel…», poi i campi già riempiti. Un tocco su «✓ Giusto» e il Reel è nel serbatoio.
function curaOpen(u, after) {
  var B = $('actB'); $('actT').textContent = '🪣 ' + LXT('Metti nel serbatoio'); $('actP').textContent = u.replace(/^https:\/\/(www\.)?/, '').slice(0, 52);
  B.textContent = ''; B.appendChild(titoLine(LXT('Leggo il Reel e cerco il posto…'), true, 'trip'));
  $('actX').onclick = function () { $('actM').classList.remove('open'); if (after) after(false); }; $('actM').classList.add('open');
  mbCall({ a: 'cura-leggi', u: u, dev: get('dev', '') }, 25000).then(function (x) {
    if (!$('actM').classList.contains('open')) return;
    if (!x || x.error) { B.textContent = ''; B.appendChild(el('p', 'curerr', x && x.error ? LXT(x.error) : LXT('Il server non risponde adesso. Riprova tra poco.'))); return; }
    curaForm(x, after); track('cura-leggi' + (x.sure ? '-sicuro' : '-chiede'));
  }).catch(function () { if ($('actM').classList.contains('open')) { B.textContent = ''; B.appendChild(el('p', 'curerr', LXT('Il server non risponde adesso. Riprova tra poco.'))); } });
}
function curaForm(x, after) {
  var B = $('actB'); B.textContent = ''; var F = el('div', 'cura'); F.id = 'curaF';
  if (x.gia) F.appendChild(el('p', 'curgia', '✓ ' + LXT('È già nel serbatoio: se salvi, lo aggiorni.')));
  F.appendChild(el('p', 'curmsg', x.sure ? '✨ ' + LXT('Ho capito così: controlla e tocca ✓') : '✍️ ' + LXT('Non sono sicuro del posto: scrivilo tu (bastano nome e tipo).')));
  var fld = function (id, ph, v, max) { var i = el('input'); i.type = 'text'; i.id = id; i.maxLength = max; i.placeholder = LXT(ph); i.value = v || ''; i.setAttribute('aria-label', LXT(ph)); F.appendChild(i); return i; };
  var n = fld('curN', 'Nome del posto (es. Bar Termini)', x.n, 60), a = fld('curA', 'Zona (es. Soho)', x.a, 40), ty = fld('curTy', 'Che cos’è (es. Cocktail bar)', x.ty, 30);
  var k = x.k || '', kr = el('div', 'curk'); kr.setAttribute('role', 'radiogroup');
  CURA_K.forEach(function (c) { var b = el('button', 'chip', c[1] + ' ' + LXT(c[2])); b.type = 'button'; b.dataset.k = c[0]; b.setAttribute('aria-pressed', String(k === c[0])); b.onclick = function () { k = c[0]; kr.querySelectorAll('button').forEach(function (z) { z.setAttribute('aria-pressed', String(z === b)); }); }; kr.appendChild(b); });
  F.appendChild(kr);
  var wd = !!x.wd, wb = el('button', 'chip curwd'); wb.type = 'button'; wb.id = 'curWd'; var paint = function () { wb.textContent = wd ? '🤪 ' + LXT('Tito osa (insolito)') : '📋 ' + LXT('Tity consiglia (sicuro)'); wb.setAttribute('aria-pressed', String(wd)); }; paint(); wb.onclick = function () { wd = !wd; paint(); }; F.appendChild(wb);
  var msg = el('p', 'curerr'); F.appendChild(msg);
  var go = el('button', 'btn wide', '✓ ' + LXT('Giusto, mettilo nel serbatoio')); go.id = 'curGo'; go.type = 'button'; go.style.marginTop = '10px';
  go.onclick = function () {
    if (!n.value.trim() || !k) { msg.textContent = LXT('Servono il nome del posto e il tipo (Mangiare, Bere o Fare).'); return; }
    go.disabled = true; go.textContent = '⏳ ' + LXT('Salvo…');
    mbCall({ a: 'cura-salva', u: x.u, dev: get('dev', ''), n: n.value.trim(), a2: a.value.trim(), ty: ty.value.trim(), p: x.p || '', k: k, wd: wd, ch: x.ch || '', t: x.t || '' }, 15000).then(function (r) {
      if (!r || !r.ok) { go.disabled = false; go.textContent = '✓ ' + LXT('Giusto, mettilo nel serbatoio'); msg.textContent = r && r.error ? LXT(r.error) : LXT('Non salvato: riprova.'); return; }
      $('actM').classList.remove('open'); try { localStorage.removeItem(LSG + 'pool'); } catch (e) {} // la prossima volta Oggi lo vede subito
      try { bkToast('🪣 ' + LXT('Nel serbatoio') + ': ' + n.value.trim()); } catch (e) { $('mh').textContent = '🪣 ' + n.value.trim(); }
      track('cura-salva'); if (after) after(true);
    }).catch(function () { go.disabled = false; go.textContent = '✓ ' + LXT('Giusto, mettilo nel serbatoio'); msg.textContent = LXT('Non salvato: riprova.'); });
  };
  F.appendChild(go);
  if (x.gia) { var rm = el('button', 'btn-o wide danger', '🗑️ ' + LXT('Togli dal serbatoio')); rm.type = 'button'; rm.style.marginTop = '8px'; rm.onclick = function () { mbCall({ a: 'cura-togli', u: x.u, dev: get('dev', '') }, 15000).then(function () { $('actM').classList.remove('open'); try { localStorage.removeItem(LSG + 'pool'); bkToast('🗑️ ' + LXT('Tolto dal serbatoio')); } catch (e) {} track('cura-togli'); }); }; F.appendChild(rm); }
  B.appendChild(F); if (!x.sure) setTimeout(function () { try { n.focus(); } catch (e) {} }, 80);
}
// Incolla e Condividi → Reelta passano da postAll: per lo sviluppatore, con un solo Reel di Instagram/TikTok, prima si chiede dove va
(function () {
  var pa = postAll;
  postAll = function (t, c) {
    if (!postAll.skip && curaOn()) {
      var L = []; try { L = links(t); } catch (e) {}
      if (L.length === 1 && curaOk(L[0])) {
        var u = L[0];
        sheet('🪣 ' + LXT('Dove va questo Reel?'), LXT('Solo tu vedi questa domanda (modalità sviluppatore).'), [
          { t: '🪣 ' + LXT('Solo nel serbatoio di Oggi'), f: function () { curaOpen(u); } },
          { t: '🪣 + 💞 ' + LXT('Nel serbatoio e alla tua persona'), f: function () { curaOpen(u, function (ok) { postAll.skip = 1; try { pa(t, c); } finally { postAll.skip = 0; } }); } },
          { t: '💞 ' + LXT('Solo alla tua persona'), f: function () { postAll.skip = 1; try { pa(t, c); } finally { postAll.skip = 0; } } }
        ]);
        return 0;
      }
    }
    return pa(t, c);
  };
})();
// 👎 v348 · «Non ispira» (solo sviluppatore): nel lettore delle proposte, un tocco e il video sparisce dal serbatoio per tutti (e non torna)
function curaNoId(o) { var m = o && /^yt-(.+)$/.exec(o.k || ''); return m ? m[1] : ''; }
(function () {
  var va = ideaViewAt;
  ideaViewAt = function (i) {
    var r = va.apply(this, arguments), top = document.querySelector('#ideaV .ivtop'); if (!top) return r;
    var b = $('ivNo'), o = IV.list[IV.i], id = curaOn() ? curaNoId(o) : '';
    if (!id) { if (b) b.hidden = true; return r; }
    if (!b) { b = el('button', 'ivno', '👎'); b.id = 'ivNo'; b.type = 'button'; b.setAttribute('aria-label', LXT('Non ispira: togli per tutti')); top.insertBefore(b, $('ivSv')); }
    b.hidden = false; b.disabled = false;
    b.onclick = function () {
      var oo = IV.list[IV.i], vid = curaNoId(oo); if (!vid) return; b.disabled = true;
      mbCall({ a: 'cura-no', id: vid, dev: get('dev', '') }, 15000).then(function (x) {
        if (!x || !x.ok) { b.disabled = false; try { bkToast(LXT('Non tolto: riprova.')); } catch (e) {} return; }
        try { localStorage.removeItem(LSG + 'pool'); var S = ogS(); if (S.data) S.data.all = S.data.all.filter(function (v) { return v.id !== vid; }); } catch (e) {}
        try { bkToast('👎 ' + LXT('Tolto per tutti')); } catch (e) {} track('cura-no');
        IV.list.splice(IV.i, 1); if (!IV.list.length) { ideaViewClose(); try { oggiRender(); } catch (e) {} return; }
        ideaViewAt(Math.min(IV.i, IV.list.length - 1)); try { oggiRender(); } catch (e) {}
      }).catch(function () { b.disabled = false; });
    };
    return r;
  };
})();
