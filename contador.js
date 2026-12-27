// Cuenta las visitas con Umami, sin cookies y sin cargar código ajeno. Solo envía la dirección de la página, la web de procedencia y la etiqueta utm_source del enlace.
// No envía el título, la pantalla ni el idioma. Tampoco cuenta a quien lo ha pedido en el aviso legal, a los navegadores con «No rastrear» o GPC, ni a los automáticos.
(()=>{const ID="@UMAMI@",WEB="www.ciudadaniaalgoritmica.es",NO="ciudadania-algoritmica-sin-contar";let ultima="";
const callar=()=>{const n=navigator;if(!ID||location.hostname!==WEB||n.webdriver||n.globalPrivacyControl||n.doNotTrack==="1")return true;try{return !!localStorage.getItem(NO)}catch(e){return true}};
const cuenta=window.cuenta=()=>{const c=location.pathname;if(c===ultima||callar())return;const primera=!ultima;ultima=c;let de="",et="";
 if(primera){try{const o=new URL(document.referrer);if(o.hostname!==WEB)de=o.origin+"/"}catch(e){}et=new URLSearchParams(location.search).get("utm_source")||"";if(!/^[\w-]{1,40}$/.test(et))et=""}
 fetch("https://gateway.umami.is/api/send",{method:"POST",keepalive:true,credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"application/json"},body:JSON.stringify({type:"event",payload:{website:ID,hostname:WEB,url:c+(et?"?utm_source="+et:""),referrer:de}})}).catch(()=>{})};
cuenta()})();
