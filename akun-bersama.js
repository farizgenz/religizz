/* AKUN BERSAMA RELIGIZZ — satu panel + sinkronisasi untuk SEMUA halaman.
   5 fitur akun (perintah Fariz 2026-12-28), tersimpan per users/{uid}:
   1 agenda sholat pribadi, 2 pengaturan adzan, 3 penanda Quran
   (terakhir dibaca + penanda ayat), 4 doa favorit, 5 lokasi & masjid favorit.
   Login: Google langsung di browser DAN di APK (native, v3.4+) /
   daftar email+password. Header tetap satu sama
   semua halaman (header-bersama.js). Halaman baru cukup memuat file ini
   sebelum header-bersama.js. */
(function(){
"use strict";
if(window.ReligizzAkun)return;
var CONFIG={"apiKey": "AIzaSyDNIrnpUe_GAvkrS-jm2Vk01tlwcUENnTk", "authDomain": "religizz.firebaseapp.com", "databaseURL": "https://religizz-default-rtdb.asia-southeast1.firebasedatabase.app", "projectId": "religizz", "storageBucket": "religizz.firebasestorage.app", "messagingSenderId": "525199010299", "appId": "1:525199010299:web:dce3d0a166ee8a2596c35e"};
var diApk=/ReligizzApp\//.test(navigator.userAgent);
var menerapkanRemote=false,lokasiTerakhir="",refs=[];
var data={quran:null,doaFavorit:{},masjidFavorit:{},pengaturan:null,lokasi:null};
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function slug(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,80)||"item";}

/* ---------- Panel akun (identik semua halaman) ---------- */
var panel=document.createElement("div");
panel.id="panelAkun";panel.hidden=true;
panel.setAttribute("style","position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:101;display:flex;align-items:center;justify-content:center;padding:18px");
panel.innerHTML=
'<style>#panelAkun[hidden]{display:none!important}'
+'#panelAkun .ak-input{width:100%;box-sizing:border-box;padding:12px 64px 12px 14px;border-radius:12px;border:1.5px solid #c9a227;background:#06231a;color:#fff;font-size:1rem}'
+'#panelAkun .ak-bungkus{position:relative;margin-bottom:12px}'
+'#panelAkun .ak-ikon{position:absolute;top:50%;transform:translateY(-50%);width:32px;height:32px;border:0;border-radius:50%;background:transparent;color:#f6d365;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:.95rem;padding:0}'
+'#panelAkun .ak-tombol{width:100%;padding:13px;border:0;border-radius:999px;background:linear-gradient(180deg,#f6d365,#c9a227);color:#06231a;font-weight:800;cursor:pointer;font-size:1rem}'
+'#panelAkun .ak-tombol2{width:100%;padding:12px;border:1.5px solid #c9a227;border-radius:999px;background:transparent;color:#fff;font-weight:700;cursor:pointer;margin-top:10px}'
+'#panelAkun a{color:#f6d365}'
+'#panelAkun .ak-fitur{margin:0 0 12px;padding:12px 14px;border:1px solid rgba(201,162,39,.45);border-radius:14px;font-size:.88rem;line-height:1.65}'
+'</style>'
+'<div style="background:linear-gradient(160deg,#06231a,#0b3d2e);color:#fff;border:1.5px solid #c9a227;border-radius:24px;padding:22px;max-width:400px;width:100%;box-shadow:0 24px 60px rgba(0,0,0,.5);position:relative;max-height:88vh;overflow:auto">'
+'<button type="button" id="akTutup" aria-label="Tutup akun" style="position:absolute;top:12px;right:12px;width:36px;height:36px;border:1.5px solid #c9a227;border-radius:50%;background:transparent;color:#f6d365;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer">✕</button>'
+'<h3 style="margin:0 44px 4px 0;color:#f6d365">👤 Akun Religizz</h3>'
+'<div id="akBelum">'
+'<div class="ak-fitur">✅ Agenda sholat pribadi<br>⚙️ Pengaturan adzan<br>🔖 Penanda Quran — terakhir dibaca &amp; penanda ayat<br>⭐ Doa favorit<br>🕌 Lokasi &amp; masjid favorit</div>'
+'<div class="ak-bungkus"><input class="ak-input" id="akEmail" type="email" autocomplete="email" placeholder="Email" style="padding-right:44px">'
+'<button type="button" class="ak-ikon" id="akEmailX" aria-label="Hapus email" style="right:6px" hidden>✕</button></div>'
+'<div class="ak-bungkus"><input class="ak-input" id="akPassword" type="password" autocomplete="current-password" placeholder="Password">'
+'<button type="button" class="ak-ikon" id="akPasswordX" aria-label="Hapus password" style="right:38px" hidden>✕</button>'
+'<button type="button" class="ak-ikon" id="akPasswordMata" aria-label="Lihat password" style="right:6px">👁️</button></div>'
+'<button type="button" class="ak-tombol" id="akMasuk">Masuk</button>'
+'<button type="button" class="ak-tombol2" id="akDaftar">Daftar Akun Baru</button>'
+'<button type="button" class="ak-tombol2" id="akGoogle">Masuk dengan Google</button>'
+'<a id="akPairingSafari" target="_blank" rel="noopener" style="display:none;text-align:center;margin-top:10px;padding:12px;border:1.5px solid #c9a227;border-radius:999px;color:#f6d365;font-weight:800;text-decoration:none">Buka Safari untuk Login Google</a>'
+'<button type="button" class="ak-tombol2" id="akPairingManual" style="display:none">Login tidak terbaca di Layar Utama? Pakai cara Safari</button>'
+'<p style="margin:12px 0 0;text-align:center;font-size:.88rem"><a href="#" id="akLupa">Lupa password / akun Google belum punya password?</a></p>'
+'</div>'
+'<div id="akSudah" hidden>'
+'<p style="margin:0 0 6px;opacity:.9;font-size:.92rem;line-height:1.55">Masuk sebagai<br><b id="akEmailSaya" style="color:#f6d365"></b></p>'
+'<div class="ak-fitur" id="akRingkasan">✅ Agenda sholat pribadi tersinkron<br>⚙️ Pengaturan adzan tersinkron<br>🔖 Penanda Quran tersinkron<br>⭐ Doa favorit tersinkron<br>🕌 Lokasi &amp; masjid favorit tersinkron</div>'
+'<p style="margin:0 0 14px;opacity:.88;font-size:.88rem;line-height:1.55">Login akun yang sama di HP lain, kelimanya langsung sama. Akun lain datanya terpisah.</p>'
+'<button type="button" class="ak-tombol2" id="akKeluar" style="margin-top:0">🚪 Keluar</button>'
+'</div>'
+'<p id="akStatus" style="margin:14px 0 0;font-size:.88rem;line-height:1.55;color:#f6d365"></p>'
+'<p id="akDiag" style="margin:10px 0 0;padding-top:10px;border-top:1px solid rgba(201,162,39,.35);font-size:.78rem;line-height:1.5;opacity:.85"></p>'
+'</div>';
document.body.appendChild(panel);
var status=$("akStatus");
function pesan(t){status.textContent=t||"";}
/* Penanda versi + tahap pairing iPhone, terlihat di panel akun supaya
   Fariz bisa melaporkan persis berhentinya di tahap mana. */
var VERSI_LOGIN_IOS="3";
function iosPerangkat(){
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)||
    (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
}
function modeLogin(){
  if(diApk)return "APK";
  if(iosLayarUtama())return "Layar Utama iPhone";
  if(iosPerangkat())return "Safari iPhone";
  return "browser";
}
function tahapPairing(t){
  var el=$("akDiag");if(!el)return;
  el.textContent="Versi login iPhone "+VERSI_LOGIN_IOS+" \u00B7 Mode: "+modeLogin()
    +" \u00B7 Tahap: "+t;
  try{localStorage.setItem("religizzPairingTahap",
    JSON.stringify({t:t,ts:Date.now()}));}catch(e){}
}
function tampilkanTahapTerakhir(){
  var t="panel akun siap";
  try{var v=JSON.parse(localStorage.getItem("religizzPairingTahap")||"null");
    if(v&&v.t)t=v.t;}catch(e){}
  tahapPairing(t);
}
function toastAkun(t){
  var el=$("toastAkun");
  if(!el){el=document.createElement("div");el.id="toastAkun";
    el.style.cssText="position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#7f1d1d;color:#fff;padding:12px 20px;border-radius:999px;font-weight:700;z-index:10002;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center";
    document.body.appendChild(el);}
  el.textContent=t;el.style.display="block";
  clearTimeout(el._timer);el._timer=setTimeout(function(){el.style.display="none";},3600);
}
function gagalToast(label){return function(){
  toastAkun("\u26A0\uFE0F Gagal "+label+", cek koneksi lalu coba lagi");};}
function galat(e){
  var k=(e&&e.code)||"";
  if(k.indexOf("wrong-password")>-1||k.indexOf("invalid-credential")>-1||k.indexOf("user-not-found")>-1)return "Email atau password salah. Coba lagi, atau pakai Lupa password.";
  if(k.indexOf("email-already-in-use")>-1)return "Email ini sudah terdaftar. Pakai tombol Masuk, atau Lupa password bila lupa.";
  if(k.indexOf("weak-password")>-1)return "Password minimal 6 karakter.";
  if(k.indexOf("invalid-email")>-1)return "Format email belum benar.";
  if(k.indexOf("too-many-requests")>-1)return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  if(k.indexOf("network")>-1)return "Koneksi bermasalah. Cek internet lalu coba lagi.";
  if(k.indexOf("unauthorized-domain")>-1)return "Domain web ini belum diizinkan Firebase untuk login Google.";
  if(k.indexOf("operation-not-allowed")>-1)return "Login Google belum diaktifkan di Firebase.";
  if(k.indexOf("web-storage-unsupported")>-1)return "Browser memblokir penyimpanan login. Izinkan cookie/penyimpanan situs, atau buka Religizz di Chrome.";
  if(k.indexOf("internal-error")>-1)return "Login Google gagal di browser ini. Coba lagi, atau buka Religizz di Chrome.";
  return "Gagal: "+((e&&e.message)||e);
}
[["akEmail","akEmailX"],["akPassword","akPasswordX"]].forEach(function(p){
  var inp=$(p[0]),x=$(p[1]);
  inp.addEventListener("input",function(){x.hidden=!inp.value;});
  x.onclick=function(){inp.value="";x.hidden=true;inp.focus();};
});
$("akPasswordMata").onclick=function(){
  var inp=$("akPassword"),lihat=inp.type==="password";
  inp.type=lihat?"text":"password";this.textContent=lihat?"🙈":"👁️";inp.focus();
};
function buka(msg){panel.hidden=false;if(msg)pesan(msg);
  tampilkanTahapTerakhir();
  try{if(fbSiap&&iosLayarUtama()&&!window.__uid&&ambilPairingTertunda()
    &&pairingKodeAktif!==ambilPairingTertunda().kode)
    setTimeout(lanjutkanPairingTertunda,0);}catch(e){}
  try{if(fbSiap&&window.firebase&&firebase.auth){var u=auth().currentUser;
    if(u&&window.__uid!==u.uid)mulaiSinkron(u);}}catch(e){}
  setTimeout(function(){try{if(!window.__uid)$("akEmail").focus();}catch(e){}},60);}
function wajibLogin(fitur){
  if(window.__uid)return true;
  buka("🔐 Masuk dulu ya.");
  return false;
}
var btnAkun=$("btnAkun");if(btnAkun)btnAkun.onclick=function(){buka();};
$("akTutup").onclick=function(){panel.hidden=true;};
/* Pengaturan Adzan ada di menu bawah sebelah Agenda; tema tetap di header. */
panel.addEventListener("click",function(e){if(e.target===panel)panel.hidden=true;});
document.addEventListener("keydown",function(e){if(e.key==="Escape")panel.hidden=true;});
$("akPassword").addEventListener("keydown",function(e){if(e.key==="Enter")$("akMasuk").click();});
$("akEmail").addEventListener("keydown",function(e){if(e.key==="Enter")$("akPassword").focus();});

/* ---------- Firebase (muat SDK bila halaman belum memuatnya) ---------- */
function muatScript(src){return new Promise(function(res,rej){
  var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function siapFirebase(){
  var dasar="https://www.gstatic.com/firebasejs/10.12.2/";
  var rantai=Promise.resolve();
  if(!window.firebase)rantai=rantai.then(function(){return muatScript(dasar+"firebase-app-compat.js");});
  rantai=rantai.then(function(){
    if(!firebase.database)return muatScript(dasar+"firebase-database-compat.js");});
  rantai=rantai.then(function(){
    if(!firebase.auth)return muatScript(dasar+"firebase-auth-compat.js");});
  return rantai.then(function(){
    if(!firebase.apps.length)firebase.initializeApp(CONFIG);
    return firebase;});
}
var fbSiap=false,googleSedang=false,googleMenggantung=false;
var fbJanji=siapFirebase().then(function(fb){
  var atur;
  try{atur=auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function(){});}
  catch(e){atur=Promise.resolve();}
  var batas=new Promise(function(res){setTimeout(res,3000);});
  return Promise.race([atur,batas]).then(function(){fbSiap=true;return fb;});
}).catch(function(){return null;});
function auth(){return firebase.auth();}
function dbUser(){return firebase.database().ref("users/"+window.__uid);}
function umumkan(){
  try{document.dispatchEvent(new CustomEvent("religizz-akun",{detail:{
    uid:window.__uid||null,quran:data.quran,doaFavorit:data.doaFavorit,
    masjidFavorit:data.masjidFavorit,pengaturan:data.pengaturan,lokasi:data.lokasi}}));}catch(e){}
  ringkasan();
}
function ringkasan(){
  var el=$("akRingkasan");if(!el||!window.__uid)return;
  var t=data.quran&&data.quran.terakhir;
  var nPenanda=data.quran&&data.quran.penanda?Object.keys(data.quran.penanda).length:0;
  el.innerHTML="✅ Agenda sholat pribadi tersinkron<br>⚙️ Pengaturan adzan tersinkron<br>"
    +"🔖 Penanda Quran: "+(t?esc(t.nama||("Surah "+t.surah))+" ayat "+t.ayat:"belum ada")
    +(nPenanda?" · "+nPenanda+" penanda ayat":"")+"<br>"
    +"⭐ Doa favorit: "+Object.keys(data.doaFavorit||{}).length+"<br>"
    +"🕌 Lokasi"+(data.lokasi&&data.lokasi.nama?" ("+esc(data.lokasi.nama)+")":"")
    +" &amp; masjid favorit: "+Object.keys(data.masjidFavorit||{}).length;
}

/* ---------- Aksi masuk / daftar / Google / lupa / keluar ---------- */
function denganAuth(fn){fbJanji.then(function(fb){
  if(!fb){pesan("Akun belum siap, cek koneksi lalu coba lagi.");return;}fn();});}
$("akMasuk").onclick=function(){
  var email=$("akEmail").value.trim(),pw=$("akPassword").value;
  if(!email||!pw)return pesan("Isi email dan password dulu ya.");
  denganAuth(function(){pesan("⏳ Masuk…");
    auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function(){})
      .then(function(){return auth().signInWithEmailAndPassword(email,pw);})
      .then(function(k){if(k&&k.user)mulaiSinkron(k.user);
        pesan("✅ Berhasil masuk. Kelima fitur akunmu sedang disinkronkan.");})
      .catch(function(e){pesan(galat(e));});});
};
$("akDaftar").onclick=function(){
  var email=$("akEmail").value.trim(),pw=$("akPassword").value;
  if(!email||!pw)return pesan("Isi email dan password dulu ya.");
  denganAuth(function(){pesan("⏳ Mendaftar…");
    auth().createUserWithEmailAndPassword(email,pw)
      .then(function(k){try{k.user.sendEmailVerification();}catch(e){}
        pesan("✅ Akun dibuat dan langsung masuk. Email verifikasi sudah dikirim ke "+email+".");})
      .catch(function(e){pesan(galat(e));});});
};
$("akLupa").onclick=function(e){
  e.preventDefault();
  var email=$("akEmail").value.trim();
  if(!email)return pesan("Isi email dulu, lalu ketuk Lupa password — link membuat password baru dikirim ke email itu.");
  denganAuth(function(){pesan("⏳ Mengirim link…");
    auth().sendPasswordResetEmail(email)
      .then(function(){pesan("📧 Link dikirim ke "+email+". Buka linknya, buat password, lalu Masuk di sini dengan email + password itu.");})
      .catch(function(err){pesan(galat(err));});});
};
window.__religizzGoogleToken=function(idToken){
  denganAuth(function(){pesan("⏳ Masuk dengan Google…");
    var kredensial=firebase.auth.GoogleAuthProvider.credential(idToken);
    auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function(){})
      .then(function(){return auth().signInWithCredential(kredensial);})
      .then(function(k){if(k&&k.user)mulaiSinkron(k.user);
        pesan("✅ Berhasil masuk dengan Google. Kelima fitur akunmu sedang disinkronkan.");})
      .catch(function(e){pesan(galat(e));});});
};
window.__religizzGoogleGagal=function(msg){pesan(msg||"Login Google gagal, coba lagi ya.");};
function browserDalamAplikasi(){
  return /WhatsApp|FBAN|FBAV|Instagram|Line\/|MicroMessenger|; wv\)/i.test(navigator.userAgent);
}
function iosLayarUtama(){
  if(!iosPerangkat())return false;
  if(navigator.standalone===true)return true;
  if(!window.matchMedia)return false;
  return window.matchMedia("(display-mode: standalone)").matches||
    window.matchMedia("(display-mode: fullscreen)").matches||
    window.matchMedia("(display-mode: minimal-ui)").matches;
}
var kodePairing=null;
try{kodePairing=new URLSearchParams(location.search).get("loginPair");}catch(e){}
if(kodePairing&&!/^[a-f0-9]{32}$/.test(kodePairing))kodePairing=null;
if(kodePairing&&!iosLayarUtama()){
  try{localStorage.setItem("religizzPairingSafari",
    JSON.stringify({kode:kodePairing,ts:Date.now()}));}catch(e){}
}else if(!kodePairing&&!iosLayarUtama()){
  /* Cara pengalihan Google bisa kembali tanpa ?loginPair= di URL;
     pulihkan kode dari penyimpanan Safari bila memang sedang redirect. */
  try{
    if(localStorage.getItem("religizzPairingRedirect")==="1"){
      var simpanKode=JSON.parse(localStorage.getItem("religizzPairingSafari")||"null");
      if(simpanKode&&/^[a-f0-9]{32}$/.test(simpanKode.kode)
        &&Date.now()-simpanKode.ts<1500000)kodePairing=simpanKode.kode;
    }
  }catch(e){}
}
var DB_URL="https://religizz-default-rtdb.asia-southeast1.firebasedatabase.app";
var pairingTerkirim=false;
function kirimPairing(idToken){
  if(!kodePairing||!idToken)return Promise.resolve(false);
  return fetch(DB_URL+"/loginPairing/"+kodePairing+".json",{method:"PUT",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({idToken:idToken,ts:Date.now()})})
    .then(function(r){if(r.ok){pairingTerkirim=true;
        tahapPairing("token Google terkirim ke Layar Utama, kembali ke aplikasi Religizz");}
      else tahapPairing("mengirim token ke Layar Utama gagal, HTTP "+r.status);
      return r.ok;})
    .catch(function(){tahapPairing("mengirim token ke Layar Utama gagal jaringan");
      return false;});
}
if(kodePairing&&!iosLayarUtama()){
  $("akGoogle").textContent="Masuk Google & Kirim ke Layar Utama";
  tahapPairing("Safari menerima kode pairing, menunggu tombol kirim diketuk");
  buka("Ketuk \u201CMasuk Google & Kirim ke Layar Utama\u201D di bawah. Setelah berhasil, kembali ke aplikasi Religizz di Layar Utama.");
}
/* Kode pairing WAJIB disimpan: iOS sering me-reload/membunuh aplikasi
   Layar Utama saat pengguna pindah ke Safari, jadi polling di memori
   saja hilang dan login tidak pernah terklaim. */
