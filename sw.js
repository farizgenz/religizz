// Service worker Religizz: Web Push FCM (adzan meski web tertutup) + notifikasi lokal
try{
  importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
  importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
  firebase.initializeApp({"apiKey": "AIzaSyDNIrnpUe_GAvkrS-jm2Vk01tlwcUENnTk", "authDomain": "religizz.firebaseapp.com", "databaseURL": "https://religizz-default-rtdb.asia-southeast1.firebasedatabase.app", "projectId": "religizz", "storageBucket": "religizz.firebasestorage.app", "messagingSenderId": "525199010299", "appId": "1:525199010299:web:dce3d0a166ee8a2596c35e"});
  firebase.messaging().onBackgroundMessage(function(payload){
    var n=payload.notification||{},d=payload.data||{};
    self.registration.showNotification(n.title||d.title||"🕌 Religizz",{
      body:n.body||d.body||"Waktu sholat telah tiba.",
      icon:"icon.svg",badge:"icon.svg",tag:d.tag||"religizz-adzan",renotify:true,
      requireInteraction:true,vibrate:[800,300,800,300,800,300,1200],
      data:{url:d.url||"./"}});
  });
}catch(e){/* CDN Firebase gagal: SW tetap terpasang, klik notifikasi tetap jalan */}
self.addEventListener("install",function(e){self.skipWaiting();});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim());});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  var tujuan=(e.notification.data&&e.notification.data.url)||"./";
  try{tujuan=new URL(tujuan,self.registration.scope).href;}catch(err){}
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){
      var klien=list[i];
      if("navigate" in klien){
        return klien.navigate(tujuan).then(function(k){
          return (k||klien).focus();
        }).catch(function(){
          if("focus" in klien)return klien.focus();
          if(clients.openWindow)return clients.openWindow(tujuan);
        });
      }
      if("focus" in klien)return klien.focus();
    }
    if(clients.openWindow)return clients.openWindow(tujuan);
  }));
});
