// Fondo claro u oscuro. build.py lo pone en la cabecera de cada página, antes que el estilo: así no se ve primero el otro fondo.
// Mientras nadie elige, manda el dispositivo. Volver al fondo del dispositivo borra lo elegido.
{const r=document.documentElement,K="ciudadania-algoritmica-tema",disp=matchMedia("(prefers-color-scheme: dark)");
const oscuro=()=>r.dataset.theme?r.dataset.theme==="dark":disp.matches;
const rotula=()=>{const b=document.getElementById("tema");if(b){const t=oscuro()?b.dataset.claro:b.dataset.oscuro;b.title=t;b.setAttribute("aria-label",t)}};
const pon=t=>{if(t)r.dataset.theme=t;else delete r.dataset.theme;rotula()};
const lee=()=>{try{const t=localStorage.getItem(K);pon(t==="dark"||t==="light"?t:"")}catch(e){}};
lee();document.addEventListener("DOMContentLoaded",rotula);disp.addEventListener("change",rotula);
addEventListener("pageshow",e=>{if(e.persisted)lee()});addEventListener("storage",lee); // al volver atrás y en las demás pestañas
document.addEventListener("click",e=>{if(!e.target.closest?.("#tema"))return;const o=!oscuro(),t=o===disp.matches?"":o?"dark":"light";pon(t);try{t?localStorage.setItem(K,t):localStorage.removeItem(K)}catch(e){}})}
