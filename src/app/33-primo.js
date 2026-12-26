// 👋 v411 · la prima volta: una schermata sola, un tocco e si vedono i posti. Il nome si chiede solo quando serve davvero: al primo link mandato (così chi lo riceve legge «Domenico ha scelto 3 posti»).
// La conferma dei 18 anni sta sotto il pulsante, con le condizioni. Chi arriva da un invito fa il percorso di sempre.
function nuovoOn() { return !navigator.webdriver || !!window.LX_NUOVO; } // le prove di sempre usano il percorso con il nome
function primoSemplice() {
  try { if (me || joinId || !firstRun() || !canCreateAny() || !nuovoOn()) return; } catch (e) { return; }
  var G = $('ageG'); if (G) G.remove(); $('setup').classList.add('nuovo'); var go = $('go'), p = el('p', 'eta'); go.textContent = LXT('Vediamo') + ' 👀';
  p.appendChild(document.createTextNode(LXT('Continuando confermi di avere almeno 18 anni.') + ' ')); var a = el('a', null, LXT('Condizioni d’uso')); a.href = 'termini.html'; a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); go.parentNode.insertBefore(p, go.nextSibling);
  go.addEventListener('click', function () { if (pastedId() || $('ic').value.trim()) { $('setup').classList.remove('nuovo'); return; } if (clean($('nm').value, 30)) return; $('nm').value = LXT('Io'); lsSet(LSG + 'age18', String(Date.now())); try { put('nomeda', 1); } catch (e) {} track('eta-ok'); track('ingresso-un-tocco'); }, true); // prima del click di sempre, che crea il cerchio
}
// il nome, quando serve: una riga e si va avanti
function nomePoi(poi) {
  if (!get('nomeda', 0) || !me || me.name !== LXT('Io')) { poi(); return; }
  var M = el('div', 'mod open'); M.id = 'nomeM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true'); var C = el('div', 'card'); M.appendChild(C);
  C.appendChild(el('h2', null, LXT('Chi lo manda?'))); C.appendChild(el('p', null, LXT('Il tuo nome compare solo a chi apre il link.')));
  var i = el('input'); i.id = 'nomeI'; i.maxLength = 30; i.placeholder = LXT('Il tuo nome'); i.setAttribute('aria-label', LXT('Il tuo nome')); i.autocomplete = 'given-name'; C.appendChild(i);
  var D = el('div', 'duo'), no = el('button', 'btn-o', LXT('Annulla')), si = el('button', 'btn go', LXT('Continua')); no.type = si.type = 'button'; D.style.marginTop = '14px'; no.onclick = function () { M.remove(); };
  si.onclick = function () { var n = clean(i.value, 30); if (!n) { i.focus(); return; } var old = me.name; me.name = n; put('me', me); put('nomeda', 0); renameIn(old, n); if (get('scelti', []).length) put('scelti', get('scelti', [])); M.remove(); try { status(); } catch (e) {} poi(); };
  i.onkeydown = function (e) { if (e.key === 'Enter') si.click(); }; D.appendChild(no); D.appendChild(si); C.appendChild(D); document.body.appendChild(M); try { i.focus(); } catch (e) {}
}
// «Invita» per chi è da solo: prima la strada più facile (mandare un posto), poi l'invito vero
function vdInvita() {
  var n = vdScelti().length; track('invita-scelta');
  sheet('💌 ' + LXT('Come iniziate?'), '', [
    n ? { t: '👍 ' + (n === 1 ? LXT('Manda il posto che hai scelto') : LXT('Manda i posti che hai scelto') + ' (' + n + ')'), f: vdManda } : { t: '👀 ' + LXT('Scegli un posto e mandaglielo'), f: function () { showPane('oggi'); oggiRender(); } },
    { t: '👥 ' + LXT('Fai entrare qualcuno in Reelta con te'), f: function () { nomePoi(function () { invite({ diretto: 1 }); }); } }]);
}
primoSemplice();
