/* ====== Fuentes del texto de las tarjetas ======
   id: el nombre que se escribe en tarjetas.md («fuente: vt323»). size e lh son el tamaño y el interlineado por defecto.
   Los títulos y los rótulos van siempre en Press Start 2P. */
window.FUENTES={
 vt323:{n:'VT323',file:'vt323.woff2',size:21,lh:1.25},
 dotgothic:{n:'DotGothic16',file:'dotgothic.woff2',size:15,lh:1.55},
 pixelify:{n:'Pixelify Sans',file:'pixelify.woff2',size:17,lh:1.45},
 silkscreen:{n:'Silkscreen',file:'silkscreen.woff2',size:12,lh:1.6},
 jersey:{n:'Jersey 10',file:'jersey.woff2',size:21,lh:1.25},
 micro5:{n:'Micro 5',file:'micro5.woff2',size:24,lh:1.15},
 handjet:{n:'Handjet',file:'handjet.woff2',size:19,lh:1.35},
 clasica:{n:'Clásica (sistema)',file:null,size:16,lh:1.5},
};
window.FUENTE_DEFECTO='vt323';
(function(){const base=window.FUENTES_BASE||'media/fuente/';let css='';
  for(const id in FUENTES){const f=FUENTES[id];f.family=f.file?"'T_"+id+"',system-ui,sans-serif":"system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif";
    if(f.file&&!window.FUENTES_DATA)css+="@font-face{font-family:'T_"+id+"';src:url("+base+f.file+") format('woff2');font-weight:100 900;font-display:swap}"}
  if(css){const s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}})();
// estilo del cuerpo de una tarjeta (fuente, tamaño, interlineado), con los valores por defecto de su fuente
window.estiloTexto=function(c){const id=FUENTES[c.font]?c.font:FUENTE_DEFECTO,f=FUENTES[id];
  return {id,family:f.family,size:c.fontSize||f.size,lh:c.lh||f.lh}};
