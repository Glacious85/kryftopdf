/* KryftoPDF service worker: κρατά το εργαλείο στη συσκευή ώστε να δουλεύει και χωρίς ίντερνετ.
   Δεν βλέπει ποτέ τα έγγραφα: αυτά δεν περνούν από το δίκτυο. Αποθηκεύει μόνο τα αρχεία του ίδιου του site. */
const V='kp-2026-12-11a',CORE='core-'+V,OCR='ocr-'+V,RUN='run-'+V;
const CORE_FILES=['/app/','/manifest.webmanifest','/fonts/fonts.css',
 '/fonts/manrope-greek-400-normal.woff2','/fonts/manrope-greek-600-normal.woff2','/fonts/manrope-greek-700-normal.woff2','/fonts/manrope-greek-800-normal.woff2',
 '/fonts/manrope-latin-400-normal.woff2','/fonts/manrope-latin-600-normal.woff2','/fonts/manrope-latin-700-normal.woff2','/fonts/manrope-latin-800-normal.woff2',
 '/icons/icon-192.png','/icons/icon-512.png','/icons/apple-touch-icon.png',
 '/lib/pdfjs/pdf.min.js','/lib/pdfjs/pdf.worker.min.js','/lib/jspdf/jspdf.umd.min.js','/lib/jszip/jszip.min.js'];
const OCR_FILES=['/lib/tesseract/tesseract.min.js','/lib/tesseract/worker.min.js','/lib/tesseract-core/tesseract-core-simd-lstm.wasm.js','/lib/lang/ell.traineddata.gz','/lib/lang/eng.traineddata.gz'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CORE).then(c=>c.addAll(CORE_FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(!k.endsWith(V))await caches.delete(k);
  await self.clients.claim();
  /* τα αρχεία αναγνώρισης κειμένου (~8 MB) κατεβαίνουν στο παρασκήνιο, για φωτογραφίες χωρίς ίντερνετ */
  const c=await caches.open(OCR);for(const f of OCR_FILES){try{if(!await c.match(f))await c.add(f)}catch(err){}}
  for(const cl of await self.clients.matchAll())cl.postMessage({kp:'ocr-ready'});
})())});
self.addEventListener('message',e=>{if(e.data==='kp-status')e.waitUntil((async()=>{const c=await caches.open(OCR);let ok=true;for(const f of OCR_FILES)if(!await c.match(f)){ok=false;break}e.source.postMessage({kp:ok?'ocr-ready':'core-ready'})})())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const p=u.pathname;
  /* σελίδες: πρώτα το δίκτυο, ώστε να βλέπεις πάντα την τελευταία έκδοση· χωρίς σύνδεση, από την κρυφή μνήμη */
  if(e.request.mode==='navigate'||p.endsWith('.html')||p.endsWith('/')){
    e.respondWith((async()=>{try{const r=await fetch(e.request);if(r.ok&&!r.redirected&&p.startsWith('/app')){const c=await caches.open(CORE);c.put('/app/',r.clone())}return r}
      catch(err){return (await caches.match(e.request,{ignoreSearch:true}))||(p.startsWith('/app')?await caches.match('/app/'):undefined)||Response.error()}})());return}
  /* βιβλιοθήκες, γραμματοσειρές, εικονίδια, δείγματα: από την κρυφή μνήμη, αλλιώς από το δίκτυο και αποθήκευση */
  if(/^\/(lib|fonts|icons|app\/deigmata)\//.test(p)||p==='/manifest.webmanifest'){
    e.respondWith((async()=>{const hit=await caches.match(e.request,{ignoreSearch:true});if(hit)return hit;
      const r=await fetch(e.request);if(r.ok){const c=await caches.open(/^\/lib\/(tesseract|lang)/.test(p)?OCR:RUN);c.put(e.request,r.clone())}return r})())}
});
