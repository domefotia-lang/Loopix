/* 💌 la pagina di chi riceve il link: leggera, senza app, senza nome. La chiave è dopo il «#» e non arriva mai a nessun server. */
(function () {
  'use strict';
  var SRV = 'https://rvtxhsasngpqtojntpcn.supabase.co/functions/v1/', KEY = 'sb_publishable_gJzeHncdMVaGN2wvUAoTBA_TtnFhpC2', te = new TextEncoder(), S = document.getElementById('v');
  var L = (navigator.language || document.documentElement.lang || 'en').slice(0, 2).toLowerCase(); if (!/^(it|en|es)$/.test(L)) L = document.documentElement.lang || 'en'; document.documentElement.lang = L;
  var T = {
    chi: ['{n} ha scelto {k} posti', '{n} picked {k} places', '{n} ha elegido {k} sitios'], chi1: ['{n} ha trovato un posto', '{n} found a place', '{n} ha encontrado un sitio'], qualcuno: ['La tua persona', 'Your person', 'Tu persona'],
    sub: ['Tocca quello che ti piace: è deciso.', 'Tap the one you like: it’s decided.', 'Toca el que te gusta: decidido.'], sub1: ['Ti va? Un tocco ed è deciso.', 'Fancy it? One tap and it’s decided.', '¿Te apetece? Un toque y decidido.'],
    si: ['👍 Questo', '👍 This one', '👍 Este'], si1: ['👍 Sì, andiamo', '👍 Yes, let’s go', '👍 Sí, vamos'], mappa: ['Mappa', 'Map', 'Mapa'], no: ['Nessuno di questi', 'None of these', 'Ninguno de estos'], no1: ['Questo no', 'Not this one', 'Este no'],
    guarda: ['Guarda il video', 'Watch the video', 'Ver el vídeo'], ok: ['Deciso! 🎉', 'Decided! 🎉', '¡Decidido! 🎉'], oksub: ['{n} lo vede adesso su Reelta.', '{n} can see it on Reelta now.', '{n} ya lo ve en Reelta.'], quando: ['Quando ci andate?', 'When are you going?', '¿Cuándo vais?'],
    oggi: ['Oggi', 'Today', 'Hoy'], stasera: ['Stasera', 'Tonight', 'Esta noche'], domani: ['Domani', 'Tomorrow', 'Mañana'], altro: ['Un altro giorno', 'Another day', 'Otro día'], insieme: ['Lo decidiamo dopo', 'We’ll decide later', 'Lo decidimos luego'],
    apri: ['📍 Apri la mappa', '📍 Open the map', '📍 Abrir el mapa'], wa: ['💬 Dillo su WhatsApp', '💬 Tell them on WhatsApp', '💬 Díselo por WhatsApp'], wat: ['Ci sto! 🎉 {p}', 'I’m in! 🎉 {p}', '¡Me apunto! 🎉 {p}'], cambia: ['Cambia scelta', 'Change my pick', 'Cambiar'],
    tu: ['La prossima volta scegli tu', 'Next time, you pick', 'La próxima vez eliges tú'], tus: ['Entra con {n}: le proposte arrivano a tutti e due. Gratis, senza account.', 'Join {n}: you both get the suggestions. Free, no account.', 'Entra con {n}: las propuestas os llegan a los dos. Gratis, sin cuenta.'], tug: ['Entra in Reelta', 'Join on Reelta', 'Entrar en Reelta'],
    nos: ['Va bene, gliel’ho detto 👌', 'No problem, I told them 👌', 'Vale, se lo he dicho 👌'], nop: ['{n} può mandartene altri. Oppure scegli tu:', '{n} can send you others. Or you pick:', '{n} puede mandarte otros. O eliges tú:'], nob: ['Guarda le proposte di oggi', 'See today’s picks', 'Ver las propuestas de hoy'],
    torna: ['Torna ai posti', 'Back to the places', 'Volver a los sitios'],
    via: ['Questo link non vale più', 'This link has expired', 'Este enlace ya no vale'], vias: ['I link durano 14 giorni. Chiedi di mandartelo di nuovo.', 'Links last 14 days. Ask them to send it again.', 'Los enlaces duran 14 días. Pide que te lo reenvíen.'],
    rete: ['Non riesco a collegarmi', 'I can’t connect', 'No consigo conectar'], retes: ['Controlla la connessione e riprova.', 'Check your connection and try again.', 'Comprueba la conexión e inténtalo de nuevo.'], ripr: ['Riprova', 'Try again', 'Reintentar'],
    mio: ['Questo è il tuo link', 'This is your own link', 'Este es tu enlace'], mios: ['Mandalo alla tua persona: qui sceglie lei.', 'Send it to your person: they choose here.', 'Mándalo a tu persona: aquí elige ella.'], app: ['Apri Reelta', 'Open Reelta', 'Abrir Reelta'],
    err: ['Non è partita: riprova.', 'It didn’t go through: try again.', 'No se ha enviado: inténtalo otra vez.'], gratis: ['Gratis', 'Free', 'Gratis'], ind: ['indicativo', 'approx.', 'aprox.'],
    pie: ['Niente da scaricare, niente account. Per maggiorenni.', 'Nothing to download, no account. For over-18s.', 'Nada que descargar, sin cuenta. Para mayores de edad.'], tyt: ['Termini di YouTube', 'YouTube Terms', 'Términos de YouTube']
  };
  function t(k, o) { var s = T[k][{ it: 0, en: 1, es: 2 }[L]]; Object.keys(o || {}).forEach(function (x) { s = s.split('{' + x + '}').join(o[x]); }); return s; }
  function el(n, c, x) { var e = document.createElement(n); if (c) e.className = c; if (x !== undefined && x !== null) e.textContent = x; return e; }
  function enc(b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(x) { x = String(x).replace(/-/g, '+').replace(/_/g, '/'); while (x.length % 4) x += '='; return Uint8Array.from(atob(x), function (c) { return c.charCodeAt(0); }); }
  function box(d) { return crypto.subtle.digest('SHA-256', te.encode('reelta-box:' + s + ':' + d)).then(enc); }
  var kk; function key() { return kk || (kk = crypto.subtle.importKey('raw', te.encode(s), 'HKDF', false, ['deriveKey']).then(function (k) { return crypto.subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('reelta-relay-v1'), info: te.encode('msg') }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); })); }
  function seal(o) { var iv = crypto.getRandomValues(new Uint8Array(12)); return key().then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, te.encode(JSON.stringify(o))); }).then(function (c) { return enc(iv) + '.' + enc(c); }); }
  function open(p) { var q = String(p).split('.'); return key().then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: dec(q[0]) }, k, dec(q[1])); }).then(function (b) { return JSON.parse(new TextDecoder().decode(b)); }); }
  function call(b) { var a = new AbortController(), h = setTimeout(function () { a.abort(); }, 12000); return fetch(SRV + 'relay', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify(b), signal: a.signal }).then(function (r) { clearTimeout(h); if (!r.ok) throw new Error('srv'); return r.json(); }, function (e) { clearTimeout(h); throw e; }); }
  function leggi(d) { return box(d).then(function (b) { return call({ a: 'get', box: b, after: 0 }); }).then(function (r) { if (!r || r.error) throw new Error('get'); return Promise.all((r.items || []).map(function (x) { return open(x.payload).catch(function () { return null; }); })); }).then(function (L) { return L.filter(function (x) { return x && typeof x === 'object'; }); }); }
  function manda(m, avv) { m.at = Date.now(); return Promise.all([box('r'), seal(m)]).then(function (v) { return call({ a: 'put', box: v[0], sender: v[0].slice(0, 16), payload: v[1], notify: !!avv }); }).then(function (r) { if (!r || r.error) throw new Error('put'); }); }
  function conta(e) { try { if (/^(localhost|127\.)/.test(location.hostname)) return; new Image().src = 'https://loopix.goatcounter.com/count?p=' + encodeURIComponent('evento/' + e) + '&t=' + e + '&e=true&rnd=' + Math.random().toString(36).slice(2, 8); } catch (x) {} } // solo un numero: nessun nome, nessun posto
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function giorno(w) { return new Date(w + 'T12:00:00').toLocaleDateString({ it: 'it-IT', en: 'en-GB', es: 'es-ES' }[L], { weekday: 'long', day: 'numeric', month: 'long' }); }
  function cl(x, n) { return String(x === undefined || x === null ? '' : x).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n); }
  var s = (/^#(v[\w-]{20,40})$/.exec(location.hash) || [])[1] || '', D = null, fatto = null, base = location.href.replace(/[^\/]*([?#].*)?$/, '');
  function pulisci() { S.textContent = ''; window.scrollTo(0, 0); }
  function btn(x, c, f) { var b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; }
  function lnk(x, c, h, f) { var a = el('a', c, x); a.href = h; if (!/^\.|^#/.test(h) && h.indexOf(base) !== 0) { a.target = '_blank'; a.rel = 'noopener'; } if (f) a.onclick = f; return a; }
  function testa(a, b) { S.appendChild(el('h1', '', a)); if (b) S.appendChild(el('p', 'sub', b)); }
  function maps(p) { var q = [p.n, p.a, D.c || 'London'].filter(Boolean).join(', '); return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q) + (p.g ? '&query_place_id=' + encodeURIComponent(p.g) : ''); }
  function foto(p) { // la copertina di YouTube, senza niente sopra tranne il tasto; il tocco fa partire il video nel lettore di YouTube
    if (!p.y) return null; var F = el('div', 'foto'), im = el('img'), R = [p.f >= 1 && p.f <= 3 ? 'oar' + p.f : 'oardefault', 'oar2', 'maxresdefault', 'hqdefault'], via = function () { if (R.length) im.src = 'https://i.ytimg.com/vi/' + p.y + '/' + R.shift() + '.jpg'; };
    im.alt = ''; im.onerror = via; im.onload = function () { if (im.naturalWidth < 200) via(); }; via(); F.appendChild(im);
    var b = btn('', 'play', function () { conta('v-video'); document.querySelectorAll('.foto iframe').forEach(function (x) { var P = x.parentNode; x.remove(); P.classList.remove('va'); }); var f = el('iframe'); f.src = 'https://www.youtube.com/embed/' + p.y + '?autoplay=1&playsinline=1&rel=0' + (/iphone|ipad|ipod/i.test(navigator.userAgent) ? '&mute=1' : ''); f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.title = p.n; F.classList.add('va'); F.appendChild(f); });
    b.setAttribute('aria-label', t('guarda') + ': ' + p.n); b.appendChild(el('i')); F.appendChild(b); return F;
  }
  function dati(p) { var B = el('div', 'dati'); B.appendChild(el('h2', '', p.n)); var ty = L === 'it' ? p.t : (p.te || ''), pr = /^gratis$/i.test(p.p) ? t('gratis') : p.p ? p.p + ' ' + t('ind') : '', m = [p.a, ty, pr].filter(Boolean).join(' · '); if (m) B.appendChild(el('p', 'meta', m)); if (p.y) B.appendChild(el('p', 'yt', '▶ YouTube' + (p.c ? ' · ' + p.c : ''))); return B; }
  function posti() {
    pulisci(); var uno = D.P.length === 1, n = D.n || t('qualcuno'); testa(t(uno ? 'chi1' : 'chi', { n: n, k: D.P.length }), t(uno ? 'sub1' : 'sub'));
    D.P.forEach(function (p) { var C = el('article', 'c'), f = foto(p); if (f) C.appendChild(f); C.appendChild(dati(p)); var R = el('div', 'r'); R.appendChild(lnk('📍 ' + t('mappa'), 'b', maps(p))); R.appendChild(btn(t(uno ? 'si1' : 'si'), 'b si', function () { scelgo(p, this); })); C.appendChild(R); S.appendChild(C); });
    S.appendChild(btn(t(uno ? 'no1' : 'no'), 'no', function () { var b = this; b.disabled = true; manda({ t: 'no' }, true).then(function () { conta('v-no'); nessuno(); }, function () { b.disabled = false; errore(b); }); }));
  }
  function errore(b) { var e = document.getElementById('err'); if (e) e.remove(); e = el('p', 'err', t('err')); e.id = 'err'; e.setAttribute('role', 'alert'); b.parentNode.insertBefore(e, b.nextSibling); }
  function scelgo(p, b) { document.querySelectorAll('button.si').forEach(function (x) { x.disabled = true; }); b.classList.add('att'); manda({ t: 'si', id: p.i }, true).then(function () { conta('v-si'); fatto = { id: p.i, w: '' }; deciso(true); try { navigator.vibrate && navigator.vibrate(20); } catch (e) {} }, function () { document.querySelectorAll('button.si').forEach(function (x) { x.disabled = false; }); b.classList.remove('att'); errore(b.parentNode); }); }
  function deciso(ora) {
    var p = D.P.filter(function (x) { return x.i === fatto.id; })[0]; if (!p) return posti(); pulisci(); var n = D.n || t('qualcuno'); testa(t('ok'), t('oksub', { n: n }));
    var C = el('article', 'c'), f = foto(p); if (f) C.appendChild(f); C.appendChild(dati(p)); S.appendChild(C);
    var Q = el('div', 'q'), segna = function (w, b) { b.disabled = true; manda({ t: 'si', id: p.i, w: w }).then(function () { fatto.w = w; deciso(); }, function () { b.disabled = false; errore(Q); }); };
    if (fatto.w) Q.appendChild(el('p', 'giorno', '📅 ' + giorno(fatto.w)));
    else { Q.appendChild(el('h3', '', t('quando'))); var R = el('div', 'chips'), o = new Date(), G = [[t(o.getHours() >= 15 ? 'stasera' : 'oggi'), 0], [t('domani'), 1]]; [6, 0].forEach(function (g) { var k = (g - o.getDay() + 7) % 7; if (k > 1) G.push([null, k]); }); G.sort(function (a, b) { return a[1] - b[1]; });
      G.forEach(function (g) { var d = new Date(); d.setDate(d.getDate() + g[1]); if (d.getMonth() === 11 && (d.getDate() === 25 || d.getDate() === 26)) return; R.appendChild(btn(g[0] || d.toLocaleDateString({ it: 'it-IT', en: 'en-GB', es: 'es-ES' }[L], { weekday: 'long', day: 'numeric' }), 'chip', function () { segna(iso(d), this); })); });
      var lab = el('label', 'chip alt', t('altro')), i = el('input'); i.type = 'date'; i.min = iso(new Date()); i.setAttribute('aria-label', t('altro')); i.onchange = function () { if (i.value >= i.min) segna(i.value, i); }; lab.appendChild(i); R.appendChild(lab); Q.appendChild(R); }
    S.appendChild(Q); S.appendChild(lnk(t('apri'), 'b largo', maps(p)));
    S.appendChild(lnk(t('wa'), 'b largo wa', 'https://wa.me/?text=' + encodeURIComponent(t('wat', { p: p.n }) + (fatto.w ? ' · ' + giorno(fatto.w) : '')), function () { conta('v-whatsapp'); }));
    if (!fatto.w && D.P.length > 1) S.appendChild(btn(t('cambia'), 'no', posti));
    entra(n); if (ora) { S.classList.remove('pop'); void S.offsetWidth; S.classList.add('pop'); }
  }
  function entra(n) { var E = el('div', 'entra'); E.appendChild(el('h3', '', t('tu'))); E.appendChild(el('p', '', t('tus', { n: n }))); var u = D.j && D.at && Date.now() - D.at < 23 * 36e5 ? D.j : base; E.appendChild(lnk(t('tug'), 'b si largo', u, function () { conta('v-entra'); })); S.appendChild(E); }
  function nessuno() { pulisci(); var n = D.n || t('qualcuno'); testa(t('nos'), t('nop', { n: n })); S.appendChild(lnk(t('nob'), 'b si largo', base, function () { conta('v-entra'); })); S.appendChild(btn(t('torna'), 'no', posti)); }
  function vuoto(a, b, f, g) { pulisci(); testa(t(a), t(b)); if (f) S.appendChild(btn(t(f), 'b si largo', g)); else S.appendChild(lnk(t('app'), 'b si largo', base)); }
  function parti() {
    if (!s || !window.crypto || !crypto.subtle) return vuoto('via', 'vias');
    try { if (JSON.parse(localStorage.getItem('reelta-miei') || '[]').indexOf(s.slice(0, 10)) >= 0) return vuoto('mio', 'mios'); } catch (e) {}
    Promise.all([leggi('i'), leggi('r')]).then(function (X) {
      var m = X[0].filter(function (x) { return x.t === 'scelte' && Array.isArray(x.P); })[0]; if (!m) return vuoto('via', 'vias');
      D = { n: cl(m.n, 24), c: cl(m.c, 40).replace(/^Londra$/, 'London'), at: +m.at || 0, j: typeof m.j === 'string' && m.j.indexOf(location.origin + '/') === 0 && /#j=[\w-]{8,100}/.test(m.j) ? m.j : '', P: m.P.slice(0, 5).map(function (p) { return { i: cl(p.i, 40), y: /^[\w-]{11}$/.test(p.y || '') ? p.y : '', f: +p.f || 0, n: cl(p.n, 60), a: cl(p.a, 40), t: cl(p.t, 30), te: cl(p.te, 30), p: cl(p.p, 12), g: /^[\w-]{10,130}$/.test(p.g || '') ? p.g : '', c: cl(p.c, 40) }; }).filter(function (p) { return p.i && p.n; }) };
      if (!D.P.length) return vuoto('via', 'vias'); conta('v-apre');
      X[1].concat(X[0].filter(function (x) { return x.t === 'w'; })).sort(function (a, b) { return (+a.at || 0) - (+b.at || 0); }).forEach(function (x) { if (x.t === 'si' && D.P.some(function (p) { return p.i === x.id; })) fatto = { id: x.id, w: /^\d{4}-\d\d-\d\d$/.test(x.w || '') ? x.w : '' }; else if (x.t === 'w' && fatto && fatto.id === x.id) fatto.w = /^\d{4}-\d\d-\d\d$/.test(x.w || '') ? x.w : ''; });
      if (fatto) deciso(); else posti();
    }).catch(function () { vuoto('rete', 'retes', 'ripr', function () { pulisci(); S.appendChild(el('div', 'giro')); parti(); }); });
  }
  document.getElementById('pie').textContent = t('pie'); document.getElementById('tyt').textContent = t('tyt'); window.addEventListener('hashchange', function () { location.reload(); }); parti();
})();
