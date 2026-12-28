/* HEADER BERSAMA RELIGIZZ — SATU SUMBER, SEMUA HALAMAN SAMA.
   Perintah permanen Fariz 2026-12-28: header + tombol semua halaman Religizz
   harus sama persis, termasuk halaman baru. Halaman baru WAJIB memuat file ini:
   <script src="ikon.js?v=20261228b"></script>,
   <script src="akun-bersama.js?v=20261228c"></script>, lalu
   <script src="header-bersama.js?v=20261228e" defer></script> sebelum </body>,
   dengan struktur <header><div class="logo"><a href="./">…</a></div><nav></nav><div class="hdr-aksi"></div></header>
   Navigasi (kesepakatan Fariz 2026-12-28): logo klik = Beranda; header HP
   hanya 🔔 👤 🧭 (Pengaturan + tema ada di panel Akun); desktop nav +
   🔔 🌙 👤 ⚙️; menu bawah HP: Quran, Sholat, Masjid, Makkah, Doa, Agenda
   (tanpa Beranda, karena logo sudah Beranda). */
(function(){
"use strict";
var NAV=[["./#adzan","🕐 Jadwal Adzan",""],["./#agendaAdmin","🗓️ Agenda",""],["./#artikel","📰 Artikel",""],
["quran.html","📖 Quran","quran.html"],["sholat.html?v=20261226c","🧎 Sholat","sholat.html"],["masjid.html","🕌 Masjid","masjid.html"],
["makkah-madinah.html","🕋 Makkah & Madinah","makkah-madinah.html"],["doa.html","🤲 Doa","doa.html"],
["https://farizgenz.github.io/farizgenz/","🏠 farizgenz",""]];
var BAWAH=[["quran.html","quran","📖","Quran"],
["sholat.html?v=20261226c","sholat","🧎","Sholat"],["masjid.html","masjid","🕌","Masjid"],
["makkah-madinah.html","makkah","🕋","Makkah"],["doa.html","doa","🤲","Doa"],
["./?fitur=agenda","agenda","✅","Agenda"]];
var TOMBOL=[["btnNotifHdr","🔔","Notifikasi adzan dan artikel baru","Notifikasi adzan & artikel baru"],
["btnTema","🌙","Mode gelap / terang","Mode gelap / terang"],
["btnAkun","👤","Akun Religizz","Akun Religizz"],
["btnPengaturan","⚙️","Pengaturan adzan","Pengaturan adzan"],
["btnAgendaHdr","✅","Agenda Sholat","Agenda Sholat"],
["btnKiblatHdr","🧭","Arah Kiblat","Arah Kiblat"]];
function siap(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn();}
siap(function(){
  var header=document.querySelector("header");if(!header)return;
  /* CSS seragam */
  if(!document.getElementById("headerBersamaCss")){
    var st=document.createElement("style");st.id="headerBersamaCss";
    st.textContent=
    "header .hdr-aksi{display:flex;gap:8px;align-items:center;margin-left:6px;flex:none}"+
    "header .hdr-aksi button{width:44px;height:44px;border-radius:50%;border:1.5px solid #e8c96a;background:#fff;font-size:1.25rem;padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;flex:none}"+
    "header .hdr-aksi button.aktif{background:linear-gradient(135deg,#d4a017,#b8860b);border-color:#b8860b}"+
    "#btnAgendaHdr,#btnKiblatHdr{display:none!important;background:transparent!important;box-shadow:none!important}"+
    "#btnHamburger{display:none!important}"+
    "html[data-tema=\"gelap\"] header .hdr-aksi button{background:#262115;border-color:#8a6508}"+
    "@media(max-width:760px){header{flex-wrap:nowrap!important;gap:6px!important;padding:10px 10px!important}"+
    "header nav{display:none!important}header .logo{flex:none}header #logoImg{height:44px!important;max-width:104px!important}"+
    "header .hdr-aksi{margin-left:auto!important;gap:6px!important}"+
    "header .hdr-aksi button{width:38px!important;height:38px!important;font-size:1rem!important}"+
    "#btnTema,#btnPengaturan,#btnAgendaHdr{display:none!important}"+
    "#btnKiblatHdr{display:inline-flex!important}}";
    document.head.appendChild(st);
  }
  /* Nav desktop identik */
  var nav=header.querySelector("nav");
  if(!nav){nav=document.createElement("nav");header.appendChild(nav);}
  var path=location.pathname;
  nav.innerHTML=NAV.map(function(n){
    var aktif=n[2]&&(path.indexOf(n[2])>-1||(n[2]==="quran.html"&&path.indexOf("surat.html")>-1))?' class="aktif"':"";
    return '<a href="'+n[0]+'"'+aktif+'>'+n[1]+"</a>";
  }).join("");
  /* Logo klik = Beranda (menu Beranda di bawah sudah dihapus) */
  var logoA=header.querySelector(".logo a");
  if(logoA){logoA.setAttribute("href","./");logoA.setAttribute("aria-label","Beranda Religizz");}
  /* Tombol identik, urutan tetap (HP: hanya 🔔 👤 🧭 yang tampil) */
  var aksi=header.querySelector(".hdr-aksi");
  if(!aksi){aksi=document.createElement("div");aksi.className="hdr-aksi";header.appendChild(aksi);}
  TOMBOL.forEach(function(t){
    var b=document.getElementById(t[0]);
    if(!b){b=document.createElement("button");b.id=t[0];b.type="button";b.textContent=t[1];}
    b.setAttribute("aria-label",t[2]);if(!b.title)b.title=t[3];
    b.removeAttribute("style");
    aksi.appendChild(b); /* append berurutan = urutan tetap */
  });
  var ham=document.getElementById("btnHamburger");if(ham)ham.remove();
  /* Fungsi tombol di halaman tanpa panel: ke Beranda + buka panelnya */
  function ke(url){location.href=url;}
  var akun=document.getElementById("btnAkun"),pg=document.getElementById("btnPengaturan");
  if(!document.getElementById("panelAkun"))akun.onclick=function(){ke("./?akun=1");};
  if(!document.getElementById("panelPengaturan"))pg.onclick=function(){ke("./?pengaturan=1");};
  var ag=document.getElementById("btnAgendaHdr"),kb=document.getElementById("btnKiblatHdr");
  ag.onclick=function(){if(typeof window.bukaFitur==="function")window.bukaFitur("agenda");else ke("./?fitur=agenda");};
  kb.onclick=function(){if(typeof window.bukaFitur==="function")window.bukaFitur("kiblat");else ke("./?fitur=kiblat");};
  /* Menu bawah identik */
  var bawah=document.getElementById("menuBawah");
  if(bawah){
    var tanda=[].map.call(bawah.querySelectorAll("a"),function(a){return a.dataset.bawah+"="+(a.getAttribute("href")||"");}).join(",");
    if(tanda!==BAWAH.map(function(n){return n[1]+"="+n[0];}).join(","))
    bawah.innerHTML=BAWAH.map(function(n){
      return '<a href="'+n[0]+'" data-bawah="'+n[1]+'"><span class="mb-ikon">'+n[2]+"</span>"+n[3]+"</a>";
    }).join("");
    var aktif=path.indexOf("makkah-madinah.html")>-1?"makkah":path.indexOf("masjid.html")>-1?"masjid":
      path.indexOf("sholat.html")>-1?"sholat":path.indexOf("doa.html")>-1?"doa":
      (path.indexOf("quran.html")>-1||path.indexOf("surat.html")>-1)?"quran":
      (new URLSearchParams(location.search).get("fitur")==="agenda"?"agenda":"");
    bawah.querySelectorAll("a").forEach(function(a){a.classList.toggle("aktif",a.dataset.bawah===aktif);});
  }
  /* Tiba dari halaman lain: buka panel Akun/Pengaturan */
  var q=new URLSearchParams(location.search);
  if(q.get("akun")==="1"&&document.getElementById("panelAkun"))setTimeout(function(){akun.click();},400);
  if(q.get("pengaturan")==="1"&&document.getElementById("panelPengaturan"))setTimeout(function(){pg.click();},400);
});
})();