function simpanPairingTertunda(kode){
  try{localStorage.setItem("religizzPairingIos",
    JSON.stringify({kode:kode,ts:Date.now()}));}catch(e){}}
function ambilPairingTertunda(){
  try{var v=JSON.parse(localStorage.getItem("religizzPairingIos")||"null");
    if(v&&/^[a-f0-9]{32}$/.test(v.kode)&&Date.now()-v.ts<1500000)return v;
  }catch(e){}
  return null;
}
function hapusPairingTertunda(){
  try{localStorage.removeItem("religizzPairingIos");}catch(e){}}
var pairingKodeAktif=null,pairingTerakhirCek=0,pairingGagalMasuk=0,pairingCekHitung=0,pairingSedangKlaim=false;
function cobaKlaimPairing(kode){
  if(pairingSedangKlaim)return Promise.resolve(false);
  pairingSedangKlaim=true;
  pairingTerakhirCek=Date.now();
  var janji;
  try{
    var ctrl=("AbortController" in window)?new AbortController():null;
    if(ctrl)setTimeout(function(){try{ctrl.abort();}catch(e){}},8000);
    janji=fetch(DB_URL+"/loginPairing/"+kode+".json",
      ctrl?{signal:ctrl.signal}:undefined);
  }catch(e){janji=fetch(DB_URL+"/loginPairing/"+kode+".json");}
  return janji.then(function(r){return r.json();}).then(function(v){
    if(!v||!v.idToken){pairingCekHitung++;
      tahapPairing("menunggu token dari Safari (sudah dicek "
          +pairingCekHitung+" kali, belum ada token)");
      return false;}
    tahapPairing("token dari Safari ditemukan, menerapkan login");
    if(!fbSiap||!window.firebase||!firebase.auth)return false;
    var kredensial=firebase.auth.GoogleAuthProvider.credential(v.idToken);
    return auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL)
      .catch(function(){})
      .then(function(){return auth().signInWithCredential(kredensial);})
      .then(function(k){
        fetch(DB_URL+"/loginPairing/"+kode+".json",{method:"DELETE"})
          .catch(function(){});
        hapusPairingTertunda();pairingKodeAktif=null;
        var tautan=$("akPairingSafari");if(tautan)tautan.style.display="none";
        if(k&&k.user)mulaiSinkron(k.user);
        tahapPairing("login Google di Layar Utama berhasil");
        buka("\u2705 Berhasil masuk dengan Google di Layar Utama.");
        return true;
      })
      .catch(function(e){
        tahapPairing("menerapkan login gagal: "+((e&&e.code)||e));
        pairingGagalMasuk++;
        if(pairingGagalMasuk>=3){hapusPairingTertunda();pairingKodeAktif=null;
          buka("Login Google dari Safari gagal diterapkan: "+galat(e)
            +" Ketuk Masuk dengan Google untuk mencoba lagi.");}
        return false;
      });
  }).catch(function(){return false;})
    .then(function(v){pairingSedangKlaim=false;return v;});
}
function klaimPairing(kode,mulaiTs){
  if(window.__uid)return;
  if(pairingKodeAktif===kode){cobaKlaimPairing(kode);return;}
  pairingKodeAktif=kode;pairingGagalMasuk=0;pairingCekHitung=0;
  (function cek(){
    if(window.__uid||pairingKodeAktif!==kode)return;
    if(Date.now()-mulaiTs>1500000){
      tahapPairing("menunggu token dari Safari kedaluwarsa setelah 25 menit");
      pairingKodeAktif=null;hapusPairingTertunda();
      var tautan=$("akPairingSafari");if(tautan)tautan.style.display="none";
      pesan("Login Google belum selesai. Ketuk Masuk dengan Google lagi untuk mencoba ulang.");
      return;
    }
    cobaKlaimPairing(kode).then(function(berhasil){
      if(!berhasil&&pairingKodeAktif===kode&&!window.__uid)
        setTimeout(cek,2000);
    });
  })();
}
var pairingMelanjutkan=false;
function lanjutkanPairingTertunda(){
  if(pairingMelanjutkan||!iosLayarUtama()||window.__uid)return;
  pairingMelanjutkan=true;
  try{lanjutkanPairingDalam();}finally{pairingMelanjutkan=false;}
}
function lanjutkanPairingDalam(){
  if(!iosLayarUtama()||window.__uid)return;
  var p=ambilPairingTertunda();if(!p)return;
  var tautan=$("akPairingSafari");
  if(tautan){tautan.href=location.origin+location.pathname
    +"?loginPair="+p.kode;tautan.style.display="block";}
  if(!fbSiap){tahapPairing("kode pairing tersimpan, menunggu Firebase siap");
    fbJanji.then(function(){lanjutkanPairingTertunda();});return;}
  tahapPairing("menunggu token dari Safari");
  buka("\u23F3 Menunggu login Google dari Safari\u2026 Selesai login di Safari, kembali ke sini \u2014 masuknya otomatis terbaca.");
  klaimPairing(p.kode,p.ts);
}
document.addEventListener("visibilitychange",function(){
  if(document.visibilityState!=="visible")return;
  if(!iosLayarUtama()||window.__uid)return;
  var p=ambilPairingTertunda();if(!p)return;
  if(pairingKodeAktif!==p.kode)lanjutkanPairingTertunda();
  else if(Date.now()-pairingTerakhirCek>8000)
    cobaKlaimPairing(p.kode);
});
window.addEventListener("pageshow",function(){
  if(iosLayarUtama()&&!window.__uid&&ambilPairingTertunda())
    lanjutkanPairingTertunda();
});
function mulaiPairingIos(){
  if(!fbSiap||!window.firebase||!firebase.auth){
    pesan("\u23F3 Menyiapkan login Google\u2026");
    fbJanji.then(function(fb){pesan(fb?"Login Google siap, ketuk tombolnya sekali lagi ya."
      :"Login Google belum siap, cek koneksi lalu coba lagi.");});
    return;
  }
  /* Kode tertunda DIPAKAI ULANG: membuat kode baru tiap ketuk membatalkan
     halaman Safari yang sudah terbuka dengan kode lama. */
  var tertunda=ambilPairingTertunda();
  var kode=tertunda?tertunda.kode:null;
  if(!kode){
    var arr=new Uint8Array(16);
    (window.crypto||{}).getRandomValues?crypto.getRandomValues(arr):
      arr.forEach(function(_,i){arr[i]=Math.floor(Math.random()*256);});
    kode=Array.prototype.map.call(arr,function(b){
      return ("0"+b.toString(16)).slice(-2);}).join("");
  }
  var url=location.origin+location.pathname+"?loginPair="+kode;
  simpanPairingTertunda(kode);
  var tautan=$("akPairingSafari");
  if(tautan){tautan.href=url;tautan.style.display="block";}
  /* iOS Layar Utama: penyimpanan terpisah dari Safari, jadi login Google
     dilakukan di Safari lalu hasilnya diserahkan sekali pakai ke sini.
     window.open bisa terhalang di standalone; tautan di atas cadangannya. */
  var jendela=null;
  try{jendela=window.open(url,"_blank");}catch(e){}
  tahapPairing(jendela
    ?"kode pairing "+(tertunda?"dipakai ulang":"dibuat")+", Safari dibuka"
    :"kode pairing "+(tertunda?"dipakai ulang":"dibuat")
      +", Safari tidak terbuka otomatis, tautan cadangan ditampilkan");
  pesan(jendela
    ?"\u23F3 Login Google dibuka di Safari. Di Safari ketuk \u201CMasuk Google & Kirim ke Layar Utama\u201D, selesai lalu kembali ke aplikasi Religizz ini \u2014 masuknya otomatis terbaca."
    :"Ketuk tombol \u201CBuka Safari untuk Login Google\u201D di atas, login di Safari, lalu kembali ke aplikasi Religizz ini.");
  klaimPairing(kode,Date.now());
}
if(iosPerangkat()&&!iosLayarUtama()&&!kodePairing&&!diApk){
  var btnManual=$("akPairingManual");
  if(btnManual){btnManual.style.display="block";
    btnManual.onclick=function(){mulaiPairingIos();};}
}
function simpanTandaRedirect(v){
  try{if(v)sessionStorage.setItem("religizzGoogleRedirect","1");
    else sessionStorage.removeItem("religizzGoogleRedirect");}catch(e){}
}
function googleRedirect(provider){
  simpanTandaRedirect(true);
  try{if(kodePairing)localStorage.setItem("religizzPairingRedirect","1");}catch(e){}
  if(kodePairing)tahapPairing("popup Google tidak jalan, memakai cara pengalihan halaman");
  pesan("⏳ Popup Google terhalang browser, mengalihkan ke halaman login Google…");
  auth().signInWithRedirect(provider).catch(function(e){
    simpanTandaRedirect(false);pesan(galat(e));});
}
$("akGoogle").onclick=function(){
  if(diApk){
    if(window.ReligizzAndroid&&window.ReligizzAndroid.masukGoogle){
      pesan("⏳ Membuka pemilih akun Google…");
      try{window.ReligizzAndroid.masukGoogle();}catch(e){pesan("Login Google gagal dibuka: "+e.message);}
    }else pesan("Login Google langsung butuh aplikasi Religizz versi 3.4. Update dulu ya, atau masuk pakai email + password.");
    return;
  }
  if(iosLayarUtama()){mulaiPairingIos();return;}
  if(browserDalamAplikasi()){
    pesan("Login Google tidak bisa di browser dalam aplikasi. Ketuk menu ⋮ lalu pilih Buka di Chrome/Safari, kemudian login Google di sana.");
    return;
  }
  if(!fbSiap||!window.firebase||!firebase.auth){
    pesan("⏳ Menyiapkan login Google…");
    fbJanji.then(function(fb){pesan(fb?"Login Google siap, ketuk tombolnya sekali lagi ya."
      :"Login Google belum siap, cek koneksi lalu coba lagi.");});
    return;
  }
  var provider=new firebase.auth.GoogleAuthProvider();
  try{provider.setCustomParameters({prompt:"select_account"});}catch(e){}
  if(googleMenggantung){googleMenggantung=false;googleRedirect(provider);return;}
  if(googleSedang)return;
  googleSedang=true;$("akGoogle").disabled=true;
  if(kodePairing)tahapPairing("tombol kirim diketuk, popup Google dibuka");
  pesan("⏳ Membuka login Google…");
  var selesai=false;
  var pengawas=setTimeout(function(){
    if(selesai)return;
    googleSedang=false;googleMenggantung=true;$("akGoogle").disabled=false;
    pesan("Popup Google belum merespons. Cek jendela/tab popup Google, atau ketuk Masuk dengan Google sekali lagi untuk memakai cara pengalihan halaman.");
  },25000);
  function beres(){selesai=true;clearTimeout(pengawas);googleSedang=false;$("akGoogle").disabled=false;}
  var janji;
  try{janji=auth().signInWithPopup(provider);}
  catch(e){beres();googleRedirect(provider);return;}
  janji.then(function(k){beres();if(k&&k.user)mulaiSinkron(k.user);
      var idt=k&&k.credential&&k.credential.idToken;
      if(kodePairing&&!idt&&k&&k.user&&k.user.reauthenticateWithPopup){
        k.user.reauthenticateWithPopup(provider).then(function(k2){
          var idt2=k2&&k2.credential&&k2.credential.idToken;
          if(idt2)return kirimPairing(idt2);return false;
        }).then(function(ok){
          pesan(ok?"\u2705 Berhasil masuk dengan Google. Sekarang kembali ke aplikasi Religizz di Layar Utama \u2014 di sana sudah terbaca login."
            :"Login Google berhasil, tapi penyerahan ke Layar Utama gagal. Ketuk tombolnya sekali lagi ya.");
        }).catch(function(){pesan("Login Google berhasil, tapi penyerahan ke Layar Utama gagal. Ketuk tombolnya sekali lagi ya.");});
      }
      else if(kodePairing&&idt){kirimPairing(idt).then(function(ok){
        pesan(ok?"\u2705 Berhasil masuk dengan Google. Sekarang kembali ke aplikasi Religizz di Layar Utama \u2014 di sana sudah terbaca login."
          :"Login Google berhasil, tapi penyerahan ke Layar Utama gagal. Coba lagi ya.");});}
      else pesan("\u2705 Berhasil masuk dengan Google.");})
    .catch(function(e){
      beres();
      var k=(e&&e.code)||"";
      if(k==="auth/popup-closed-by-user"||k==="auth/cancelled-popup-request"){
        if(kodePairing){googleMenggantung=true;
          tahapPairing("popup Google tertutup/gagal ("+k+"), ketuk tombol kirim sekali lagi untuk cara pengalihan");
          pesan("Popup Google tertutup sebelum selesai. Ketuk tombol kirim sekali lagi — kali ini memakai cara pengalihan halaman.");}
        else pesan("Login Google ditutup sebelum selesai. Ketuk tombolnya lagi bila ingin mencoba.");
        return;}
      if(k==="auth/popup-blocked"||k==="auth/operation-not-supported-in-this-environment"
        ||k==="auth/web-storage-unsupported"||k==="auth/internal-error"){
        googleMenggantung=true;
        if(kodePairing)tahapPairing("popup Google terhalang ("+k+"), ketuk tombol kirim sekali lagi untuk cara pengalihan");
        pesan("Popup Google terhalang browser, jadi sesi belum tersimpan. Izinkan popup untuk situs ini lalu ketuk Masuk dengan Google lagi — atau ketuk sekali lagi untuk cara pengalihan halaman.");
        return;}
      pesan(galat(e));});
};
$("akKeluar").onclick=function(){
  denganAuth(function(){keluarSengaja=true;auth().signOut().then(function(){
    pesan("Sudah keluar. Adzan offline di HP ini tetap jalan seperti biasa.");});});
};

