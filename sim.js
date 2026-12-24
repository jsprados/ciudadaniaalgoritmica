function familias(){let a=20261223;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const g=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(2*Math.PI*rnd());
 return Array.from({length:80},(_,i)=>{const b=i<40?0:1,n=i%2===0;return{b,n,s:Math.round(Math.max(3,Math.min(96,(n?70:44)+g()*11-(b?20:0)))/3)*3}})}
function evalua(F,u,u2,h){const da=f=>{const c=f.b?u2:u;return Math.abs(f.s-c)<=h&&h?f.n:f.s>=c};const fu=[0,0],ne=[0,0];let ayudas=0,de=0,rev=0;
 F.forEach(f=>{const d=da(f);if(f.n){ne[f.b]++;if(!d)fu[f.b]++}else if(d)de++;if(d)ayudas++;if(h&&Math.abs(f.s-(f.b?u2:u))<=h)rev++});
 return{da,fu,ne,ayudas,de,rev,ok:fu.every((x,i)=>x/ne[i]<=.1)}}
