var C='rvault-v430',X='reelta-ext-1',F=['./','index.html','privacy.html','termini.html','manifest.webmanifest','icon-180.png?p3','icon-192.png?p3','icon-512.png?p3', 'logo-reelta.webp?p3', 'lang.js','lang-dict.js','app.css','store.js','boot.js','vault.js','app.js','fonts/plus-jakarta-sans.woff','fonts/fraunces.woff'];
// installa la versione nuova: chiede al server se ogni file è cambiato (no-cache); quelli uguali non si riscaricano (meno dati a ogni aggiornamento)
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(F.map(function(f){return fetch(f,{cache:'no-cache'}).then(function(r){if(r.ok)return c.put(f,r)})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('rvault-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
// apertura istantanea: i file dell'app arrivano subito dalla cache e si aggiornano in sottofondo
self.addEventListener('fetch',function(e){
  var q=e.request;if(q.method!=='GET')return;var u=new URL(q.url);
  // font e PeerJS (siti esterni): dalla cache se ci sono già, così l'app si apre subito e anche senza rete; si rinfrescano in sottofondo
  if(/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(u.hostname)){e.respondWith(caches.open(X).then(function(c){return c.match(q.url).then(function(hit){
    var net=fetch(q).then(function(r){if(r.ok)c.put(q.url,r.clone());return r});
    if(hit){if(u.hostname==='fonts.googleapis.com')e.waitUntil(net.catch(function(){}));return hit}
    return net})}));return}
  if(u.origin!==location.origin)return;
  var key=u.origin+u.pathname;
  if(q.cache==='no-store'){e.respondWith(fetch(q).catch(function(){return caches.match(key)}));return}
  e.respondWith(caches.open(C).then(function(c){return c.match(key).then(function(hit){
    var net=fetch(key,{cache:'no-cache'}).then(function(r){if(r.ok)c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(function(){}));return hit}
    return net.catch(function(){return c.match(new URL('index.html',self.registration.scope).href)})})}))});
self.addEventListener('push',function(e){var d={};try{d=e.data?e.data.json():{}}catch(x){}e.waitUntil(self.registration.showNotification(d.title||'Reelta Vault',{body:d.body||'',icon:'icon-192.png?p3',badge:'icon-192.png?p3',tag:d.q?'reelta-'+d.q:'reelta',data:{q:d.q==='back'||d.q==='rit'?d.q:''}}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var q=(e.notification.data||{}).q;e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){for(var i=0;i<l.length;i++){if('focus' in l[i]){if(q)l[i].postMessage({q:q});return l[i].focus()}}return self.clients.openWindow(q?'./?q='+q:'./')}))});