/* ---------- Simpan per fitur (dipakai halaman) ---------- */
window.akunSimpanPengaturan=function(pg){
  if(!window.__uid||menerapkanRemote)return;
  var uidSaya=window.__uid;
  fbJanji.then(function(fb){if(!fb||window.__uid!==uidSaya)return;
    dbUser().child("pengaturan").set({getar:!!pg.getar,pengingatMenit:pg.pengingatMenit||0,
      senyapOtomatis:!!pg.senyapOtomatis,suara:pg.suara||"penuh",
      suaraAdzan:pg.suaraAdzan||"bawaan",updatedAt:Date.now()}).catch(gagalToast("menyimpan pengaturan"));});
};
window.akunSimpanLokasi=function(lat,lon,nama){
  if(!window.__uid||menerapkanRemote)return;
  var kunci=Number(lat).toFixed(4)+","+Number(lon).toFixed(4);
  if(kunci===lokasiTerakhir)return;lokasiTerakhir=kunci;
  var uidSaya=window.__uid;
  fbJanji.then(function(fb){if(!fb||window.__uid!==uidSaya)return;
    dbUser().child("lokasi").set({lat:Number(lat),lon:Number(lon),
      nama:String(nama||"").slice(0,120),
      tz:(Intl.DateTimeFormat().resolvedOptions().timeZone||"Asia/Jakarta"),
      updatedAt:Date.now()}).catch(gagalToast("menyimpan lokasi"));});
};
function simpanTerakhirBaca(surah,nama,ayat){
  if(!wajibLogin("Penanda Quran"))return false;
  var v={surah:Number(surah),nama:String(nama||"").slice(0,80),ayat:Number(ayat),updatedAt:Date.now()};
  data.quran=data.quran||{};data.quran.terakhir=v;
  try{localStorage.setItem("religizzPenanda",JSON.stringify({surah:v.surah,nama:v.nama,ayat:v.ayat}));}catch(e){}
  var uidSaya=window.__uid;
  fbJanji.then(function(fb){if(fb&&window.__uid===uidSaya)
    dbUser().child("quran/terakhir").set(v).catch(gagalToast("menyimpan penanda Quran"));});
  umumkan();return true;
}
function togglePenandaAyat(surah,nama,ayat){
  if(!wajibLogin("Penanda ayat Quran"))return null;
  var kunci=Number(surah)+"_"+Number(ayat);
  data.quran=data.quran||{};data.quran.penanda=data.quran.penanda||{};
  var ada=!!data.quran.penanda[kunci];
  if(ada)delete data.quran.penanda[kunci];
  else data.quran.penanda[kunci]={surah:Number(surah),nama:String(nama||"").slice(0,80),
    ayat:Number(ayat),updatedAt:Date.now()};
  var uidSaya=window.__uid;
  fbJanji.then(function(fb){if(!fb||window.__uid!==uidSaya)return;
    var ref=dbUser().child("quran/penanda/"+kunci);
    (ada?ref.remove():ref.set(data.quran.penanda[kunci])).catch(gagalToast("menyimpan penanda ayat"));});
  umumkan();return !ada;
}
function toggleDoaFavorit(judul){
  if(!wajibLogin("Doa favorit"))return null;
  var kunci=slug(judul),ada=!!data.doaFavorit[kunci];
  if(ada)delete data.doaFavorit[kunci];
  else data.doaFavorit[kunci]={judul:String(judul||"").slice(0,120),updatedAt:Date.now()};
  var uidSaya=window.__uid;
  fbJanji.then(function(fb){if(!fb||window.__uid!==uidSaya)return;
    var ref=dbUser().child("doaFavorit/"+kunci);
    (ada?ref.remove():ref.set(data.doaFavorit[kunci])).catch(gagalToast("menyimpan doa favorit"));});
  umumkan();return !ada;
}
function koordinatKunci(v){
  var teks=Number(v).toFixed(4);
  /* minus TIDAK dibuang (lat -6 != lat 6): awalan "m" untuk negatif;
     positif tetap format lama supaya favorit lama tetap cocok. */
  return (teks.charAt(0)==="-"?"m":"")+teks.replace(/[^0-9]/g,"");
}
function kunciMasjid(m){
  var akhir="_"+koordinatKunci(m.lat)+"_"+koordinatKunci(m.lon);
  var awal=slug(m.nama).slice(0,Math.max(1,80-akhir.length)).replace(/-+$/,"")||"masjid";
  return awal+akhir; /* total <= 80 char, sesuai rules masjidFavorit */
}
var migrasiMasjidDicoba={};
function terapkanMasjidFavorit(v){
  var masuk=v||{},hasil={},updates={},adaUpdate=false;
  Object.keys(masuk).forEach(function(k){
    var m=masuk[k];
    if(!m||typeof m.lat!=="number"||typeof m.lon!=="number"){hasil[k]=m;return;}
    var baru=kunciMasjid(m);
    if(baru===k){hasil[k]=m;return;}
    /* kunci lama (minus dibuang / >80): normalkan + migrasi sekali */
    if(!masuk[baru]&&!hasil[baru])hasil[baru]=m;
    if(!migrasiMasjidDicoba[k]){
      migrasiMasjidDicoba[k]=true;adaUpdate=true;
      if(!masuk[baru])updates[baru]=m;
      updates[k]=null;
    }
  });
  data.masjidFavorit=hasil;
  if(adaUpdate&&window.__uid)
    dbUser().child("masjidFavorit").update(updates)
      .catch(gagalToast("menyimpan masjid favorit"));
}
function toggleMasjidFavorit(m){
  if(!wajibLogin("Masjid favorit"))return null;
  var kunci=kunciMasjid(m),ada=!!data.masjidFavorit[kunci];
  if(ada)delete data.masjidFavorit[kunci];
  else data.masjidFavorit[kunci]={nama:String(m.nama||"Masjid / Musholla").slice(0,160),
    alamat:String(m.alamat||"").slice(0,300),lat:Number(m.lat),lon:Number(m.lon),
    jenis:m.jenis==="musholla"?"musholla":"masjid",updatedAt:Date.now()};
  var uidSaya=window.__uid;
  fbJanji.then(function(fb){if(!fb||window.__uid!==uidSaya)return;
    var ref=dbUser().child("masjidFavorit/"+kunci);
    (ada?ref.remove():ref.set(data.masjidFavorit[kunci])).catch(gagalToast("menyimpan masjid favorit"));});
  umumkan();return !ada;
}

