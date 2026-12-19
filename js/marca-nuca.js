/* ============================================================
   MARCA FEHER DE LA NUCA (la usan taller.html y hoja.html)
   El héroe de la corbata, chico, en semitono (todo en puntos, se ve
   ligero y semitransparente) y abajo la talla en letra sólida.
   El color cambia según la playera para que no se pierda:
   ver FeherNuca.tintaPara(nombreDelColor).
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
    ancho:4,      /* cm de ancho del héroe */
    baja:1.2,     /* cm bajo la costura del cuello de la espalda */
    lpi:35,       /* tamaño del punto: medio, el más usado en DTF */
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
  /* semitono "vintage" con punto redondo. Los puntos se calculan sobre el
     héroe original (azul con detalles blancos) para que todos los colores
     salgan con la misma textura; luego se pinta del color elegido. */
  function semitono(cv,lpi,dpi){
    const x=cv.getContext("2d"),W=cv.width,H=cv.height,im=x.getImageData(0,0,W,H),p=im.data;
    const cel=dpi/lpi, ang=22.5*Math.PI/180, cs=Math.cos(ang)/cel, sn=Math.sin(ang)/cel;
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){
      const k=(j*W+i)*4, a=p[k+3]/255; if(!a) continue;
      const lum=(.2126*p[k]+.7152*p[k+1]+.0722*p[k+2])/255, c=a*(1-.6*lum)*.8;
      if(c>=.9){p[k+3]=255;continue;} if(c<=.1){p[k+3]=0;continue;}
      const u=i*cs+j*sn, v=j*cs-i*sn, fu=u-Math.floor(u)-.5, fv=v-Math.floor(v)-.5;
      p[k+3]= Math.PI*(fu*fu+fv*fv)<c ? 255 : 0;
    }
    x.putImageData(im,0,0);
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

  /* lienzo a 300 DPI de la marca, del color (clave de TINTAS) y con la talla; null si aún no carga */
  N.lienzo=function(tinta,talla,dpi){
    if(!trim) return null;
    tinta=TINTAS[tinta]?tinta:"azul"; dpi=dpi||N.dpi; talla=String(talla==null?"":talla);
    const key=tinta+"|"+talla+"|"+dpi; if(cache[key]) return cache[key];
    try{
      const hex=TINTAS[tinta].hex;
      const W=Math.round(N.ancho/2.54*dpi), Hh=Math.round(W*trim.height/trim.width);
      const tam=talla?Math.round(.85/2.54*dpi):0, gap=talla?Math.round(.25/2.54*dpi):0;
      const cv=document.createElement("canvas"); cv.width=W; cv.height=Hh+gap+tam;
      const x=cv.getContext("2d"); x.imageSmoothingQuality="high"; x.drawImage(trim,0,0,W,Hh);
      semitono(cv,N.lpi,dpi);
      if(tinta!=="azul"){ x.globalCompositeOperation="source-in"; x.fillStyle=hex; x.fillRect(0,0,W,Hh); x.globalCompositeOperation="source-over"; }
      if(talla){   /* la talla va sólida (sin puntos) para que se lea bien */
        x.fillStyle=hex; x.textAlign="center"; x.textBaseline="alphabetic";
        const f=s=>"900 "+s+"px Archivo, system-ui, 'Segoe UI', Arial, sans-serif";
        let fs=tam; x.font=f(fs);
        while(x.measureText(talla).width>W*.95&&fs>20){ fs-=4; x.font=f(fs); }
        x.fillText(talla,W/2,Hh+gap+tam*.86);
      }
      return cache[key]=cv;
    }catch(e){ return null; }
  };
  /* avisa cuando la imagen ya cargó */
  N.listo=function(f){ if(trim) f(); else esperan.push(f); };
  window.FeherNuca=N;
})();
