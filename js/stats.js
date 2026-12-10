/* KryftoPDF: στατιστικά επισκεψιμότητας χωρίς cookies και χωρίς ανάγνωση ή αποθήκευση τίποτα στη συσκευή του επισκέπτη.
   Στέλνει στο Umami (cloud.umami.is) μόνο: σελίδα, τίτλο, προέλευση, γλώσσα, μέγεθος οθόνης και πατήματα κουμπιών με data-umami-event.
   Δεν τρέχει ποτέ στο ίδιο το εργαλείο (/app), όπου ανοίγονται τα έγγραφα. */
(function(){
  var SITE='123f2ec6-50cd-47b7-a2a8-97476f681ddb',HOST='kryftopdf.pages.dev',API='https://cloud.umami.is/api/send';
  if(location.hostname!==HOST||/^\/app(\/|$)/.test(location.pathname))return;
  function send(name,data){
    var p={website:SITE,hostname:location.hostname,url:location.pathname+location.search,title:document.title,
      referrer:document.referrer,language:navigator.language,screen:screen.width+'x'+screen.height};
    if(name){p.name=name;if(data)p.data=data}
    try{fetch(API,{method:'POST',keepalive:true,credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'event',payload:p})}).catch(function(){})}catch(e){}
  }
  send();
  document.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest('[data-umami-event]');if(!el)return;
    var data={},has=false;for(var i=0;i<el.attributes.length;i++){var a=el.attributes[i],m=/^data-umami-event-(.+)$/.exec(a.name);if(m){data[m[1]]=a.value;has=true}}
    send(el.getAttribute('data-umami-event'),has?data:null);
  },true);
})();
