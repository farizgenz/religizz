/* QURAN BERSAMA RELIGIZZ — daftar 114 surat (quran.html) + pembaca tiap
   surat (surat.html?no=N&ayat=M). Dipindah dari Beranda 2026-12-28 atas
   permintaan Fariz: Quran halaman baru, tiap surat halaman baru.
   Penanda terakhir/📌 memakai akun (akun-bersama.js) dan sinkron antar HP.
   Header tetap satu sama semua halaman (header-bersama.js). */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const esc=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Quran
let daftarSurah=[];
async function muatDaftarSurah(){
  if(daftarSurah.length)return daftarSurah;
  try{
    const r=await fetch("https://api.alquran.cloud/v1/surah");const j=await r.json();daftarSurah=j.data;
    try{
      const r2=await fetch("https://equran.id/api/v2/surat");const j2=await r2.json();
      const peta={};(j2.data||[]).forEach(x=>peta[x.nomor]=x);
      daftarSurah.forEach(x=>{const e=peta[x.number];if(e){x.namaIndo=e.namaLatin;x.artiIndo=e.arti;}});
    }catch(e){}
    if($("surahList"))paintSurah($("cariSurah")?$("cariSurah").value:"");
  }catch(e){if($("surahList"))$("surahList").innerHTML='<p class="note">Gagal memuat daftar surah, cek koneksi lalu refresh.</p>';}
  return daftarSurah;
}
const ALIAS_SURAH={1:"alfatihah fatihah",2:"albaqarah baqarah",3:"aliimran imran",18:"alkahfi kahfi",19:"maryam",36:"yasin yasiin",55:"arrahman rahman",56:"alwaqiah waqiah",67:"almulk mulk",78:"annaba naba",97:"alqadr qadr lailatulqadar",105:"alfil fil",108:"alkautsar kautsar",112:"alikhlas ikhlas",113:"alfalaq falaq",114:"annas nas"};
const normSurah=x=>String(x||"").toLowerCase().replace(/[^a-z0-9]/g,"");
function paintSurah(q){
  const nq=normSurah(q);
  const list=daftarSurah.filter(s=>!nq||normSurah(s.englishName).includes(nq)||normSurah(s.namaIndo).includes(nq)||normSurah(s.artiIndo).includes(nq)||normSurah(s.englishNameTranslation).includes(nq)||(ALIAS_SURAH[s.number]||"").split(" ").some(a=>a.includes(nq))||String(s.number)===nq);
  $("surahList").innerHTML=list.map(s=>'<a class="surah-item" href="surat.html?no='+s.number+'"><span class="surah-no">'+s.number+'</span><span class="surah-info"><b>'+esc(s.namaIndo||s.englishName)+'</b><small>'+esc(s.artiIndo||s.englishNameTranslation)+' · '+s.numberOfAyahs+' ayat · '+(s.revelationType==="Meccan"?"Makkiyah":"Madaniyah")+'</small></span><span class="surah-arab">'+esc(s.name)+'</span></a>').join("")||'<p class="note">Surah tidak ditemukan.</p>';
}
const ANGKA_ARAB="٠١٢٣٤٥٦٧٨٩";
const angkaArab=n=>String(n).split("").map(d=>ANGKA_ARAB[Number(d)]).join("");
const akhirAyat=n=>'<span class="akhir-ayat" aria-label="Akhir ayat '+n+'">'+angkaArab(n)+'</span>';
function warnaTajwid(teks){
  // Format API AlQuran Cloud: [h:1[ٱ] atau [l[ل] — kode, nomor opsional, lalu huruf di dalam kurung
  const WARNA={h:"#9333ea",s:"#9333ea",l:"#9333ea",f:"#9333ea",c:"#9333ea",
    n:"#c0392b",p:"#c0392b",m:"#c0392b",o:"#c0392b",q:"#2563eb",
    g:"#1e7a46",a:"#1e7a46",u:"#1e7a46",w:"#1e7a46",d:"#1e7a46",b:"#1e7a46",i:"#1e7a46"};
  return esc(teks).replace(/\[([a-z])(?::\d+)?\[([^\]]*)\]/g,
    (m,k,isi)=>'<span style="color:'+(WARNA[k]||"#9333ea")+'">'+isi+'</span>');
}
async function bukaSurah(no,keAyat){
  hentikanPutarSurat();if(audioAyat){audioAyat.pause();resetAudioBtn();}
  $("quranIsi").innerHTML='<p class="note">⏳ Memuat surah…</p>';
  try{
    const r=await fetch("https://api.alquran.cloud/v1/surah/"+no+"/editions/quran-tajweed,en.transliteration,id.indonesian");
    const j=await r.json();const[arab,latin,arti]=j.data;
    const infoIndo=daftarSurah.find(x=>x.number===arab.number)||{};
    surahAktif={no:arab.number,nama:infoIndo.namaIndo||arab.englishName,namaArab:arab.name,artiNama:infoIndo.artiIndo||arab.englishNameTranslation,turun:arab.revelationType,jumlah:arab.numberOfAyahs,
      halaman:(arab.ayahs[arab.ayahs.length-1].page-arab.ayahs[0].page+1),
      ayat:arab.ayahs.map((a,i)=>({no:a.numberInSurah,global:a.number,juz:a.juz,halaman:a.page,arab:bersihArab(a.text),latin:latin.ayahs[i].text,arti:arti.ayahs[i].text}))};
    const penanda=ambilPenanda();
    $("quranIsi").innerHTML="<h3 style='color:#8a6508'>"+arab.number+". "+esc(surahAktif.nama)+" ("+esc(surahAktif.artiNama)+") — "+esc(arab.name)+"</h3>"
     +'<div id="pemutarSurat"><button type="button" id="btnPutarSurat" aria-label="Putar surat ini">▶ Putar</button>'
     +'<span class="tengah-pemutar"><span id="namaSuratPemutar">'+arab.number+'. '+esc(surahAktif.nama)+'</span><span id="infoAyatDiputar">'+arab.numberOfAyahs+' ayat · Mishary Alafasy</span>'
     +'<span class="bar-ayat"><span id="isiBarAyat" style="display:block"></span></span></span>'
     +'<button type="button" id="btnStopSurat" disabled aria-label="Stop" title="Stop">⏹</button></div>' 
     +arab.ayahs.map((a,i)=>{
       const ditandai=penanda&&penanda.surah===arab.number&&penanda.ayat===a.numberInSurah;
       const penandaTersimpan=!!(window.ReligizzAkun&&ReligizzAkun.data().quran&&ReligizzAkun.data().quran.penanda&&ReligizzAkun.data().quran.penanda[arab.number+"_"+a.numberInSurah]);
       return '<div class="ayat'+(ditandai?" ayat-penanda":"")+'" id="ayat-'+a.numberInSurah+'"><span class="nomor">'+a.numberInSurah+'</span>'
       +(ditandai?'<span class="label-penanda">🔖 Terakhir dibaca</span>':"")
       +(penandaTersimpan?'<span class="label-penanda">📌 Penanda</span>':"")
       +'<div class="arab">'+warnaTajwid(a.text)+' '+akhirAyat(a.numberInSurah)+'</div>'
       +'<div class="latin">'+esc(latin.ayahs[i].text)+'</div><div class="arti">'+esc(arti.ayahs[i].text)+'</div>'
       +'<button type="button" class="btn-tools-ayat" data-tools-ayat="'+a.numberInSurah+'" aria-expanded="false" aria-label="Tampilkan tombol ayat '+a.numberInSurah+'"><span aria-hidden="true">⋯</span><small>Menu ayat</small><span class="panah-tools" aria-hidden="true">⌄</span></button>'
       +'<div class="ayat-tools">'
       +'<button type="button" data-tool="audio" data-ayat="'+a.numberInSurah+'" title="Dengarkan ayat ini saja"><span class="audio-ikon">🔊</span><small>Audio</small></button>'
       +'<button type="button" data-tool="mulai" data-ayat="'+a.numberInSurah+'" title="Putar dari ayat ini sampai akhir surat"><span>▶️</span><small>Mulai</small></button>'
       +'<button type="button" data-tool="penanda" data-ayat="'+a.numberInSurah+'" title="Tandai terakhir dibaca (akun)">🔖<small>Terakhir</small></button>'
       +'<button type="button" data-tool="tandai" data-ayat="'+a.numberInSurah+'" class="'+(penandaTersimpan?"penanda-tersimpan":"")+'" aria-pressed="'+penandaTersimpan+'" title="'+(penandaTersimpan?"Penanda tersimpan — ketuk untuk menghapus":"Penanda ayat (akun)")+'">📌<small>Penanda</small></button>'
       +'<button type="button" data-tool="copy" data-ayat="'+a.numberInSurah+'" title="Copy ayat">📋<small>Copy</small></button>'
       +'<button type="button" data-tool="share" data-ayat="'+a.numberInSurah+'" title="Bagikan ayat">📤<small>Share</small></button>'
       +'<button type="button" data-tool="mata" data-ayat="'+a.numberInSurah+'" title="Sembunyikan/tampilkan latin & terjemahan"><span class="mata-ikon">👁️</span><small>Latin</small></button>'
       +'<button type="button" data-tool="info" data-ayat="'+a.numberInSurah+'" title="Rincian ayat & surah">ℹ️<small>Rincian</small></button>'
       +'</div></div>';}).join("");
    document.querySelectorAll("[data-tool]").forEach(b=>b.onclick=()=>toolAyat(b.dataset.tool,Number(b.dataset.ayat),b));
    document.querySelectorAll("[data-tools-ayat]").forEach(b=>b.onclick=()=>{
      const tools=b.nextElementSibling;const buka=!tools.classList.contains("buka");
      document.querySelectorAll(".ayat-tools.buka").forEach(x=>x.classList.remove("buka"));
      document.querySelectorAll("[data-tools-ayat]").forEach(x=>{x.setAttribute("aria-expanded","false");x.querySelector("small").textContent="Menu ayat";});
      if(buka){tools.classList.add("buka");b.setAttribute("aria-expanded","true");b.querySelector("small").textContent="Tutup menu";}
    });
    $("btnPutarSurat").onclick=togglePutarSurat;
    $("btnStopSurat").onclick=()=>{hentikanPutarSurat();toastQuran("⏹ Pemutaran surat dihentikan");};
    const hdr=document.querySelector("header");if(hdr)$("pemutarSurat").style.top=(hdr.offsetHeight+8)+"px";
    document.title=arab.number+". "+surahAktif.nama+" — Quran Religizz";
    const judul=$("judulSurat");if(judul)judul.textContent="📖 "+arab.number+". "+surahAktif.nama;
    const info=$("infoSurat");if(info)info.textContent=surahAktif.artiNama+" · "+arab.numberOfAyahs+" ayat · "+(arab.revelationType==="Meccan"?"Makkiyah":"Madaniyah")+" · "+arab.name;
    paintNavSurat(arab.number);
    if(keAyat){const el=$("ayat-"+keAyat);if(el)setTimeout(()=>gulirKeAyat(el),150);}
    else window.scrollTo({top:0});
  }catch(e){$("quranIsi").innerHTML='<p class="note">Gagal memuat surah, coba lagi.</p>';}
}
let surahAktif=null;
const URUTAN_WAHYU=[96,68,73,74,1,111,81,87,92,89,93,94,103,100,108,102,107,109,105,113,114,112,53,80,97,91,85,95,106,101,75,104,77,50,90,86,54,38,7,72,36,25,35,19,20,56,26,27,28,17,10,11,12,15,6,37,31,34,39,40,41,42,43,44,45,46,51,88,18,16,71,14,21,23,32,52,67,69,70,78,79,82,84,30,29,83,2,8,3,33,60,4,99,57,47,13,55,76,65,98,59,24,22,63,58,49,66,64,61,62,48,5,9,110];
function bersihArab(t){return String(t||"").replace(/\[[a-z](?::\d+)?\[([^\]]*)\]/g,"$1").trim();}
function ambilPenanda(){try{return JSON.parse(localStorage.getItem("religizzPenanda")||"null");}catch(e){return null;}}
function toastQuran(pesan){
  let t=$("toastQuran");
  if(!t){t=document.createElement("div");t.id="toastQuran";t.style.cssText="position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#14532d;color:#fff;padding:12px 20px;border-radius:999px;font-weight:700;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center";document.body.appendChild(t);}
  t.textContent=pesan;t.style.display="block";clearTimeout(t._timer);t._timer=setTimeout(()=>t.style.display="none",2600);
}
function paintPenandaBanner(){
  const box=$("penandaBanner");if(!box)return;
  const p=ambilPenanda();
  const penanda=(window.ReligizzAkun&&ReligizzAkun.data().quran&&ReligizzAkun.data().quran.penanda)||{};
  const daftar=Object.values(penanda).sort((a,b)=>a.surah-b.surah||a.ayat-b.ayat);
  let h="";
  if(p)h+='<div class="card" style="margin-bottom:12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span>🔖 Terakhir dibaca: <b>'+esc(p.nama)+' ayat '+p.ayat+'</b>'+(window.__uid?"":" (masuk akun agar sama di HP lain)")+'</span><a class="btn" href="surat.html?no='+p.surah+'&ayat='+p.ayat+'" style="text-decoration:none">▶ Lanjutkan</a></div>';
  if(daftar.length)h+='<div class="card penanda-ayatku" style="margin-bottom:12px"><div class="penanda-ayatku-kepala"><b>📌 Penanda ayatku</b>'
    +'<button type="button" class="penanda-panah-kanan" aria-label="Geser daftar penanda ke kanan" title="Geser ke kanan">›</button></div>'
    +'<div class="penanda-ayatku-geser" tabindex="0" aria-label="Daftar penanda ayat, geser ke kanan">'
    +daftar.map(x=>'<a class="btn ghost penanda-ayatku-item" href="surat.html?no='+x.surah+'&ayat='+x.ayat+'">'+esc(x.nama||("Surah "+x.surah))+' : '+x.ayat+'</a>').join("")+'</div></div>';
  box.innerHTML=h;
  const geser=box.querySelector(".penanda-ayatku-geser"),panah=box.querySelector(".penanda-panah-kanan");
  if(geser&&panah){
    const segarkanPanah=()=>{
      const bisaGeser=geser.scrollWidth>geser.clientWidth+4;
      const diUjung=geser.scrollLeft+geser.clientWidth>=geser.scrollWidth-4;
      panah.classList.toggle("tampil",bisaGeser&&!diUjung);
      panah.disabled=!bisaGeser||diUjung;
    };
    panah.onclick=()=>geser.scrollBy({left:Math.max(240,geser.clientWidth*.8),behavior:"smooth"});
    geser.addEventListener("scroll",segarkanPanah,{passive:true});
    requestAnimationFrame(segarkanPanah);
    setTimeout(segarkanPanah,250);
  }
}
function toolAyat(tool,noAyat,btn){
  if(!surahAktif)return;
  const a=surahAktif.ayat.find(x=>x.no===noAyat);if(!a)return;
  if(tool==="penanda"){
    if(!window.ReligizzAkun||!ReligizzAkun.simpanTerakhirBaca(surahAktif.no,surahAktif.nama,noAyat))return;
    document.querySelectorAll(".ayat-penanda").forEach(el=>el.classList.remove("ayat-penanda"));
    document.querySelectorAll(".label-penanda").forEach(el=>{if(el.textContent.indexOf("Terakhir")>-1)el.remove();});
    const el=$("ayat-"+noAyat);el.classList.add("ayat-penanda");
    el.querySelector(".nomor").insertAdjacentHTML("afterend",'<span class="label-penanda">🔖 Terakhir dibaca</span>');
    paintPenandaBanner();toastQuran("🔖 Terakhir dibaca: "+surahAktif.nama+" ayat "+noAyat+" — tersinkron ke akunmu");
  }
  else if(tool==="tandai"){
    if(!window.ReligizzAkun)return;
    const hasil=ReligizzAkun.togglePenandaAyat(surahAktif.no,surahAktif.nama,noAyat);
    if(hasil===null)return;
    toastQuran(hasil?"📌 Penanda ayat disimpan ke akunmu":"📌 Penanda ayat dihapus");
    paintPenandaBanner();segarkanLabelPenanda();
  }
  else if(tool==="mata"){
    const el=$("ayat-"+noAyat);
    const sembunyi=el.classList.toggle("tanpa-latin-arti");
    btn.querySelector(".mata-ikon").textContent=sembunyi?"🙈":"👁️";
  }
  else if(tool==="audio"){putarAudioAyat(a,btn);}
  else if(tool==="mulai"){mulaiPutarSurat(noAyat-1);}
  else if(tool==="copy"){menuCopy(a,btn);}
  else if(tool==="share"){shareAyat(a);}
  else if(tool==="info"){rincianAyat(a);}
}

