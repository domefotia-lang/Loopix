/* 🗳️ Pilot di Londra · candidati da approvare (solo telefono sviluppatore).
   1. I posti arrivano da OpenStreetMap (© OpenStreetMap contributors, licenza ODbL): nome, tipo, zona, indirizzo, orari se ci sono.
      Si chiede solo dal telefono sviluppatore e solo quando si apre questa schermata.
   2. Per ogni posto, un video con la funzione «pack» che esiste già (cache condivisa 30 giorni, video che non nomina il posto = scartato).
      Si cercano pochi video alla volta: la quota YouTube è di tutti (90 ricerche al giorno).
   3. Domenico decide con un tocco: ✅ posto + video, 📍 solo il posto (video sbagliato), ⏭️ dopo, ❌ no. Le scelte restano su questo telefono.
   4. «Esporta» copia il file delle schede approvate: diventa lo starter pack di ?pilot=london (file statico, nessun server). */
var PL_ZONE = [ // 8 macro-zone: [nome, lat, lon, raggio in metri]
  ['Soho e St James’s', 51.5115, -0.1365, 1200], ['South Bank e Borough', 51.5055, -0.0910, 1300], ['Shoreditch e East', 51.5245, -0.0755, 1400], ['King’s Cross e Angel', 51.5355, -0.1210, 1400],
  ['Notting Hill e West', 51.5115, -0.1995, 1300], ['South Kensington e Chelsea', 51.4945, -0.1720, 1400], ['Greenwich', 51.4810, -0.0060, 1500], ['Battersea e fiume', 51.4820, -0.1445, 1300]
];
var PL_MAX = 48, PL_VID_GIORNO = 30, PLK = 'pilotCur', PL_ERR = false;
function plGet() { try { return JSON.parse(localStorage.getItem(LSG + PLK) || 'null') || { c: [], d: {} }; } catch (e) { return { c: [], d: {} }; } }
function plSet(s) { try { localStorage.setItem(LSG + PLK, JSON.stringify(s)); } catch (e) {} }
function plKind(t) { // tipo OpenStreetMap → tipo Reelta (fisso, niente AI)
  var a = t.amenity, tu = t.tourism, le = t.leisure;
  if (a === 'restaurant') return 'cibo'; if (a === 'cafe') return 'caffè'; if (a === 'bar' || a === 'pub') return 'bere';
  if (tu === 'museum' || tu === 'gallery' || a === 'theatre' || a === 'cinema' || a === 'arts_centre') return 'cultura';
  if (le === 'park' || le === 'garden' || tu === 'viewpoint' || a === 'marketplace') return 'aperto';
  if (le === 'amusement_arcade') return 'gioco';
  if (tu === 'attraction') return 'attrazione'; return 'altro';
}
var PL_CU = { italian: 'italiana', indian: 'indiana', japanese: 'giapponese', chinese: 'cinese', french: 'francese', british: 'britannica', thai: 'thailandese', turkish: 'turca', mexican: 'messicana', spanish: 'spagnola', greek: 'greca', korean: 'coreana', vietnamese: 'vietnamita', lebanese: 'libanese', seafood: 'di pesce', vegan: 'vegana', vegetarian: 'vegetariana', steak_house: 'da steakhouse', regional: 'regionale', asian: 'asiatica', middle_eastern: 'mediorientale', peruvian: 'peruviana', portuguese: 'portoghese', american: 'americana' };
function plSera(oh) { var h = String(oh || '').match(/-\s*(\d\d):\d\d/g); if (/dusk|sunset/i.test(oh)) return false; if (!h) return true; return h.some(function (x) { return +x.replace(/\D/g, '').slice(0, 2) >= 18 || +x.replace(/\D/g, '').slice(0, 2) < 5; }); }
function plTag(k, c) { // bozza da confermare: momento dal tipo e dagli orari; «Gratis» solo se OpenStreetMap lo dice; gli altri prezzi non si inventano
  c = c || {}; var ty = c.ty || '';
  var mom = { cibo: 'Ogni giorno · Sera', 'caffè': 'Weekend · Giorno', bere: 'Venerdì · Sera', gioco: 'Sabato · Sera' }[k] || (/^(theatre|cinema)$/.test(ty) ? 'Sabato · Sera' : 'Weekend · Giorno');
  if (/Sera/.test(mom) && c.oh && !plSera(c.oh)) mom = 'Weekend · Giorno';
  var bud = c.fee === 'no' ? 'Gratis' : ''; // «Gratis» solo se OpenStreetMap lo dice (fee=no): niente prezzi dedotti
  return { dentro: k !== 'aperto', bimbi: k === 'cultura' || k === 'aperto' || k === 'attrazione' || k === 'gioco', mom: mom, bud: bud };
}
function plBozza(c) { // «perché» in bozza, solo da quello che dicono i tag (max 12 parole): Domenico lo conferma o lo riscrive
  var z = 'a ' + String(c.z || 'Londra').split(' e ')[0], ty = c.ty || '', cu = String(c.cu || '').split(',')[0].trim(), free = c.fee === 'no';
  var t = c.k === 'cibo' ? (cu ? 'Cucina ' + (PL_CU[cu] || cu.replace(/_/g, ' ')) + ' ' + z : 'Ristorante da provare ' + z)
    : c.k === 'caffè' ? 'Caffè per una pausa tranquilla ' + z
    : c.k === 'bere' ? (ty === 'pub' ? 'Pub per una pinta ' + z : 'Bar per un drink ' + z)
    : c.k === 'gioco' ? 'Sala giochi per una serata diversa ' + z
    : c.k === 'attrazione' ? 'Da vedere almeno una volta ' + z
    : ty === 'museum' ? (free ? 'Museo a ingresso gratuito ' + z : 'Museo da scoprire ' + z)
    : ty === 'gallery' ? (free ? 'Galleria d’arte gratuita ' + z : 'Galleria d’arte ' + z)
    : ty === 'theatre' ? 'Uno spettacolo a teatro ' + z : ty === 'cinema' ? 'Un film al cinema ' + z : ty === 'arts_centre' ? 'Centro d’arte con eventi ' + z
    : ty === 'park' ? 'Passeggiata nel verde ' + z : ty === 'garden' ? 'Giardino da scoprire ' + z : ty === 'viewpoint' ? 'Vista su Londra ' + z : ty === 'marketplace' ? 'Mercato da girare con calma ' + z : 'Da provare ' + z;
  return plWhy(t);
}
var PL_MOM = ['Venerdì · Sera', 'Sabato · Sera', 'Weekend · Giorno', 'Ogni giorno · Pranzo', 'Ogni giorno · Sera'], PL_BUD = ['Gratis', '£15–25', '£25–40', '£40+'];
function plWhy(t) { return String(t || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).slice(0, 12).join(' '); } // massimo 12 parole
function plZoneOf(lat, lon) { var b = null, bd = 1e9; PL_ZONE.forEach(function (z) { var d = (Math.pow(z[1] - lat, 2) + Math.pow((z[2] - lon) * 0.62, 2)) / Math.pow(z[3], 2); if (d < bd) { bd = d; b = z[0]; } }); return b; }
var PL_OSM = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']; // se il server principale è sovraccarico (502/504) si prova lo specchio
function plQuery(z) { // una richiesta leggera per zona (una sola enorme per tutta Londra il server la rifiutava: errore 502)
  var ar = '(around:' + z[3] + ',' + z[1] + ',' + z[2] + ')', nb = '["name"][!"brand"]';
  return '[out:json][timeout:25];(' + ['nwr' + nb + '["amenity"="restaurant"]["cuisine"]["website"]', 'nwr' + nb + '["amenity"~"^(bar|pub)$"]["website"]', 'nwr' + nb + '["amenity"="cafe"]["website"]',
    'nwr' + nb + '["amenity"~"^(restaurant|bar|pub|cafe)$"]["wikidata"]', 'nwr' + nb + '["tourism"~"^(museum|gallery)$"]', 'nwr' + nb + '["amenity"~"^(theatre|cinema|arts_centre)$"]["website"]',
    'nwr' + nb + '["leisure"~"^(park|garden)$"]["wikidata"]', 'nwr' + nb + '["tourism"="viewpoint"]["wikidata"]', 'nwr' + nb + '["amenity"="marketplace"]["wikidata"]', 'nwr' + nb + '["leisure"="amusement_arcade"]["website"]'].map(function (x) { return x + ar + ';'; }).join('') + ');out center tags 120;';
}
function plOsm(q, k) { // prova il server principale, poi lo specchio
  k = k || 0; if (k >= PL_OSM.length) return Promise.reject(new Error('osm'));
  return fetch(PL_OSM[k], { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
    .then(function (r) { if (!r.ok) throw new Error('osm ' + r.status); return r.json(); })
    .catch(function () { return plOsm(q, k + 1); });
}
function plFetch(prog) { // zona per zona: se una zona non risponde, le altre arrivano lo stesso
  var all = [], ko = 0, i = 0, rip = [];
  var next = function () {
    if (i >= PL_ZONE.length) return Promise.resolve();
    var z = PL_ZONE[i++]; prog && prog(i, PL_ZONE.length, z[0]);
    return plOsm(plQuery(z)).then(function (j) { all = all.concat(j.elements || []); }, function () { rip.push(z); }).then(next);
  };
  var giro2 = function () { // le zone che non hanno risposto si riprovano da sole una volta, dopo una pausa
    if (!rip.length) return Promise.resolve(); var zz = rip; rip = [];
    return new Promise(function (ok) { setTimeout(ok, 2500); }).then(function () {
      return zz.reduce(function (p, z, n) { return p.then(function () { prog && prog(n + 1, zz.length, z[0] + ' · secondo tentativo'); return plOsm(plQuery(z)).then(function (j) { all = all.concat(j.elements || []); }, function () { ko++; }); }); }, Promise.resolve());
    });
  };
  return next().then(giro2).then(function () {
    if (!all.length) throw new Error(ko ? 'osm non risponde' : 'nessun posto');
    var seen = {}, per = {}, out = [];
    all.map(function (e) {
      var t = e.tags || {}, lat = e.lat || (e.center && e.center.lat), lon = e.lon || (e.center && e.center.lon), k = plKind(t);
      var sc = (t.wikidata ? 3 : 0) + (t.website || t['contact:website'] ? 1 : 0) + (t.opening_hours ? 1 : 0) + (t.cuisine ? 0.5 : 0) + (k === 'altro' ? -5 : 0);
      return { id: 'osm:' + e.type + '/' + e.id, n: String(t.name || '').slice(0, 60), k: k, z: lat ? plZoneOf(lat, lon) : '', lat: lat ? Math.round(lat * 1e5) / 1e5 : 0, lon: lon ? Math.round(lon * 1e5) / 1e5 : 0,
        a: [t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' ').slice(0, 60), oh: String(t.opening_hours || '').slice(0, 120), w: String(t.website || t['contact:website'] || '').slice(0, 200), cu: String(t.cuisine || '').replace(/;/g, ', ').slice(0, 40), fee: String(t.fee || '').slice(0, 10), ty: String(t.amenity || t.tourism || t.leisure || '').slice(0, 20), sc: sc };
    }).filter(function (c) { return c.n && c.lat && c.k !== 'altro'; })
      .sort(function (a, b) { return b.sc - a.sc; })
      .forEach(function (c) { // varietà: per ogni zona al massimo 2 dello stesso tipo e 6 in tutto
        var nk = c.n.toLowerCase().replace(/[^a-z0-9]/g, ''); if (seen[nk]) return; var pz = per[c.z] = per[c.z] || { tot: 0 };
        if (pz.tot >= 6 || (pz[c.k] || 0) >= 2) return; seen[nk] = 1; pz.tot++; pz[c.k] = (pz[c.k] || 0) + 1; out.push(c);
      });
    return { c: out.slice(0, PL_MAX), ko: ko };
  });
}
function plVidCount(add) { var k = LSG + 'pilotVid', d = new Date().toISOString().slice(0, 10), o; try { o = JSON.parse(localStorage.getItem(k) || '{}'); } catch (e) { o = {}; } if (o.d !== d) o = { d: d, n: 0 }; if (add) { o.n += add; try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} } return o.n; }
var PL_VQ = [function (c) { return c.n + ' ' + c.z.split(' e ')[0] + ' London'; }, function (c) { return c.n + ' London'; }, function (c) { return c.n + ' London review'; }];
var PL_NOVID = /\b(station|overground|underground|tube|train|railway|bus|stabb\w*|murder\w*|police|crash|accident|fire|for sale|property|apartment|flat|rent|protest|arrest\w*|news|prank)\b/i;
function plVidOk(c, v) { // il server già vuole il nome del posto nel titolo; qui si tolgono i video che parlano d'altro (stazione, cronaca, case)
  if (!v || !v.t) return !!v; var t = String(v.t).toLowerCase(), n = c.n.toLowerCase(); var m = t.match(PL_NOVID); return !(m && n.indexOf(m[0].toLowerCase()) < 0);
}
var PL_BUSY = false;
function plCoda(s, cb) { // scarica i video di tutti i candidati, 6 alla volta, finché c'è quota per oggi
  var resta = function () { return s.c.some(function (c) { return c.vid === undefined; }) && plVidCount(0) < PL_VID_GIORNO && !PL_ERR; };
  if (!resta() || PL_BUSY) return; plVideos(s, 0, function () { cb && cb(); if (resta()) setTimeout(function () { plCoda(s, cb); }, 300); });
}
function plVideos(s, from, cb, only) { // video per i prossimi candidati senza video (pochi alla volta); only = un candidato preciso («Altro video»)
  var todo = only ? [only] : s.c.slice(from).filter(function (c) { return c.vid === undefined; }).slice(0, 6);
  if (!todo.length || plVidCount(0) >= PL_VID_GIORNO) return cb && cb();
  if (PL_BUSY && !only) return; if (!only) PL_BUSY = true; plVidCount(todo.length);
  mbCall({ a: 'pack', qs: todo.map(function (c) { return { q: PL_VQ[(c.va || 0) % PL_VQ.length](c).slice(0, 60), o: [c.n.toLowerCase().slice(0, 40)] }; }), lang: 'en', reg: 'GB' }).then(function (y) {
    (y && y.items || []).forEach(function (v, i) { var c = todo[i]; if (!c) return; var no = c.vx || []; if (v && no.indexOf(v.id) >= 0) v = null;
      if (v && !plVidOk(c, v)) { c.vx = no.concat(v.id); if ((c.va || 0) < 2) { c.va = (c.va || 0) + 1; c.vid = undefined; return; } v = null; } // video fuori tema: si riprova con un'altra ricerca, poi «solo posto»
      c.vid = v ? v.id : null; c.vt = v ? v.t : ''; c.vch = v ? v.ch : ''; });
    if (!only) PL_BUSY = false; plSet(s); cb && cb();
  }, function () { if (!only) PL_BUSY = false; PL_ERR = true; cb && cb(); }); // niente tentativi a ripetizione: si riprova riaprendo la schermata
}
function plExport(s) {
  var items = s.c.filter(function (c) { var d = s.d[c.id]; return d && (d.v === 'si' || d.v === 'posto'); }).map(function (c) {
    var d = s.d[c.id]; return { id: c.id, osm: 'https://www.openstreetmap.org/' + c.id.replace('osm:', ''), n: c.n, k: c.k, z: c.z, lat: c.lat, lon: c.lon, a: c.a, oh: c.oh, w: c.w, cu: c.cu, vid: d.v === 'si' ? c.vid || '' : '', vt: d.v === 'si' ? c.vt || '' : '', vch: d.v === 'si' ? c.vch || '' : '', why: plWhy(d.why), mom: d.tag.mom || '', bud: d.tag.bud || '', tag: { dentro: !!d.tag.dentro, bimbi: !!d.tag.bimbi }, ok: d.t };
  });
  return JSON.stringify({ v: 1, citta: 'london', fatto: new Date().toISOString().slice(0, 10), fonte: '© OpenStreetMap contributors (ODbL) · video: YouTube', items: items }, null, 1);
}
function plExportAuto(s) { // tutti i candidati con un video (tranne gli scartati), con le bozze: momento dal tipo/orari, «Gratis» solo se fee=no, perché dai tag
  var items = s.c.filter(function (c) { return c.vid && !(s.d[c.id] && s.d[c.id].v === 'no'); }).map(function (c) {
    var d = s.d[c.id] || {}, tg = d.tag || plTag(c.k, c); return { id: c.id, osm: 'https://www.openstreetmap.org/' + c.id.replace('osm:', ''), n: c.n, k: c.k, z: c.z, lat: c.lat, lon: c.lon, a: c.a, oh: c.oh, w: c.w, cu: c.cu, fee: c.fee || '', ty: c.ty || '', vid: c.vid, vt: c.vt || '', vch: c.vch || '', why: plWhy(d.why || plBozza(c)), mom: tg.mom || '', bud: tg.bud || '', tag: { dentro: !!tg.dentro, bimbi: !!tg.bimbi }, auto: d.v ? 0 : 1 };
  });
  return JSON.stringify({ v: 1, citta: 'london', fatto: new Date().toISOString().slice(0, 10), fonte: '© OpenStreetMap contributors (ODbL) · video: YouTube', items: items }, null, 1);
}
var PL_CURA = /\/prova\//.test(location.pathname); // solo nella pagina di prova: pulsante sempre visibile, senza chiave sviluppatore (dietro non c'è niente di riservato) // solo nella pagina di prova: si apre dal link, senza chiave sviluppatore (dietro non c'è niente di riservato)
function pilotOpen() {
  if (!isDev && !PL_CURA) return; PL_ERR = false;
  var old = $('plM'); if (old) old.remove();
  var M = el('div', 'mod open plm'); M.id = 'plM'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true'); M.setAttribute('aria-label', 'Candidati del pilot');
  var B = el('div', 'card box'); M.appendChild(B);
  var H = el('div', 'plh'); H.appendChild(el('b', null, '🗳️ Candidati del pilot · Londra'));
  var x = el('button', 'tkx', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Chiudi'); x.onclick = function () { M.remove(); }; H.appendChild(x); B.appendChild(H);
  var S = el('div', 'plst'); B.appendChild(S);
  B.appendChild(el('p', 'refn plsrc2', 'Posti: © OpenStreetMap contributors (ODbL). Video: YouTube. Le tue scelte restano su questo telefono finché non esporti.'));
  document.body.appendChild(M);
  var s = plGet();
  var draw = function () {
    S.textContent = '';
    var fatti = Object.keys(s.d).filter(function (k) { return s.d[k].v !== 'dopo'; }).length, ok = Object.keys(s.d).filter(function (k) { return s.d[k].v === 'si' || s.d[k].v === 'posto'; }).length;
    var bar = el('div', 'plbar'); bar.appendChild(el('span', null, '✅ ' + ok + ' approvati · ' + fatti + '/' + s.c.length + ' visti · 🎞️ video oggi ' + plVidCount(0) + '/' + PL_VID_GIORNO + (function () { var n = s.c.filter(function (c) { return c.vid === undefined && !s.d[c.id]; }).length; return n ? ' · ⏳ ' + n + ' aspettano il video' : ''; })())); S.appendChild(bar);
    // ⚡ senza swipe: esporta in un colpo tutti i candidati che hanno un video trovato (con bozze di momento, «Gratis» solo da OpenStreetMap e perché); la revisione la fa Claude con te in chat
    var nv = s.c.filter(function (c) { return c.vid && !(s.d[c.id] && s.d[c.id].v === 'no'); }).length;
    if (nv) { var ax = el('button', 'btn-o wide', '⚡ Esporta tutti quelli con video (' + nv + ')'); ax.type = 'button'; ax.onclick = function () { var t = plExportAuto(s); var nt = el('p', 'refn'); var ta = el('textarea', 'plta'); ta.value = t; ta.readOnly = true; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { nt.textContent = '📦 Copiato: incollalo a Claude. (Se non incolla niente, copia il testo qui sotto.)'; }, function () { nt.textContent = 'Copia il testo qui sotto e incollalo a Claude.'; }); ax.after(nt); nt.after(ta); }; S.appendChild(ax); }
    var cur = s.c.filter(function (c) { return !s.d[c.id]; })[0] || s.c.filter(function (c) { return s.d[c.id] && s.d[c.id].v === 'dopo'; })[0];
    if (!cur) {
      S.appendChild(el('p', 'refn', s.c.length ? '🎉 Hai visto tutti i candidati.' : 'Nessun candidato ancora.'));
      var ex = el('button', 'btn wide', '📦 Esporta le schede approvate (' + ok + ')'); ex.type = 'button'; ex.onclick = function () { var t = plExport(s); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { var nt = el('p', 'refn', '📦 Copiato: le ' + ok + ' schede sono negli appunti. Incollale a Claude.'); ex.after(nt); }, function () { var ta = el('textarea', 'plta'); ta.value = t; S.appendChild(ta); ta.select(); }); };
      S.appendChild(ex);
      var nw = el('button', 'btn-o wide', '🔄 Cerca nuovi candidati'); nw.type = 'button'; nw.onclick = load; S.appendChild(nw);
      return;
    }
    var i = s.c.indexOf(cur), C = el('div', 'plc');
    C.appendChild(el('div', 'plk', { cibo: '🍽️ Ristorante', 'caffè': '☕ Caffè', bere: '🍸 Bar o pub', cultura: '🎭 Cultura', aperto: '🌳 All’aperto', attrazione: '📍 Da vedere', gioco: '🕹️ Giochi' }[cur.k] + ' · ' + cur.z));
    C.appendChild(el('h3', 'pln', cur.n));
    var info = [cur.cu, cur.a, cur.oh ? '🕘 ' + cur.oh : ''].filter(Boolean).join(' · '); if (info) C.appendChild(el('p', 'refn', info));
    var lk = el('div', 'pllk');
    var mp = el('a', 'btn-o', '📍 Mappa'); mp.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(cur.n + ' ' + (cur.a || cur.z) + ' London'); mp.target = '_blank'; mp.rel = 'noopener'; lk.appendChild(mp);
    if (/^https?:\/\//.test(cur.w)) { var ws = el('a', 'btn-o', '🌐 Sito'); ws.href = cur.w; ws.target = '_blank'; ws.rel = 'noopener nofollow'; lk.appendChild(ws); }
    C.appendChild(lk);
    var V = el('div', 'plv'); C.appendChild(V);
    if (cur.vid === undefined) { var stop = plVidCount(0) >= PL_VID_GIORNO || PL_ERR; V.appendChild(el('p', 'refn', stop ? (PL_ERR ? '🎞️ I video non arrivano adesso: decidi sul posto, o riprova più tardi.' : '🎞️ Per oggi basta video (quota YouTube di tutti): decidi sul posto, o continua domani.') : '⏳ Cerco il video…')); if (!stop) { if (PL_BUSY) M.dataset.wait = cur.id; else plVideos(s, i, draw); } }
    else if (!cur.vid) V.appendChild(el('p', 'refn', '🎞️ Nessun video che nomini davvero questo posto.'));
    else {
      var th = el('a', 'plth'); th.href = 'https://www.youtube.com/shorts/' + cur.vid; th.target = '_blank'; th.rel = 'noopener';
      var im = document.createElement('img'); im.src = 'https://i.ytimg.com/vi/' + cur.vid + '/hqdefault.jpg'; im.alt = ''; im.loading = 'lazy'; th.appendChild(im); th.appendChild(el('span', 'plplay', '▶'));
      V.appendChild(th); V.appendChild(el('p', 'refn', '🎞️ ' + cur.vt + ' · ' + cur.vch));
    }
    var d0 = s.d[cur.id] || {}, tag = d0.tag || plTag(cur.k, cur);
    var one = function (lab, list, key) { // pillole a scelta singola (un tocco sceglie, un altro tocco toglie)
      var row = el('div', 'plch'); row.appendChild(el('span', 'plrl', lab)); var bs = [];
      list.forEach(function (o) { var b = el('button', 'chip', o); b.type = 'button'; b.setAttribute('aria-pressed', tag[key] === o ? 'true' : 'false'); b.onclick = function () { tag[key] = tag[key] === o ? '' : o; bs.forEach(function (x) { x.setAttribute('aria-pressed', tag[key] === x.textContent ? 'true' : 'false'); }); }; bs.push(b); row.appendChild(b); });
      C.appendChild(row);
    };
    one('🕘 Momento', PL_MOM, 'mom'); one('💷 A persona', PL_BUD, 'bud');
    var flags = el('div', 'plch'), flag = function (lab, key) { var b = el('button', 'chip', lab); b.type = 'button'; b.setAttribute('aria-pressed', tag[key] ? 'true' : 'false'); b.onclick = function () { tag[key] = !tag[key]; b.setAttribute('aria-pressed', tag[key] ? 'true' : 'false'); }; flags.appendChild(b); };
    flag('🏠 Al chiuso', 'dentro'); flag('🧒 Bimbi ok', 'bimbi'); C.appendChild(flags);
    var why = el('input', 'plwhy'); why.type = 'text'; why.maxLength = 120; why.placeholder = 'Perché andarci (max 12 parole): «luci basse, cocktail ottimi, zero turisti»'; why.value = d0.why || (s.d[cur.id] ? '' : plBozza(cur));
    var wc = el('small', 'plwc'); var wcnt = function () { var n = why.value.trim() ? why.value.trim().split(/\s+/).length : 0; wc.textContent = n + '/12 parole' + (n > 12 ? ' · le parole in più vengono tolte' : ''); }; why.oninput = wcnt; wcnt();
    C.appendChild(why); C.appendChild(wc);
    var dec = function (v) { if (v === 'si' && !cur.vid) v = 'posto'; s.d[cur.id] = { v: v, tag: tag, why: plWhy(why.value), t: new Date().toISOString().slice(0, 10) }; plSet(s); draw(); };
    if (cur.vid) { // solo il video è sbagliato: il posto resta
      var vb = el('div', 'pllk');
      var alt = el('button', 'btn-o', '🔄 Altro video'); alt.type = 'button'; alt.onclick = function () { cur.vx = (cur.vx || []).concat(cur.vid); cur.va = (cur.va || 0) + 1; cur.vid = undefined; plSet(s); V.textContent = ''; V.appendChild(el('p', 'refn', '⏳ Cerco un altro video…')); plVideos(s, 0, draw, cur); };
      var tog = el('button', 'btn-o', '🚫 Togli il video'); tog.type = 'button'; tog.onclick = function () { cur.vx = (cur.vx || []).concat(cur.vid); cur.vid = null; plSet(s); draw(); };
      vb.appendChild(alt); vb.appendChild(tog); V.appendChild(vb);
    }
    // swipe: a destra approva, a sinistra scarta (con i pulsanti come alternativa)
    var x0 = null, dx = 0;
    C.addEventListener('pointerdown', function (e) { if (e.target.closest('button,a,input')) return; x0 = e.clientX; dx = 0; });
    C.addEventListener('pointermove', function (e) { if (x0 === null) return; dx = e.clientX - x0; C.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 40) + 'deg)'; C.classList.toggle('plyes', dx > 60); C.classList.toggle('plno', dx < -60); });
    var end = function () { if (x0 === null) return; x0 = null; C.style.transform = ''; C.classList.remove('plyes', 'plno'); if (dx > 90) dec('si'); else if (dx < -90) dec('no'); };
    C.addEventListener('pointerup', end); C.addEventListener('pointercancel', end);
    C.appendChild(el('p', 'refn plhint', '👉 swipe a destra = approva · 👈 a sinistra = scarta'));
    var acts = el('div', 'placts');
    [['✅ Approva', 'si'], ['⏭️ Dopo', 'dopo'], ['❌ Scarta', 'no']].forEach(function (a) {
      var b = el('button', a[1] === 'si' ? 'btn' : 'btn-o', a[0]); b.type = 'button'; b.onclick = function () { dec(a[1]); }; acts.appendChild(b);
    });
    C.appendChild(acts); S.appendChild(C);
  };
  var load = function () { // nuova ricerca dei candidati: niente si perde, video scartati e posti già decisi restano
    S.textContent = ''; S.appendChild(el('p', 'refn', '⏳ Chiedo i posti a OpenStreetMap…'));
    plFetch(function (n, tot, nome) { S.textContent = ''; S.appendChild(el('p', 'refn', '⏳ Chiedo i posti a OpenStreetMap… zona ' + n + ' di ' + tot + ' (' + nome + ')')); }).then(function (res) { var c = res.c; if (res.ko) setTimeout(function () { S.insertBefore(el('p', 'refn', '⚠️ ' + res.ko + ' zone non hanno risposto: «🔄 Cerca nuovi candidati» alla fine le riprova.'), S.firstChild); }, 50); var old2 = {}; s.c.forEach(function (o) { old2[o.id] = o; }); s.c = c.map(function (o) { var p = old2[o.id]; if (p) { if (p.vid !== undefined) { o.vid = p.vid; o.vt = p.vt; o.vch = p.vch; } o.vx = p.vx; o.va = p.va; } return o; }); s.c = s.c.concat(Object.keys(old2).filter(function (k) { return s.d[k] && !c.some(function (o) { return o.id === k; }); }).map(function (k) { return old2[k]; })); plSet(s); draw(); },
      function (e) { S.textContent = ''; S.appendChild(el('p', 'refn', '⚠️ OpenStreetMap non risponde adesso (' + String(e && e.message || e).slice(0, 30) + '). Riprova tra poco.')); var r = el('button', 'btn-o wide', '🔄 Riprova'); r.type = 'button'; r.onclick = load; S.appendChild(r); });
  };
  var avanti = function () { if (M.dataset.wait) { var w = s.c.filter(function (c) { return c.id === M.dataset.wait; })[0]; if (w && w.vid !== undefined) { M.dataset.wait = ''; draw(); } } };
  var draw0 = draw; draw = function () { M.dataset.wait = ''; draw0(); plCoda(s, avanti); };
  if (s.c.length) draw(); else load();
}

if (PL_CURA && ((typeof isDev !== 'undefined' && isDev) || /[?&]cura=1(&|$)/.test(location.search))) setTimeout(function () { // v411: chi prova l'app non lo vede più
  // l'indirizzo può perdere «?cura=1» all'avvio: nella pagina di prova c'è sempre un pulsante
  if ($('plFab')) return; var f = el('button', 'plfab', '🗳️ Pilot'); f.id = 'plFab'; f.type = 'button'; f.onclick = function () { pilotOpen(); }; document.body.appendChild(f);
  if (/[?&]cura=1(&|$)/.test(location.search)) try { pilotOpen(); } catch (e) {}
}, 1200);