/* ---------- Terapkan data remote ---------- */
function terapkanPengaturan(pg){
  data.pengaturan=pg||null;if(!pg)return;
  menerapkanRemote=true;
  try{
    if(pg.suaraAdzan)localStorage.setItem("religizzSuaraAdzan",pg.suaraAdzan);
    if(window.ReligizzAndroid&&window.ReligizzAndroid.simpanPengaturan){
      try{window.ReligizzAndroid.simpanPengaturan(!!pg.getar,pg.pengingatMenit||0,
        !!pg.senyapOtomatis,pg.suara||"penuh",pg.suaraAdzan||"bawaan");}
      catch(e){try{window.ReligizzAndroid.simpanPengaturan(!!pg.getar,pg.pengingatMenit||0,
        !!pg.senyapOtomatis,pg.suara||"penuh");}catch(e2){}}
    }
    if(window.segarkanPanelPengaturan)window.segarkanPanelPengaturan(pg);
  }catch(e){}
  menerapkanRemote=false;
}
function terapkanLokasi(lok){
  data.lokasi=lok||null;
  if(!lok||typeof lok.lat!=="number"||typeof lok.lon!=="number")return;
  menerapkanRemote=true;
  try{lokasiTerakhir=lok.lat.toFixed(4)+","+lok.lon.toFixed(4);
    if(window.terapkanLokasiAkun)window.terapkanLokasiAkun(lok.lat,lok.lon,lok.nama);
  }catch(e){}
  menerapkanRemote=false;
}
function terapkanQuran(q){
  data.quran=q||null;
  if(q&&q.terakhir){try{localStorage.setItem("religizzPenanda",JSON.stringify(
    {surah:q.terakhir.surah,nama:q.terakhir.nama,ayat:q.terakhir.ayat}));}catch(e){}}
}
function dengarkan(ref,fn){
  var uidSaya=window.__uid;refs.push(ref);
  ref.on("value",function(s){
    if(window.__uid!==uidSaya)return;
    fn(s.val());umumkan();
  },function(){
    if(window.__uid===uidSaya)
      toastAkun("\u26A0\uFE0F Gagal memuat data akun, cek koneksi lalu coba lagi");
  });
}
function matikanListener(){
  refs.forEach(function(r){try{r.off();}catch(e){}});refs=[];
}
var uidSinkron=null,keluarSengaja=false;
function mulaiSinkron(user){
  if(!user)return;
  if(uidSinkron===user.uid&&window.__uid===user.uid){
    $("akBelum").hidden=true;$("akSudah").hidden=false;return;}
  if(uidSinkron&&uidSinkron!==user.uid){
    /* Ganti akun: listener akun lama WAJIB off dulu supaya datanya
       tidak menimpa akun baru; penanda lokal akun lama dibuang. */
    matikanListener();
    data={quran:null,doaFavorit:{},masjidFavorit:{},pengaturan:null,lokasi:null};
    lokasiTerakhir="";migrasiMasjidDicoba={};
    try{localStorage.removeItem("religizzPenanda");}catch(e){}
    if(window.segarkanPanelPengaturan)window.segarkanPanelPengaturan(null);
  }else if(refs.length)matikanListener();
  uidSinkron=user.uid;
  window.__uid=user.uid;
  if(kodePairing&&!iosLayarUtama()){
    /* Halaman penyerahan dari Safari: tombol Google harus tetap terlihat
       walau Safari sudah login, supaya token bisa diserahkan. */
    $("akBelum").hidden=false;$("akSudah").hidden=true;
  }else{$("akBelum").hidden=true;$("akSudah").hidden=false;}
  $("akEmailSaya").textContent=user.email||"";
  var ba=$("btnAkun")||btnAkun;
  if(ba){ba.textContent="👤";ba.title="Akun: "+(user.email||"");ba.classList.add("aktif");}
  if(window.dengarSholat)window.dengarSholat();
  var ref=dbUser();
  ref.child("profil").update({email:user.email||"",nama:(user.displayName||"").slice(0,80),
    provider:(user.providerData&&user.providerData[0]&&user.providerData[0].providerId)||"password",
    updatedAt:Date.now()}).catch(gagalToast("menyimpan profil akun"));
  var uidSaya=user.uid;
  ref.once("value").then(function(snap){
    if(window.__uid!==uidSaya)return;
    var v=snap.val()||{};
    if(!v.pengaturan){ /* login pertama: isi dari HP ini */
      var pg=null;
      try{if(window.ReligizzAndroid&&window.ReligizzAndroid.ambilPengaturan)
        pg=JSON.parse(window.ReligizzAndroid.ambilPengaturan());}catch(e){}
      pg=pg||{getar:true,pengingatMenit:10,senyapOtomatis:false,suara:"penuh",
        suaraAdzan:localStorage.getItem("religizzSuaraAdzan")||"bawaan"};
      window.akunSimpanPengaturan(pg);
    }
    if(!v.quran){ /* penanda lokal lama ikut naik ke akun */
      try{var p=JSON.parse(localStorage.getItem("religizzPenanda")||"null");
        if(p&&p.surah&&p.ayat)simpanTerakhirBaca(p.surah,p.nama,p.ayat);}catch(e){}
    }
  }).catch(gagalToast("memuat data akun"));
  dengarkan(ref.child("pengaturan"),terapkanPengaturan);
  dengarkan(ref.child("lokasi"),terapkanLokasi);
  dengarkan(ref.child("quran"),terapkanQuran);
  dengarkan(ref.child("doaFavorit"),function(v){data.doaFavorit=v||{};});
  dengarkan(ref.child("masjidFavorit"),terapkanMasjidFavorit);
  umumkan();
}
function berhentiSinkron(dariLogout){
  uidSinkron=null;
  window.__uid=null;
  migrasiMasjidDicoba={};
  if(dariLogout){
    /* Penanda lokal akun yang keluar dibuang supaya tidak bocor /
       ikut naik ke akun berikut yang login di HP ini. */
    try{localStorage.removeItem("religizzPenanda");}catch(e){}
  }
  $("akBelum").hidden=false;$("akSudah").hidden=true;
  var ba2=$("btnAkun")||btnAkun;
  if(ba2){ba2.title="Akun Religizz";ba2.classList.remove("aktif");}
  matikanListener();
  lokasiTerakhir="";data={quran:null,doaFavorit:{},masjidFavorit:{},pengaturan:null,lokasi:null};
  if(window.dengarSholat)window.dengarSholat();
  if(window.segarkanPanelPengaturan)window.segarkanPanelPengaturan(null);
  umumkan();
}
fbJanji.then(function(fb){
  if(!fb)return;
  var dariRedirect=false;
  try{dariRedirect=sessionStorage.getItem("religizzGoogleRedirect")==="1";}catch(e){}
  if(dariRedirect)buka("⏳ Memproses login Google…");
  if(kodePairing&&!iosLayarUtama()&&!window.__uid)
    buka("Ketuk \u201CMasuk Google & Kirim ke Layar Utama\u201D di bawah. Setelah berhasil, kembali ke aplikasi Religizz di Layar Utama.");
  if(iosLayarUtama()&&ambilPairingTertunda())lanjutkanPairingTertunda();
  try{auth().getRedirectResult().then(function(hasil){
      if(hasil&&hasil.user){simpanTandaRedirect(false);mulaiSinkron(hasil.user);
        var idtR=hasil.credential&&hasil.credential.idToken;
        try{localStorage.removeItem("religizzPairingRedirect");}catch(e){}
        if(kodePairing&&idtR)kirimPairing(idtR).then(function(ok){
          pesan(ok?"\u2705 Berhasil masuk dengan Google. Sekarang kembali ke aplikasi Religizz di Layar Utama \u2014 di sana sudah terbaca login."
            :"Login Google berhasil, tapi penyerahan ke Layar Utama gagal. Ketuk tombolnya sekali lagi ya.");});
        else pesan("✅ Berhasil masuk dengan Google.");}
      else if(dariRedirect)setTimeout(function(){
        if(!window.__uid){simpanTandaRedirect(false);
          pesan("Login Google belum berhasil di browser ini, kemungkinan penyimpanan pihak ketiga diblokir. Buka Religizz di Chrome lalu coba lagi, atau masuk pakai email + password.");}
      },3000);
    }).catch(function(e){simpanTandaRedirect(false);if(dariRedirect)buka();pesan(galat(e));});}
  catch(e){simpanTandaRedirect(false);}
  auth().onAuthStateChanged(function(user){
    if(user){keluarSengaja=false;mulaiSinkron(user);
      if(kodePairing&&!iosLayarUtama()&&!pairingTerkirim)
        buka("Kamu sudah login Google di Safari. Ketuk \u201CMasuk Google & Kirim ke Layar Utama\u201D di bawah supaya loginnya terbaca di aplikasi Layar Utama.");
      return;}
    if(keluarSengaja){keluarSengaja=false;berhentiSinkron(true);return;}
    /* Null sesaat bisa muncul saat persistence/redirect diproses;
       cek ulang currentUser sebelum menganggap belum login. */
    setTimeout(function(){
      var u=null;try{u=auth().currentUser;}catch(e){}
      if(u)mulaiSinkron(u);else berhentiSinkron();
    },1200);});
  document.addEventListener("visibilitychange",function(){
    if(document.visibilityState!=="visible")return;
    try{var u=auth().currentUser;
      if(u&&window.__uid!==u.uid)mulaiSinkron(u);}catch(e){}});
});

tampilkanTahapTerakhir();
window.ReligizzAkun={
  buka:buka,wajibLogin:wajibLogin,slug:slug,kunciMasjid:kunciMasjid,
  simpanTerakhirBaca:simpanTerakhirBaca,togglePenandaAyat:togglePenandaAyat,
  toggleDoaFavorit:toggleDoaFavorit,toggleMasjidFavorit:toggleMasjidFavorit,
  data:function(){return data;},
  uid:function(){return window.__uid||null;}
};
})();