/* pemutarSuratMulai */
let audioAyat=null,audioBtn=null,audioBerikutnya=null;
let putarSuratState=null; // {idx,total,jeda,gagal}
function resetAudioBtn(){if(audioBtn){const i=audioBtn.querySelector(".audio-ikon");if(i)i.textContent="🔊";}audioBtn=null;}
function urlAudioAyat(a){return "https://cdn.islamic.network/quran/audio/128/ar.alafasy/"+a.global+".mp3";}
function paintPemutar(){
  const btn=$("btnPutarSurat"),info=$("infoAyatDiputar"),bar=$("isiBarAyat"),stop=$("btnStopSurat");
  if(!btn||!info||!surahAktif)return;
  if(!putarSuratState){
    btn.textContent="▶ Putar";
    info.textContent=surahAktif.jumlah+" ayat · Mishary Alafasy";
    if(bar)bar.style.width="0";
    if(stop)stop.disabled=true;
    return;
  }
  const a=surahAktif.ayat[putarSuratState.idx];
  btn.textContent=putarSuratState.jeda?"▶ Lanjut":"⏸ Pause";
  info.textContent=(putarSuratState.jeda?"Jeda · Ayat ":"Ayat ")+a.no+" dari "+putarSuratState.total;
  if(bar)bar.style.width=Math.round((putarSuratState.idx+1)/putarSuratState.total*100)+"%";
  if(stop)stop.disabled=false;
}
function gulirKeAyat(el){
  // Area aman layar: di bawah header/pill kembali (atas) dan di atas
  // pemutar mengambang bawah di HP (bawah). Ayat yang sudah tampil
  // utuh di area aman tidak digeser sama sekali; ayat yang kepotong
  // digeser seminimal mungkin, ayat panjang disejajarkan atasnya.
  const hdr=document.querySelector("header");
  const pemutar=$("pemutarSurat");
  const kembali=document.querySelector(".kembali-surat");
  let atas=12,bawah=12;
  if(hdr&&getComputedStyle(hdr).display!=="none"&&hdr.offsetHeight)atas=hdr.offsetHeight+10;
  else if(kembali&&getComputedStyle(kembali).position==="sticky")atas=kembali.offsetHeight+20;
  if(pemutar){
    const posisi=getComputedStyle(pemutar).position;
    if(posisi==="sticky")atas+=pemutar.offsetHeight+10;
    else if(posisi==="fixed")bawah=pemutar.offsetHeight+24;
  }
  const r=el.getBoundingClientRect();
  const batasBawah=window.innerHeight-bawah;
  let geser=0;
  if(r.height>batasBawah-atas||r.top<atas)geser=r.top-atas;
  else if(r.bottom>batasBawah)geser=r.bottom-batasBawah;
  if(Math.abs(geser)>2)window.scrollTo({top:Math.max(0,window.scrollY+geser),behavior:"smooth"});
}
function sorotAyatDiputar(idx,scroll){
  document.querySelectorAll(".ayat-diputar").forEach(el=>el.classList.remove("ayat-diputar"));
  if(idx==null||!surahAktif)return;
  const el=$("ayat-"+surahAktif.ayat[idx].no);
  if(!el)return;
  el.classList.add("ayat-diputar");
  if(scroll)gulirKeAyat(el);
}
function hentikanPutarSurat(){
  if(audioAyat){audioAyat.onended=null;audioAyat.onerror=null;audioAyat.pause();}
  putarSuratState=null;audioBerikutnya=null;
  resetAudioBtn();sorotAyatDiputar(null,false);paintPemutar();
}
function mulaiPutarSurat(dariIdx){
  if(!surahAktif||!surahAktif.ayat.length)return;
  const idx=Math.max(0,Math.min(dariIdx||0,surahAktif.ayat.length-1));
  putarSuratState={idx:idx,total:surahAktif.ayat.length,jeda:false,gagal:0};
  mainkanAyatSurat(idx,true);
}
function mainkanAyatSurat(idx,scroll){
  if(!putarSuratState||!surahAktif)return;
  const a=surahAktif.ayat[idx];
  if(!a){const nama=surahAktif.nama;hentikanPutarSurat();toastQuran("✅ Selesai memutar surat "+nama);return;}
  putarSuratState.idx=idx;putarSuratState.jeda=false;
  if(audioAyat){audioAyat.onended=null;audioAyat.onerror=null;audioAyat.pause();}
  resetAudioBtn();
  audioAyat=new Audio(urlAudioAyat(a));
  const btnAyat=document.querySelector('[data-tool="audio"][data-ayat="'+a.no+'"]');
  if(btnAyat){audioBtn=btnAyat;const i=btnAyat.querySelector(".audio-ikon");if(i)i.textContent="⏸";}
  sorotAyatDiputar(idx,scroll);
  paintPemutar();
  const berikut=surahAktif.ayat[idx+1];
  audioBerikutnya=berikut?new Audio(urlAudioAyat(berikut)):null;
  if(audioBerikutnya)audioBerikutnya.preload="auto";
  try{
    if("mediaSession" in navigator){
      navigator.mediaSession.metadata=new MediaMetadata({title:surahAktif.nama+" ayat "+a.no+" dari "+putarSuratState.total,artist:"Mishary Alafasy",album:"Religizz Quran"});
      navigator.mediaSession.setActionHandler("pause",togglePutarSurat);
      navigator.mediaSession.setActionHandler("play",togglePutarSurat);
      navigator.mediaSession.setActionHandler("stop",hentikanPutarSurat);
      navigator.mediaSession.setActionHandler("nexttrack",()=>{if(putarSuratState)mainkanAyatSurat(putarSuratState.idx+1,true);});
      navigator.mediaSession.setActionHandler("previoustrack",()=>{if(putarSuratState)mainkanAyatSurat(Math.max(0,putarSuratState.idx-1),true);});
    }
  }catch(e){}
  audioAyat.onended=()=>{if(putarSuratState){putarSuratState.gagal=0;mainkanAyatSurat(idx+1,true);}};
  audioAyat.onerror=()=>{
    if(!putarSuratState)return;
    putarSuratState.gagal++;
    if(putarSuratState.gagal>=3){hentikanPutarSurat();toastQuran("⚠️ Audio gagal dimuat, periksa koneksi lalu coba lagi");return;}
    toastQuran("⚠️ Ayat "+a.no+" gagal dimuat, lanjut ayat berikutnya");
    mainkanAyatSurat(idx+1,true);
  };
  audioAyat.play().catch(()=>{
    if(!putarSuratState)return;
    putarSuratState.jeda=true;resetAudioBtn();paintPemutar();
    toastQuran("⚠️ Audio belum bisa diputar, ketuk ▶ Lanjut");
  });
}
function togglePutarSurat(){
  if(!putarSuratState){mulaiPutarSurat(0);return;}
  if(putarSuratState.jeda){
    putarSuratState.jeda=false;paintPemutar();
    const a=surahAktif.ayat[putarSuratState.idx];
    const btnAyat=document.querySelector('[data-tool="audio"][data-ayat="'+a.no+'"]');
    if(btnAyat){audioBtn=btnAyat;const i=btnAyat.querySelector(".audio-ikon");if(i)i.textContent="⏸";}
    if(audioAyat)audioAyat.play().catch(()=>{putarSuratState.jeda=true;resetAudioBtn();paintPemutar();});
  }else{
    putarSuratState.jeda=true;
    if(audioAyat)audioAyat.pause();
    resetAudioBtn();paintPemutar();
  }
}
function putarAudioAyat(a,btn){
  if(putarSuratState){
    const idxAktif=putarSuratState.idx;
    if(surahAktif&&surahAktif.ayat[idxAktif]&&surahAktif.ayat[idxAktif].no===a.no){togglePutarSurat();return;}
    hentikanPutarSurat();
  }
  if(audioAyat&&audioBtn===btn&&!audioAyat.paused){audioAyat.pause();resetAudioBtn();return;}
  if(audioAyat){audioAyat.onended=null;audioAyat.onerror=null;audioAyat.pause();resetAudioBtn();}
  audioAyat=new Audio(urlAudioAyat(a));
  audioBtn=btn;btn.querySelector(".audio-ikon").textContent="⏸";
  const elAyat=$("ayat-"+a.no);
  if(elAyat){document.querySelectorAll(".ayat-diputar").forEach(x=>x.classList.remove("ayat-diputar"));elAyat.classList.add("ayat-diputar");gulirKeAyat(elAyat);}
  audioAyat.onended=()=>{resetAudioBtn();sorotAyatDiputar(null,false);};
  audioAyat.onerror=()=>{resetAudioBtn();sorotAyatDiputar(null,false);toastQuran("⚠️ Audio ayat gagal dimuat, coba lagi");};
  audioAyat.play().catch(()=>{resetAudioBtn();toastQuran("⚠️ Audio ayat gagal diputar");});
}
/* pemutarSuratSelesai */
function menuCopy(a,btn){
  tutupMenuCopy();
  const m=document.createElement("div");m.id="menuCopy";
  m.style.cssText="position:absolute;z-index:9998;background:#fff;border:1px solid #d4af37;border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.25);padding:8px;display:flex;flex-direction:column;gap:4px;min-width:210px";
  const pilihan=[["arab","📋 Copy teks Arab"],["latin","📋 Copy latin"],["arti","📋 Copy terjemahan"],["semua","📋 Copy semuanya"]];
  m.innerHTML=pilihan.map(p=>'<button type="button" data-copy="'+p[0]+'" style="padding:10px 14px;border:0;border-radius:10px;background:#fff8e1;color:#3f3413;font-weight:700;text-align:left;cursor:pointer">'+p[1]+'</button>').join("");
  document.body.appendChild(m);
  const r=btn.getBoundingClientRect();
  m.style.top=(window.scrollY+r.bottom+6)+"px";
  m.style.left=Math.max(8,Math.min(window.scrollX+r.left,window.innerWidth-226))+"px";
  m.querySelectorAll("[data-copy]").forEach(b=>b.onclick=async()=>{
    const jenis=b.dataset.copy;
    const teks=jenis==="arab"?a.arab:jenis==="latin"?a.latin:jenis==="arti"?a.arti
      :a.arab+"\n\n"+a.latin+"\n\n"+a.arti+"\n\n(QS. "+surahAktif.nama+" : "+a.no+")";
    try{await navigator.clipboard.writeText(teks);toastQuran("📋 Ayat tersalin ✓");}
    catch(e){
      const ta=document.createElement("textarea");ta.value=teks;document.body.appendChild(ta);ta.select();
      let ok=false;try{ok=document.execCommand("copy");}catch(e2){}
      if(ok)toastQuran("📋 Ayat tersalin ✓");else toastQuran("Gagal menyalin, coba lagi");
      ta.remove();
    }
    tutupMenuCopy();
  });
  setTimeout(()=>document.addEventListener("click",tutupMenuCopyLuar),50);
}
function tutupMenuCopy(){const m=$("menuCopy");if(m)m.remove();document.removeEventListener("click",tutupMenuCopyLuar);}
function tutupMenuCopyLuar(e){const m=$("menuCopy");if(m&&!m.contains(e.target))tutupMenuCopy();}
function shareAyat(a){
  const teks=a.arab+"\n\n"+a.arti+"\n\n(QS. "+surahAktif.nama+" : "+a.no+") — Religizz";
  if(window.ReligizzBagikan){
    ReligizzBagikan({judul:"QS. "+surahAktif.nama+" : "+a.no,teks:teks,
      url:"https://farizgenz.github.io/religizz/surat.html?no="+surahAktif.no+"&ayat="+a.no,
      toast:toastQuran,
      buatGambar:async()=>({blob:await gambarAyat(a),
        nama:"religizz-"+surahAktif.nama.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-ayat-"+a.no+".png"})});
  }else if(navigator.share){navigator.share({title:"QS. "+surahAktif.nama+" : "+a.no,text:teks}).catch(()=>{});}
}
function bungkusTeks(ctx,teks,x,y,maxLebar,tinggiBaris){
  const kata=String(teks).split(/\s+/);let baris="";
  for(const k of kata){
    const coba=baris?baris+" "+k:k;
    if(ctx.measureText(coba).width>maxLebar&&baris){ctx.fillText(baris,x,y);y+=tinggiBaris;baris=k;}
    else baris=coba;
  }
  if(baris){ctx.fillText(baris,x,y);y+=tinggiBaris;}
  return y;
}
async function gambarAyat(a){
  const c=document.createElement("canvas");c.width=1080;c.height=1080;
  const ctx=c.getContext("2d");
  const grad=ctx.createLinearGradient(0,0,0,1080);grad.addColorStop(0,"#fffaf0");grad.addColorStop(1,"#f3e3ae");
  ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1080);
  ctx.strokeStyle="#d4af37";ctx.lineWidth=10;ctx.strokeRect(36,36,1008,1008);
  ctx.textAlign="center";ctx.fillStyle="#8a6508";
  ctx.font="800 44px Georgia,serif";
  ctx.fillText("QS. "+surahAktif.nama+" : "+a.no,540,130);
  ctx.fillStyle="#14532d";ctx.direction="rtl";
  ctx.font="64px "+({kemenag:"'ReligizzKemenag'",utsmani:"'ReligizzUtsmani'",indopak:"'ReligizzIndoPak'"}[document.documentElement.dataset.fontArab]||"'ReligizzKemenag'")+",'Traditional Arabic',serif";
  let y=bungkusTeks(ctx,a.arab,540,270,880,104);
  ctx.direction="ltr";ctx.fillStyle="#3f3413";
  ctx.font="italic 36px Georgia,serif";
  y=bungkusTeks(ctx,a.latin,540,y+36,860,52);
  ctx.font="38px Georgia,serif";ctx.fillStyle="#5c4a12";
  bungkusTeks(ctx,"“"+a.arti+"”",540,y+30,860,56);
  // watermark logo Religizz
  try{
    const r=await fetch("https://religizz-default-rtdb.asia-southeast1.firebasedatabase.app/religizzSite/settings.json");
    const s=await r.json();const src=s&&(s.logo||s.favicon);
    if(src){
      const img=new Image();
      await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=src;});
      ctx.save();ctx.globalAlpha=.98;
      const ukuran=230;ctx.drawImage(img,540-ukuran/2,1080-ukuran-56,ukuran,ukuran);
      ctx.restore();
    }
  }catch(e){}
  return new Promise(res=>c.toBlob(res,"image/png"));
}
const tafsirCache={};
async function rincianAyat(a){
  tutupRincian();
  const urutan=URUTAN_WAHYU.indexOf(surahAktif.no)+1;
  const ov=document.createElement("div");ov.id="rincianOv";
  ov.style.cssText="position:fixed;inset:0;background:rgba(20,16,4,.62);z-index:9999;display:flex;align-items:center;justify-content:center;padding:18px";
  const baris=(label,nilai)=>'<div style="display:flex;justify-content:space-between;gap:16px;padding:9px 0;border-bottom:1px solid #f3e3ae"><span style="opacity:.75">'+label+'</span><b style="text-align:right">'+nilai+'</b></div>';
  ov.innerHTML='<div style="background:#fffaf0;color:#3f3413;border-radius:20px;max-width:520px;width:100%;max-height:86dvh;overflow-y:auto;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.4)">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0;color:#8a6508">ℹ️ Rincian Surah & Ayat</h3>'
    +'<button type="button" id="rincianX" style="width:36px;height:36px;border:0;border-radius:50%;background:#dc2626;color:#fff;font-weight:800;cursor:pointer">✕</button></div>'
    +baris("Surah",surahAktif.no+". "+esc(surahAktif.nama)+" "+esc(surahAktif.namaArab))
    +baris("Arti nama",esc(surahAktif.artiNama))
    +baris("Golongan",surahAktif.turun==="Meccan"?"Makkiyah":"Madaniyah")
    +baris("Jumlah ayat",surahAktif.jumlah+" ayat")
    +baris("Urutan wahyu","ke-"+urutan)
    +baris("Ayat terpilih","Ayat "+a.no)
    +baris("Juz","Juz "+a.juz)
    +baris("Halaman mushaf","Halaman "+a.halaman+" (surah ini "+surahAktif.halaman+" halaman)")
    +'<h4 style="color:#8a6508;margin:16px 0 6px">📚 Tafsir ayat '+a.no+'</h4>'
    +'<div id="rincianTafsir" style="line-height:1.65;font-size:.95rem">⏳ Memuat tafsir…</div>'
    +'</div>';
  document.body.appendChild(ov);
  ov.onclick=e=>{if(e.target===ov)tutupRincian();};
  $("rincianX").onclick=tutupRincian;
  try{
    if(!tafsirCache[surahAktif.no]){
      const r=await fetch("https://equran.id/api/v2/tafsir/"+surahAktif.no);const j=await r.json();
      tafsirCache[surahAktif.no]=j.data;
    }
    const d=tafsirCache[surahAktif.no];
    const t=(d.tafsir||[]).find(x=>x.ayat===a.no);
    const box=$("rincianTafsir");if(!box)return;
    box.innerHTML=(t?esc(t.teks).replace(/\n/g,"<br>"):"Tafsir ayat ini belum tersedia.")
      +(d.deskripsi?'<h4 style="color:#8a6508;margin:16px 0 6px">Tentang surah ini</h4>'+esc(d.deskripsi).replace(/\n/g,"<br>"):"")
      +'<p class="note" style="margin-top:12px">Tafsir & keterangan dari equran.id (Kemenag).</p>';
  }catch(e){const box=$("rincianTafsir");if(box)box.textContent="Gagal memuat tafsir, coba lagi.";}
}
function tutupRincian(){const ov=$("rincianOv");if(ov)ov.remove();}

/* ---------- Halaman Quran (daftar) & Surat (pembaca) ---------- */
function paintNavSurat(no){
  const prev=$("suratPrev"),next=$("suratNext");
  const nama=n=>{const s=daftarSurah.find(x=>x.number===n);return s?(s.namaIndo||s.englishName):("Surat "+n);};
  if(prev){if(no>1){prev.hidden=false;prev.href="surat.html?no="+(no-1);prev.textContent="‹ "+(no-1)+". "+nama(no-1);}else prev.hidden=true;}
  if(next){if(no<114){next.hidden=false;next.href="surat.html?no="+(no+1);next.textContent=(no+1)+". "+nama(no+1)+" ›";}else next.hidden=true;}
}
function segarkanLabelPenanda(){
  if(!surahAktif||!$("quranIsi"))return;
  const terakhir=ambilPenanda();
  const penanda=(window.ReligizzAkun&&ReligizzAkun.data().quran&&ReligizzAkun.data().quran.penanda)||{};
  document.querySelectorAll("#quranIsi .ayat").forEach(el=>{
    const no=Number(el.id.replace("ayat-",""));
    el.querySelectorAll(".label-penanda").forEach(x=>x.remove());
    const ditandai=terakhir&&terakhir.surah===surahAktif.no&&terakhir.ayat===no;
    el.classList.toggle("ayat-penanda",!!ditandai);
    let label="";
    if(ditandai)label+='<span class="label-penanda">🔖 Terakhir dibaca</span>';
    if(penanda[surahAktif.no+"_"+no])label+='<span class="label-penanda">📌 Penanda</span>';
    if(label)el.querySelector(".nomor").insertAdjacentHTML("afterend",label);
    const btnPenanda=el.querySelector('[data-tool="tandai"]');
    if(btnPenanda){
      const tersimpan=!!penanda[surahAktif.no+"_"+no];
      btnPenanda.classList.toggle("penanda-tersimpan",tersimpan);
      btnPenanda.setAttribute("aria-pressed",String(tersimpan));
      btnPenanda.title=tersimpan?"Penanda tersimpan — ketuk untuk menghapus":"Penanda ayat (akun)";
    }
  });
}
function pasangClearX(){
  document.querySelectorAll(".clearx-wrap input").forEach(inp=>{
    const wrap=inp.parentElement;
    if(wrap.querySelector(".clearx-btn"))return;
    const b=document.createElement("button");b.type="button";b.className="clearx-btn";b.textContent="✕";b.style.display="none";b.setAttribute("aria-label","Hapus isi");
    wrap.appendChild(b);
    inp.addEventListener("input",()=>b.style.display=inp.value?"flex":"none");
    b.onclick=()=>{inp.value="";b.style.display="none";inp.dispatchEvent(new Event("input"));inp.focus();};
  });
}
document.addEventListener("religizz-akun",()=>{paintPenandaBanner();segarkanLabelPenanda();});
(async function initQuran(){
  pasangClearX();
  if($("surahList")){
    const cari=$("cariSurah");
    if(cari)cari.oninput=e=>paintSurah(e.target.value.trim().toLowerCase());
    paintPenandaBanner();
    await muatDaftarSurah();
    paintPenandaBanner();
  }
  if($("quranIsi")){
    const q=new URLSearchParams(location.search);
    const no=Number(q.get("no")||q.get("surat"));
    const ayat=Number(q.get("ayat"))||null;
    if(!no||no<1||no>114){
      $("quranIsi").innerHTML='<p class="note">Surat tidak ditemukan. <a href="quran.html" style="font-weight:800;color:#1e7a46">Lihat daftar 114 surat →</a></p>';
      return;
    }
    await muatDaftarSurah();
    bukaSurah(no,ayat);
  }
})();
})();
