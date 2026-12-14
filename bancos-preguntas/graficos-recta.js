/* Intervalos en recta real: vectores para web, PNG incrustable en Moodle. */
(function(global){
"use strict";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function validate(g){
 if(!g||typeof g!=="object"||!Object.prototype.hasOwnProperty.call(g,"lo")||!Object.prototype.hasOwnProperty.call(g,"hi"))throw Error("Intervalo gráfico incompleto");
 const {lo,hi,lc=false,hc=false}=g;
 if(lo!==null&&(!Number.isFinite(lo)||Math.abs(lo)>1000))throw Error("Extremo inferior inválido");
 if(hi!==null&&(!Number.isFinite(hi)||Math.abs(hi)>1000))throw Error("Extremo superior inválido");
 if(lo!==null&&hi!==null&&lo>=hi)throw Error("Extremos en orden incorrecto");
 if(typeof lc!=="boolean"||typeof hc!=="boolean")throw Error("Inclusión de extremos inválida");
 return {lo,hi,lc:lo!==null&&lc,hc:hi!==null&&hc};
}
const num=x=>x===null?"":String(x).replace("-","−");
function description(data){
 const g=validate(data),a=g.lo===null?"−∞":num(g.lo),b=g.hi===null?"∞":num(g.hi);
 return "Intervalo "+(g.lc?"[":"(")+a+", "+b+(g.hc?"]":")")+
  (g.lo!==null?", extremo "+a+(g.lc?" incluido":" excluido"):"")+
  (g.hi!==null?", extremo "+b+(g.hc?" incluido":" excluido"):"");
}
function svg(data){
 const g=validate(data);
 let lower=g.lo===null?(g.hi===null?-5:g.hi-7):g.lo-3;
 let upper=g.hi===null?(g.lo===null?5:g.lo+7):g.hi+3;
 if(upper-lower<8){const m=(lower+upper)/2;lower=m-4;upper=m+4}
 const a=Math.floor(lower),b=Math.ceil(upper);
 const X=v=>28+(v-a)/(b-a)*364, y=44,loX=g.lo===null?30:X(g.lo),hiX=g.hi===null?390:X(g.hi);
 const span=b-a,step=span<=14?1:span<=30?2:Math.ceil(span/9);
 let ticks="";
 for(let k=Math.ceil(a/step)*step;k<=b;k+=step){
  const x=X(k);
  if(x<25||x>396)continue;
  ticks+='<line x1="'+x.toFixed(2)+'" y1="39" x2="'+x.toFixed(2)+'" y2="51" stroke="#607488" stroke-width="1"/>'+
    '<text x="'+x.toFixed(2)+'" y="70" text-anchor="middle" font-size="12" fill="#4a5e72" font-family="Arial,sans-serif">'+num(k)+'</text>';
 }
 let points="";
 if(g.lo!==null)points+='<circle cx="'+loX.toFixed(2)+'" cy="'+y+'" r="6.1" fill="'+(g.lc?"#1769a5":"#ffffff")+'" stroke="#1769a5" stroke-width="2.8"/>';
 if(g.hi!==null)points+='<circle cx="'+hiX.toFixed(2)+'" cy="'+y+'" r="6.1" fill="'+(g.hc?"#1769a5":"#ffffff")+'" stroke="#1769a5" stroke-width="2.8"/>';
 if(g.lo===null)points+='<path d="M 32 38 L 23 44 L 32 50" fill="none" stroke="#1769a5" stroke-width="3" stroke-linejoin="round"/>';
 if(g.hi===null)points+='<path d="M 388 38 L 397 44 L 388 50" fill="none" stroke="#1769a5" stroke-width="3" stroke-linejoin="round"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 100" width="420" height="100" style="max-width:100%;height:auto;display:block" role="img" aria-label="'+esc(description(g))+'">'+
 '<rect width="420" height="100" fill="#ffffff" rx="9"/>'+
 '<line x1="20" y1="'+y+'" x2="400" y2="'+y+'" stroke="#718196" stroke-width="1.5"/>'+
 '<path d="M 26 39 L 18 44 L 26 49 M 394 39 L 402 44 L 394 49" stroke="#718196" stroke-width="1.5" fill="none"/>'+
 ticks+'<line x1="'+Math.min(loX,hiX).toFixed(2)+'" y1="'+y+'" x2="'+Math.max(loX,hiX).toFixed(2)+'" y2="'+y+'" stroke="#1769a5" stroke-width="5" stroke-linecap="round"/>'+
 points+'<text x="210" y="92" font-size="11" fill="#61748a" text-anchor="middle" font-family="Arial,sans-serif">Recta de los números reales</text></svg>';
}
async function pngBase64(data){
 const markup=svg(data);
 if(typeof Image==="undefined"||typeof document==="undefined"||typeof URL==="undefined")throw Error("Este navegador no admite generar imágenes de rectas numéricas");
 const blob=new Blob([markup],{type:"image/svg+xml;charset=utf-8"}),uri=URL.createObjectURL(blob);
 try{
  const img=await new Promise((resolve,reject)=>{
   const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error("No se pudo representar la recta numérica"));i.src=uri;
  });
  const canvas=document.createElement("canvas");canvas.width=840;canvas.height=200;
  const ctx=canvas.getContext("2d");if(!ctx)throw Error("No se pudo generar el PNG");
  ctx.scale(2,2);ctx.drawImage(img,0,0,420,100);
  const png=canvas.toDataURL("image/png");
  if(!png.startsWith("data:image/png;base64,"))throw Error("Imagen PNG no compatible");
  return png.split(",")[1];
 }finally{URL.revokeObjectURL(uri)}
}
global.BancoGraficos={svg,description,pngBase64,validate};
})(typeof window!=="undefined"?window:globalThis);
