/* ============================================================
   MARCA FEHER DE LA NUCA (la usan taller.html, hoja.html y dedicatorias.html)
   Es un código QR de verdad, con puntitos redondos, y el héroe de la
   corbata al centro (del tamaño de una moneda de $1).
   La talla NO se ve: va escondida dentro del QR. Al escanearlo se abre
   ciberfeher.mx/p con la talla, la prenda, los cuidados y el WhatsApp
   (y la dedicatoria, si la playera lleva una).
   El color cambia según la playera para que no se pierda:
   ver FeherNuca.tintaPara(nombreDelColor).
   Necesita js/qrcode.js cargado antes.
   ============================================================ */
(function(){
  const TINTAS = {
    azul:    {hex:"#1B4FA8", nombre:"azul"},
    negro:   {hex:"#1A1A1A", nombre:"negra"},
    amarillo:{hex:"#FFD100", nombre:"amarilla"},
    blanco:  {hex:"#FFFFFF", nombre:"blanca"}
  };
  /* color de la playera -> color de la marca (que contraste y no se pierda) */
  const POR_PLAYERA = {
    "Blanco":"azul", "Azul cielo":"azul", "Rosa claro":"azul",
    "Negro":"amarillo", "Gris oxford":"amarillo", "Azul marino":"amarillo",
    "Gris jaspe":"negro", "Azul rey":"negro", "Turquesa":"negro", "Rojo":"negro", "Rosa fuerte":"negro"
  };
  const N = {
    src:"img/marca/tinta-azul.svg",
    sitio:"https://ciberfeher.mx/p",
    ancho:5.5,    /* cm de ancho del QR (más chico ya no se lee bien) */
    baja:1.2,     /* cm bajo la costura del cuello de la espalda */
    hueco:13,     /* módulos del centro que ocupa el héroe (más ya no se lee) */
    dpi:300,
    TINTAS, POR_PLAYERA
  };
  /* nombre del color de la playera (y su hex, por si es un color nuevo) -> clave de tinta */
  N.tintaPara=function(nombre,hex){
    if(POR_PLAYERA[nombre]) return POR_PLAYERA[nombre];
    if(hex){ const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
      return (.2126*r+.7152*g+.0722*b)<125 ? "amarillo" : "azul"; }
    return "azul";
  };
  /* modelo del taller -> letra corta para el QR */
  const MOD={caballero:"c",dama:"d",nino:"n",c:"c",d:"d",n:"n"};
  /* lo que guarda el QR: con código de dedicatoria, o solo talla y modelo */
  N.enlace=function(talla,o){
    o=o||{};
    if(o.codigo) return N.sitio+"?c="+encodeURIComponent(String(o.codigo).toUpperCase());
    let u=N.sitio+"?t="+encodeURIComponent(String(talla||""));
    const m=MOD[o.modelo]||(/^\d/.test(String(talla))?"n":"");
    return m?u+"&m="+m:u;
  };
  let trim=null; const esperan=[]; const cache={};

  /* recorta lo transparente alrededor */
  function recorta(cv){
    const x=cv.getContext("2d"),W=cv.width,H=cv.height,d=x.getImageData(0,0,W,H).data;
    let x1=W,y1=H,x2=-1,y2=-1;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){ if(d[(j*W+i)*4+3]>8){ if(i<x1)x1=i; if(i>x2)x2=i; if(j<y1)y1=j; if(j>y2)y2=j; } }
    if(x2<0) return null;
    const t=document.createElement("canvas"); t.width=x2-x1+1; t.height=y2-y1+1;
    t.getContext("2d").drawImage(cv,-x1,-y1); return t;
  }
  /* héroe de un solo color; sus detalles blancos quedan como huecos (se ve la playera) */
  const tintados={};
  function heroe(hex){
    if(tintados[hex]) return tintados[hex];
    const c=document.createElement("canvas"); c.width=trim.width; c.height=trim.height;
    const x=c.getContext("2d"); x.drawImage(trim,0,0);
    const im=x.getImageData(0,0,c.width,c.height), q=im.data;
    for(let k=0;k<q.length;k+=4){ const lum=(.2126*q[k]+.7152*q[k+1]+.0722*q[k+2])/255; if(lum>.7) q[k+3]=0; }
    x.putImageData(im,0,0);
    x.globalCompositeOperation="source-in"; x.fillStyle=hex; x.fillRect(0,0,c.width,c.height);
    return tintados[hex]=c;
  }
  const img=new Image();
  img.onload=()=>{
    try{
      const c=document.createElement("canvas"); c.width=c.height=1024;
      c.getContext("2d").drawImage(img,0,0,1024,1024);
      trim=recorta(c);
    }catch(e){ trim=null; }      /* abierto como archivo local: el navegador no deja leer la imagen */
    esperan.splice(0).forEach(f=>{ try{ f(); }catch(e){} });
  };
  img.src=N.src;

  /* dibuja el QR con formas: puntos redondos, ojos redondeados y el héroe al centro */
  function dibujaQR(texto,hex,dpi){
    const qr=qrcode(0,"H"); qr.addData(texto); qr.make();
    const n=qr.getModuleCount(), W=Math.round(N.ancho/2.54*dpi), m=W/n;
    const cv=document.createElement("canvas"); cv.width=cv.height=W;
    const x=cv.getContext("2d"); x.fillStyle=hex;
    const hueco=n>=33?N.hueco:9, h0=(n-hueco)/2;
    const enOjo=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7);
    const enHueco=(r,c)=>r>=h0-.5&&r<h0+hueco-.5&&c>=h0-.5&&c<h0+hueco-.5;
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){
      if(enOjo(r,c)||enHueco(r,c)||!qr.isDark(r,c)) continue;
      x.beginPath(); x.arc((c+.5)*m,(r+.5)*m,m*.5,0,7); x.fill();
    }
    const cuadro=(X,Y,w,rad)=>{ x.beginPath(); if(x.roundRect) x.roundRect(X,Y,w,w,rad); else x.rect(X,Y,w,w); x.fill(); };
    for(const [r,c] of [[0,0],[0,n-7],[n-7,0]]){
      cuadro(c*m,r*m,7*m,2.2*m);
      x.globalCompositeOperation="destination-out"; cuadro((c+1)*m,(r+1)*m,5*m,1.5*m);
      x.globalCompositeOperation="source-over"; x.beginPath(); x.arc((c+3.5)*m,(r+3.5)*m,1.55*m,0,7); x.fill();
    }
    const h=heroe(hex), lado=(hueco-.6)*m, s=Math.min(lado/h.width,lado/h.height);
    x.imageSmoothingQuality="high";
    x.drawImage(h,(W-h.width*s)/2,(W-h.height*s)/2,h.width*s,h.height*s);
    return cv;
  }

  /* lienzo de la marca (a 300 DPI si no se dice otra cosa); null si aún no carga.
     tinta: clave de TINTAS · talla: "M", "4-5"... · o: {modelo:"caballero"|"dama"|"nino", codigo:"A7K2X9"} */
  N.lienzo=function(tinta,talla,dpi,o){
    if(!trim||typeof qrcode!=="function") return null;
    tinta=TINTAS[tinta]?tinta:"azul"; dpi=dpi||N.dpi;
    const texto=N.enlace(talla,o), key=tinta+"|"+texto+"|"+dpi;
    if(cache[key]) return cache[key];
    try{ return cache[key]=dibujaQR(texto,TINTAS[tinta].hex,dpi); }catch(e){ return null; }
  };
  /* avisa cuando la imagen ya cargó */
  N.listo=function(f){ if(trim) f(); else esperan.push(f); };
  window.FeherNuca=N;
})();
