/* Troque aqui o número e o LinkedIn: vale para todas as páginas. */
const SITE={whats:"5517997343205"};
(function(){
  "use strict";
  const zap=m=>"https://wa.me/"+SITE.whats+"?text="+encodeURIComponent(m);
  document.querySelectorAll("[data-zap]").forEach(a=>{a.href=zap(a.dataset.zap);a.target="_blank";a.rel="noopener"});
  document.querySelectorAll("[data-ano]").forEach(e=>e.textContent=new Date().getFullYear());

  const f=document.getElementById("form");
  if(f)f.addEventListener("submit",e=>{
    e.preventDefault();
    const erro=document.getElementById("erro"),d=new FormData(f),falta=[...f.elements].find(x=>x.required&&!x.value.trim());
    if(falta){erro.textContent="Falta preencher: "+falta.dataset.nome+".";erro.hidden=false;falta.focus();return}
    erro.hidden=true;
    window.open(zap("Olá, Adriano! Vim pelo site.\n\nNome: "+d.get("nome")+"\nTrabalho com: "+d.get("ramo")+"\nPreciso de: "+d.get("tipo")+(d.get("texto").trim()?"\n\n"+d.get("texto").trim():"")),"_blank","noopener");
  });

  document.querySelectorAll(".telas").forEach(t=>{
    const bs=[...t.querySelectorAll("[role=tab]")],ps=[...t.querySelectorAll("[role=tabpanel]")];
    const abre=i=>{bs.forEach((b,k)=>{b.setAttribute("aria-selected",k===i);b.tabIndex=k===i?0:-1});ps.forEach((p,k)=>p.hidden=k!==i)};
    bs.forEach((b,i)=>{b.addEventListener("click",()=>abre(i));
      b.addEventListener("keydown",e=>{const d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;e.preventDefault();const n=(i+d+bs.length)%bs.length;abre(n);bs[n].focus()})});
  });

  /* A cidade em 3D: a ficha do lugar, o passeio e o menu que aponta para a cidade */
  const m=document.querySelector(".mundo.inicio");
  if(m){
    const dados=JSON.parse(document.getElementById("lugares").textContent),ordem=Object.keys(dados),ficha=m.querySelector(".ficha");
    let agora=null;
    const vai=k=>m.dispatchEvent(new CustomEvent("ir",{detail:k}));
    m.addEventListener("lugar",e=>{agora=e.detail;if(!agora)return;const d=dados[agora];
      ficha.querySelector("h2").textContent=d.t;ficha.querySelector("p").textContent=d.p;const a=ficha.querySelector("[data-abre]");a.href=d.h;a.textContent=d.b});
    m.querySelectorAll("[data-etq]").forEach(b=>b.addEventListener("click",()=>vai(b.dataset.etq)));
    const prox=()=>vai(ordem[(ordem.indexOf(agora)+1)%ordem.length]);
    m.querySelector("[data-passeio]").addEventListener("click",()=>{if(m.classList.contains("sem3d")){location.href=dados[ordem[0]].h;return}prox();if(innerWidth<965)m.scrollIntoView({behavior:"smooth",block:"end"})});
    m.querySelector("[data-prox]").addEventListener("click",prox);
    m.querySelector("[data-volta]").addEventListener("click",()=>vai(null));
    addEventListener("keydown",e=>{if(e.key==="Escape"&&agora)vai(null)});
    document.querySelectorAll(".menu li a").forEach(a=>{const k=ordem.find(o=>a.getAttribute("href").startsWith(dados[o].h));if(!k)return;
      const aponta=v=>m.dispatchEvent(new CustomEvent("espia",{detail:v}));a.addEventListener("mouseenter",()=>aponta(k));a.addEventListener("mouseleave",()=>aponta(null))});
  }
  /* desenhos dos serviços: só se mexem quando estão na tela */
  const o=document.querySelector(".ofertas");
  if(o){
    new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("anima",e.isIntersecting)),{threshold:.25}).observe(o);
    if(matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches)o.querySelectorAll("a").forEach(a=>{
      a.addEventListener("pointermove",e=>{const b=a.getBoundingClientRect();a.style.setProperty("--ry",((e.clientX-b.left)/b.width-.5)*9+"deg");a.style.setProperty("--rx",(.5-(e.clientY-b.top)/b.height)*7+"deg")});
      a.addEventListener("pointerleave",()=>{a.style.setProperty("--ry","0deg");a.style.setProperty("--rx","0deg")})});
  }
})();
