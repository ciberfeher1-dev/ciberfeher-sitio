/* ============================================================
   DEDICATORIAS DEL QR · conexión con la hoja de Google
   (la usan p.html, dedicatoria.html, dedicatorias.html y taller.html)
   URL = dirección de la "aplicación web" de Apps Script que se pega en
   la hoja "Dedicatorias" del Drive de Ciber Feher. Mientras esté vacía,
   el admin puede probar con la que guarde en su navegador.
   ============================================================ */
(function(){
  const URL_FIJA = "https://script.google.com/macros/s/AKfycbxku_wTF6D6fX3BN2xoa-4pNh2s44jQ47mSc8B_jYNf71xLBd0mY2UmZFGiJb2YH6c/exec";   /* conexión instalada el 19 dic 2026 */
  const D = {
    whats: "5212299775178",
    url(){ return URL_FIJA || localStorage.getItem("cfDedUrl") || ""; },
    listo(){ return !!D.url(); },
    async leer(codigo){
      if(!D.listo()) return {ok:false,error:"La conexión de dedicatorias todavía no está instalada."};
      const r=await fetch(D.url()+"?codigo="+encodeURIComponent(codigo)); return r.json();   /* Google aparta "c" */
    },
    async precio(){
      if(!D.listo()) return 0;
      try{ const r=await fetch(D.url()+"?precio=1"); const j=await r.json(); return j.ok?Number(j.precio)||0:0; }catch(e){ return 0; }
    },
    /* sin encabezados: así el navegador no pide permiso extra (CORS) a Google */
    async enviar(datos){
      if(!D.listo()) return {ok:false,error:"La conexión de dedicatorias todavía no está instalada."};
      const r=await fetch(D.url(),{method:"POST",body:JSON.stringify(datos)}); return r.json();
    },
    enlaceSubir(codigo){ return "https://ciberfeher.mx/dedicatoria.html?c="+encodeURIComponent(codigo); },
    enlaceVer(codigo){ return "https://ciberfeher.mx/p?c="+encodeURIComponent(codigo); },
    videoUrl(id){ return "https://drive.google.com/file/d/"+encodeURIComponent(id)+"/preview"; },
    fotoUrl(id){ return "https://drive.google.com/thumbnail?id="+encodeURIComponent(id)+"&sz=w1200"; },
    esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  };
  window.FeherDed=D;
})();
