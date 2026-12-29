/* ===== KIT ZAAC · robô, teatro de cenas e fundo =====
   Uso em qualquer site:
     Zaac.config({whats:"5517...", nomeRobo:"Zaac"})
     const r = Zaac.rosto(elemento, {segue:true})   // r.olhar, r.piscar, r.falar, r.nivel, r.humor
     Zaac.teatro(elemento, [{aba, titulo, a:{nome,...}, b:{nome,...}, cenario, passos, fim, botoes}])
     Zaac.fundo(canvas)
   O teatro monta cenas com dois bonecos, balões de fala e o Zaac entrando para resolver. Sem som. */
(function(){
"use strict";
const CFG={whats:"",nomeRobo:"Zaac"};
const calmo=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
let seq=0;
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const whats=m=>"https://wa.me/"+CFG.whats+"?text="+encodeURIComponent(m);

/* ---------- rosto do robô ---------- */
function svgRosto(u){
  let barras="";for(let i=0;i<9;i++)barras+=`<rect class="led" x="${(150+i*11.6).toFixed(1)}" y="254" width="7" height="32" rx="3"/>`;
  return `
<svg class="rosto" viewBox="0 0 400 440" role="img" aria-label="${CFG.nomeRobo}, o robô">
<defs>
  <linearGradient id="me${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d4b5c"/><stop offset=".5" stop-color="#1c2531"/><stop offset="1" stop-color="#0c1218"/></linearGradient>
  <radialGradient id="ol${u}"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#a8fff5"/><stop offset="1" stop-color="#3fe6d4"/></radialGradient>
  <filter id="br${u}" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="7"/></filter>
</defs>
<path d="M70 440C76 392 120 366 168 360H232C280 366 324 392 330 440Z" fill="url(#me${u})"/>
<path d="M70 440C76 392 120 366 168 360H232C280 366 324 392 330 440" stroke="#3fe6d4" stroke-width="1.5" fill="none" opacity=".35"/>
<circle cx="200" cy="408" r="14" fill="none" stroke="#3fe6d4" stroke-width="1.5" opacity=".45"/>
<circle class="nucleo" cx="200" cy="408" r="8" fill="#3fe6d4"/>
<g class="cabeca">
  <rect x="172" y="316" width="56" height="48" fill="#121920"/>
  <path d="M172 332H228M172 344H228M172 356H228" stroke="#34414f" stroke-width="2"/>
  <line x1="200" y1="72" x2="200" y2="42" stroke="#55677a" stroke-width="4" stroke-linecap="round"/>
  <circle cx="200" cy="32" r="15" fill="#ffab52" opacity=".3" filter="url(#br${u})"/>
  <circle class="antena-luz" cx="200" cy="32" r="9" fill="#ffab52"/>
  <rect x="36" y="160" width="30" height="76" rx="12" fill="#1b2430" stroke="#55677a" stroke-width="2"/>
  <rect x="47" y="182" width="8" height="32" rx="4" fill="#3fe6d4" opacity=".7"/>
  <rect x="334" y="160" width="30" height="76" rx="12" fill="#1b2430" stroke="#55677a" stroke-width="2"/>
  <rect x="345" y="182" width="8" height="32" rx="4" fill="#3fe6d4" opacity=".7"/>
  <rect x="62" y="70" width="276" height="252" rx="70" fill="url(#me${u})"/>
  <rect x="62" y="70" width="276" height="252" rx="70" fill="none" stroke="#3fe6d4" stroke-width="1.5" opacity=".4"/>
  <path d="M100 100Q134 80 200 80" stroke="#9fb3c8" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".3"/>
  <rect x="90" y="112" width="220" height="118" rx="48" fill="#04070b" stroke="#55677a" stroke-width="2.5"/>
  <g class="olhos">
    <ellipse cx="150" cy="171" rx="25" ry="29" fill="#3fe6d4" opacity=".3" filter="url(#br${u})"/>
    <ellipse cx="250" cy="171" rx="25" ry="29" fill="#3fe6d4" opacity=".3" filter="url(#br${u})"/>
    <ellipse class="olho" cx="150" cy="171" rx="19" ry="24" fill="url(#ol${u})"/>
    <ellipse class="olho" cx="250" cy="171" rx="19" ry="24" fill="url(#ol${u})"/>
    <path class="arco" d="M128 182Q150 150 172 182" stroke="#3fe6d4" stroke-width="10" fill="none" stroke-linecap="round"/>
    <path class="arco" d="M228 182Q250 150 272 182" stroke="#3fe6d4" stroke-width="10" fill="none" stroke-linecap="round"/>
  </g>
  <circle cx="104" cy="258" r="9" fill="#ffab52" opacity=".4"/>
  <circle cx="296" cy="258" r="9" fill="#ffab52" opacity=".4"/>
  <rect x="138" y="248" width="124" height="44" rx="14" fill="#04070b" stroke="#34414f" stroke-width="2"/>
  <path class="sorriso" d="M164 262Q200 286 236 262" stroke="#3fe6d4" stroke-width="6" fill="none" stroke-linecap="round"/>
  <g class="barras" fill="#3fe6d4">${barras}</g>
</g>
</svg>`}

const FORMA=[.45,.7,.9,.75,1,.75,.9,.7,.45];
function rosto(alvo,op){
  op=op||{};const u=++seq;alvo.innerHTML=svgRosto(u);
  const s=alvo.querySelector("svg"),olhos=s.querySelector(".olhos"),leds=[...s.querySelectorAll(".led")];
  let vivo=true;
  function olhar(x,y){x=Math.max(-1,Math.min(1,x));y=Math.max(-1,Math.min(1,y));olhos.style.transform="translate("+(x*13).toFixed(1)+"px,"+(y*8).toFixed(1)+"px)"}
  function piscar(){s.classList.add("pisca");setTimeout(()=>s.classList.remove("pisca"),140)}
  function falar(b,comEnv){s.classList.toggle("falando",!!b);s.classList.toggle("solto",!!b&&!comEnv&&!calmo);if(!b)leds.forEach(l=>l.style.transform="")}
  function nivel(v){leds.forEach((l,i)=>l.style.transform="scaleY("+Math.max(.12,Math.min(1,v*FORMA[i]*(.7+Math.random()*.6))).toFixed(2)+")")}
  function humor(h){s.classList.toggle("feliz",h==="feliz")}
  (function ciclo(){if(!vivo)return;setTimeout(()=>{if(document.visibilityState==="visible")piscar();ciclo()},2400+Math.random()*3600)})();
  if(op.segue){
    let ultimo=0;
    addEventListener("pointermove",e=>{ultimo=Date.now();const r=s.getBoundingClientRect();
      olhar((e.clientX-(r.left+r.width/2))/(innerWidth*.35),(e.clientY-(r.top+r.height*.4))/(innerHeight*.4))},{passive:true});
    setInterval(()=>{if(Date.now()-ultimo>3500&&!calmo)olhar(Math.random()*1.6-.8,Math.random()*.8-.3)},2800);
  }
  return {olhar,piscar,falar,nivel,humor,svg:s,fim(){vivo=false}};
}

/* ---------- teatro: cenas com bonecos ---------- */
const IC={zap:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.6-.3Z"/></svg>'};
function boneco(o){
  o=o||{};const pele=o.pele||"#e8b48c",cam=o.camisa||"#3b82c4",cab=o.cabelo||"#2b1d14",calca=o.calca||"#27313d";
  return `<svg class="boneco" viewBox="0 0 120 214" aria-hidden="true">
  <g class="perna pe"><rect x="43" y="138" width="15" height="62" rx="7.5" fill="${calca}"/><rect x="38" y="194" width="25" height="13" rx="6.5" fill="#05080c"/></g>
  <g class="perna pd"><rect x="62" y="138" width="15" height="62" rx="7.5" fill="${calca}"/><rect x="60" y="194" width="25" height="13" rx="6.5" fill="#05080c"/></g>
  <g class="braco be"><rect x="24" y="82" width="14" height="56" rx="7" fill="${cam}"/><circle cx="31" cy="140" r="7.5" fill="${pele}"/></g>
  <rect x="33" y="76" width="54" height="76" rx="19" fill="${cam}"/>
  ${o.gravata?'<path d="M60 80l-7 9 7 34 7-34z" fill="#ffab52"/>':""}
  ${o.avental?'<path d="M44 96h32v50a6 6 0 0 1-6 6H50a6 6 0 0 1-6-6z" fill="#eef4f6" opacity=".9"/><path d="M44 96l8-18M76 96l-8-18" stroke="#eef4f6" stroke-width="3" opacity=".9"/>':""}
  <g class="braco bd"><rect x="82" y="82" width="14" height="56" rx="7" fill="${cam}"/><circle cx="89" cy="140" r="7.5" fill="${pele}"/></g>
  <rect x="53" y="64" width="14" height="18" fill="${pele}"/>
  <circle cx="60" cy="44" r="28" fill="${pele}"/>
  ${o.longo?`<path d="M31 46c-4 26 0 40 6 46V44zM89 46c4 26 0 40-6 46V44z" fill="${cab}"/>`:""}
  <path d="M32 44a28 28 0 0 1 56 0c-4-8-9-12-16-13-5 5-22 7-32 3-4 2-6 6-8 10z" fill="${cab}"/>
  <circle class="olhinho" cx="50" cy="46" r="3.2" fill="#10161d"/><circle class="olhinho" cx="70" cy="46" r="3.2" fill="#10161d"/>
  ${o.oculos?'<g fill="none" stroke="#10161d" stroke-width="2.2"><circle cx="50" cy="46" r="8"/><circle cx="70" cy="46" r="8"/><path d="M58 46h4"/></g>':""}
  <path class="boca-f" d="M51 58q9 7 18 0" stroke="#10161d" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path class="boca-t" d="M52 61q8 -5 16 0" stroke="#10161d" stroke-width="2.6" fill="none" stroke-linecap="round"/>
</svg>`}
const ADERECOS={
  mesa:'<svg viewBox="0 0 200 110"><rect x="62" y="12" width="76" height="46" rx="5" fill="#0b1118" stroke="#55677a" stroke-width="3"/><path d="M74 44l12-10 10 6 14-16 14 10" stroke="#3fe6d4" stroke-width="3" fill="none"/><rect x="92" y="58" width="16" height="8" fill="#55677a"/><rect x="6" y="64" width="188" height="12" rx="4" fill="#3d4b5c"/><rect x="16" y="76" width="168" height="34" fill="#1c2531"/></svg>',
  porta:'<svg viewBox="0 0 200 230"><circle cx="168" cy="26" r="16" fill="#ffd9a8"/><circle cx="176" cy="20" r="14" fill="#0c1219"/><rect x="40" y="40" width="110" height="190" rx="6" fill="#1c2531" stroke="#55677a" stroke-width="4"/><rect x="56" y="58" width="78" height="70" rx="4" fill="#0b1118"/><circle cx="134" cy="150" r="5" fill="#55677a"/><rect x="62" y="76" width="66" height="26" rx="4" fill="#ffab52"/><text x="95" y="94" text-anchor="middle" font-family="Chakra Petch,sans-serif" font-weight="700" font-size="13" fill="#2a1503">FECHADO</text></svg>',
  cadeira:'<svg viewBox="0 0 200 190"><circle cx="160" cy="34" r="24" fill="#0b1118" stroke="#55677a" stroke-width="4"/><path d="M160 20v14l10 6" stroke="#ffab52" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="50" y="44" width="62" height="70" rx="14" fill="#3d4b5c"/><rect x="40" y="108" width="84" height="20" rx="10" fill="#55677a"/><rect x="76" y="128" width="12" height="42" fill="#27313d"/><rect x="52" y="170" width="60" height="12" rx="6" fill="#27313d"/></svg>',
  escada:'<svg viewBox="0 0 100 250"><g stroke="#9aa8b5" stroke-width="7" stroke-linecap="round"><path d="M22 246L34 6M78 246L66 6"/></g><g stroke="#55677a" stroke-width="6" stroke-linecap="round"><path d="M25 214h50M27 178h46M29 142h42M30 106h40M32 70h36M33 34h34"/></g></svg>',
  caixa:'<svg viewBox="0 0 200 90"><rect x="30" y="20" width="140" height="70" rx="5" fill="#8a6a46"/><path d="M30 44h140M100 20v70" stroke="#6b5136" stroke-width="4"/><rect x="62" y="54" width="76" height="20" rx="3" fill="#eef4f6"/><text x="100" y="69" text-anchor="middle" font-family="Chakra Petch,sans-serif" font-weight="700" font-size="13" fill="#27313d">AR 12.000</text></svg>',
  ar:'<svg viewBox="0 0 200 80"><rect x="10" y="8" width="180" height="56" rx="12" fill="#eef4f6" stroke="#9aa8b5" stroke-width="3"/><path d="M26 50h148" stroke="#9aa8b5" stroke-width="5" stroke-linecap="round"/><circle cx="168" cy="24" r="5" fill="#3fe6d4"/><g stroke="#3fe6d4" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M60 68v10M100 68v12M140 68v10"/></g></svg>',
  suporte:'<svg viewBox="0 0 200 80"><path d="M40 60h120M52 60v-22M148 60v-22" stroke="#55677a" stroke-width="6" stroke-linecap="round" fill="none"/></svg>',
  papeis:'<svg viewBox="0 0 200 150"><rect x="20" y="96" width="160" height="12" rx="4" fill="#3d4b5c"/><rect x="34" y="108" width="10" height="42" fill="#1c2531"/><rect x="156" y="108" width="10" height="42" fill="#1c2531"/><g fill="#eef4f6" stroke="#9aa8b5" stroke-width="1.5"><rect x="44" y="70" width="60" height="26" transform="rotate(-6 74 83)"/><rect x="50" y="52" width="60" height="26" transform="rotate(5 80 65)"/><rect x="46" y="32" width="60" height="26" transform="rotate(-9 76 45)"/><rect x="112" y="64" width="50" height="32" transform="rotate(8 137 80)"/></g><path d="M56 42h36M56 50h24M122 74h30M122 82h20" stroke="#55677a" stroke-width="2.5"/></svg>'
};
function teatro(raiz,hist){
  raiz.classList.add("teatro");raiz.textContent="";
  const abas=el("div","teatro-abas");abas.setAttribute("role","tablist");
  const palco=el("div","palco"),titulo=el("div","palco-titulo"),falas=el("div","falas"),acao=el("div","palco-acao");
  falas.setAttribute("aria-live","polite");
  const ctrl=el("div","teatro-ctrl"),bProx=el("button",null,"Pular fala"),bDeNovo=el("button",null,"Ver de novo"),dica=el("span");
  bProx.type=bDeNovo.type="button";ctrl.append(bProx,bDeNovo,dica);
  const fim=el("div","teatro-fim"),pg=el("div","teatro-perg");fim.hidden=true;
  palco.append(titulo,falas,acao);raiz.append(abas,palco,pg,ctrl,fim);
  /* aba "embed": a cena mora numa página própria (ex.: /sst, com mais bonecos) e aparece aqui num quadro do mesmo tamanho */
  let quadro=null;
  function mostraQuadro(src){
    if(!quadro){quadro=el("iframe","teatro-embed");quadro.title="Cena animada";quadro.loading="lazy";raiz.insertBefore(quadro,palco);
      addEventListener("message",e=>{if(quadro&&e.source===quadro.contentWindow&&e.data&&e.data.sstAltura)quadro.style.height=Math.max(560,e.data.sstAltura)+"px"})}
    if(quadro.getAttribute("src")!==src)quadro.src=src;
    quadro.hidden=false;palco.hidden=ctrl.hidden=true;
  }
  let vez=0,pula=null,atual=0,A={},C={},rz=null;
  const espera=ms=>new Promise(r=>{const t=setTimeout(()=>{pula=null;r()},ms);pula=()=>{clearTimeout(t);pula=null;r()}});
  bProx.onclick=()=>{if(pula)pula()};bDeNovo.onclick=()=>toca(atual);
  hist.forEach((h,k)=>{const b=el("button",null,h.aba);b.type="button";b.setAttribute("role","tab");b.onclick=()=>toca(k);abas.append(b)});
  function ator(id,def){
    const d=el("div","ator "+id),e=el("span","emo");d.append(e);
    if(id==="z"){const r=el("div");d.append(r);rz=rosto(r,{});const w=el("div","rodas");w.append(el("i"),el("i"));d.append(w);d.append(el("span","nome","Zaac"))}
    else{d.insertAdjacentHTML("beforeend",boneco(def));d.append(el("span","nome",def.nome))}
    d.style.left=(id==="a"?-30:130)+"%";palco.append(d);return {d,e,lado:id==="a"?-30:130,nome:id==="z"?"Zaac":def.nome};
  }
  /* se as falas ou a tabela não couberem, o palco cresce em vez de cortar */
  function ajusta(){const f=falas.children;if(!f.length)return;const sobra=(f[f.length-1].getBoundingClientRect().bottom-f[0].getBoundingClientRect().top)-falas.clientHeight;
    if(sobra>0)palco.style.height=(palco.offsetHeight+sobra+14)+"px"}
  function emo(x,t,bom){x.e.textContent=t||"";x.e.className="emo"+(bom?" bom":"")+(t==="bzz"?" treme":"");if(t){x.e.style.animation="none";void x.e.offsetWidth;x.e.style.animation=""}}
  async function anda(x,pos,ms){x.d.classList.add("andando");x.d.style.left=pos+"%";await espera(calmo?150:(ms||1300));x.d.classList.remove("andando")}
  function balao(id,txt){
    [...falas.querySelectorAll(".balao")].forEach(b=>b.classList.add("velho"));
    const bs=falas.querySelectorAll(".balao");if(bs.length>=2)bs[0].remove();
    const b=el("div","balao "+id);b.append(el("small",null,A[id].nome),document.createTextNode(txt));falas.append(b);ajusta();
    const x=A[id];x.d.classList.remove("fala");void x.d.offsetWidth;x.d.classList.add("fala");
    if(id==="z"&&rz){rz.falar(true);setTimeout(()=>rz.falar(false),900)}
  }
  async function passo(p,my){
    if(p.entra){const x=A[p.entra];await anda(x,p.x)}
    else if(p.vai){await anda(A[p.vai],p.x,p.ms)}
    else if(p.sobe!==undefined){const x=A[p.quem];emo(x,"");x.d.classList.add("andando");x.d.style.transform="translateX(-50%) translateY(-"+p.sobe+"px)";await espera(calmo?150:900);x.d.classList.remove("andando")}
    else if(p.mostra||p.some){if(p.mostra&&C[p.mostra])C[p.mostra].hidden=false;if(p.some&&C[p.some])C[p.some].hidden=true;await espera(p.ms||300)}
    else if(p.sai){const x=A[p.sai];emo(x,"");await anda(x,x.lado)}
    else if(p.diz){const x=A[p.diz];if(p.emo!==undefined)emo(x,p.emo,p.bom);if(p.tenso!==undefined)x.d.classList.toggle("tenso",p.tenso);
      if(p.pula){x.d.classList.remove("pula");void x.d.offsetWidth;x.d.classList.add("pula")}
      if(p.diz==="z"&&rz)rz.humor(p.feliz?"feliz":"");
      balao(p.diz,p.t);await espera(1100+p.t.length*42)}
    else if(p.emo!==undefined&&p.quem){const x=A[p.quem];emo(x,p.emo,p.bom);if(p.tenso!==undefined)x.d.classList.toggle("tenso",p.tenso);if(p.dorme!==undefined)x.d.classList.toggle("dorme",p.dorme);await espera(p.ms||700)}
    else if(p.esc){falas.querySelectorAll(".balao").forEach(b=>b.classList.add("velho"));
      const b=el("button","chama",p.esc);b.type="button";acao.append(b);palco.classList.add("escolha");dica.textContent="Sua vez: clique no botão laranja.";
      await new Promise(r=>{b.onclick=r});palco.classList.remove("escolha");if(my!==vez)return;acao.textContent="";dica.textContent=""}
    else if(p.painel){falas.textContent="";const g=el("div","v-linhas");const c=el("div","pcab");c.append(el("span",null,p.painel.cab));if(p.painel.nota)c.append(el("small",null,p.painel.nota));g.append(c);
      p.painel.linhas.forEach((r,i)=>{const d=el("div",r[2]||"");d.style.setProperty("--d",(.25+i*.45)+"s");d.append(el("span",null,r[0]),el("b",null,r[1]));g.append(d)});
      falas.append(g);ajusta();
      if(rz){rz.falar(true);setTimeout(()=>rz.falar(false),p.painel.linhas.length*450)}
      await espera(1800+p.painel.linhas.length*750)}
    else if(p.perg){const w=el("div","pergs");w.append(el("small",null,"Agora o chefe é você. Pergunte ao Zaac:"));let n=0,ocupado=false,fecha;
      const pronto=new Promise(r=>{fecha=r});
      p.perg.forEach(q=>{const b=el("button",null,q[0]);b.type="button";b.onclick=async()=>{if(ocupado)return;ocupado=true;b.disabled=true;n++;
        balao(p.quem||"b",q[0]);await espera(900);if(my!==vez)return;if(rz)rz.humor("feliz");balao("z",q[1]);await espera(600);ocupado=false;if(n===p.perg.length)segue.textContent="Ver a conclusão"};w.append(b)});
      const segue=el("button","segue","Pular perguntas");segue.type="button";segue.onclick=()=>fecha();w.append(segue);pg.append(w);
      dica.textContent="Sua vez: escolha uma pergunta.";await pronto;if(my!==vez)return;pg.textContent="";dica.textContent=""}
  }
  async function toca(k){
    const my=++vez;if(pula)pula();atual=k;const h=hist[k];
    [...abas.children].forEach((b,i)=>b.setAttribute("aria-selected",i===k));
    if(h.embed){palco.querySelectorAll(".ator,.adereco").forEach(x=>x.remove());pg.textContent="";fim.hidden=true;dica.textContent="";mostraQuadro(h.embed);return}
    if(quadro){quadro.hidden=true;quadro.src="about:blank";quadro.removeAttribute("src")}palco.hidden=ctrl.hidden=false;
    palco.querySelectorAll(".ator,.adereco").forEach(x=>x.remove());palco.classList.remove("escolha");palco.style.height="";falas.textContent="";acao.textContent="";pg.textContent="";fim.hidden=true;dica.textContent="";
    titulo.textContent=h.titulo;
    C={};palco.style.setProperty("--extra",(h.alto||0)+"px");
    (h.cenario||[]).forEach(c=>{const d=el("div","adereco"+(c.frente?" frente":""));d.style.left=c.x+"%";if(c.larg)d.style.width=c.larg+"px";if(c.y)d.style.bottom="calc(15% + "+c.y+"px)";if(c.oculto)d.hidden=true;if(c.id)C[c.id]=d;d.innerHTML=ADERECOS[c.tipo];palco.append(d)});
    A={a:ator("a",h.a),b:ator("b",h.b),z:ator("z")};
    if(h.inicio)for(const id in h.inicio){const x=A[id];x.d.style.transition="none";x.d.style.left=h.inicio[id]+"%";void x.d.offsetWidth;x.d.style.transition=""}
    await espera(350);
    for(const p of h.passos){if(my!==vez)return;await passo(p,my)}
    if(my!==vez)return;
    fim.textContent="";const t=el("p");t.innerHTML=h.fim;fim.append(t);const ac=el("div","acoes");
    (h.botoes||[]).forEach(b=>{const a=el("a","bt "+(b.msg?"bt-w":"bt-l"));if(b.msg){a.innerHTML=IC.zap;a.append(el("span",null,b.txt));a.href=whats(b.msg);a.target="_blank";a.rel="noopener"}else{a.textContent=b.txt;a.href=b.href}ac.append(a)});
    if(k<hist.length-1){const n=el("button","bt bt-l","Próxima cena: "+hist[k+1].aba);n.type="button";n.onclick=()=>{toca(k+1);palco.scrollIntoView({block:"center",behavior:calmo?"auto":"smooth"})};ac.append(n)}
    fim.append(ac);fim.hidden=false;
  }
  /* começa sozinho quando o palco aparece na tela */
  [...abas.children][0].setAttribute("aria-selected","true");titulo.textContent=hist[0].titulo;
  if(hist[0].embed)toca(0); /* a página do quadro começa sozinha quando aparece na tela */
  else if("IntersectionObserver" in window){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();toca(0)}},{threshold:.35});io.observe(palco)}else toca(0);
  return {toca};
}

/* ---------- fundo: grade discreta com poucos pulsos ---------- */
function fundo(cv){
  const g=cv.getContext("2d");let W=0,H=0,roda=false,quadro=0;const pulsos=[],P=48;
  function novo(){const h=Math.random()<.5;return h?{h,l:Math.floor(Math.random()*H/P)*P+P/2,p:Math.random()*W,v:.5+Math.random()}:{h,l:Math.floor(Math.random()*W/P)*P+P/2,p:Math.random()*H,v:.5+Math.random()}}
  function mede(){const r=cv.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
    pulsos.length=0;const m=Math.round(Math.min(9,W/150));for(let i=0;i<m;i++)pulsos.push(novo())}
  function pinta(){
    g.clearRect(0,0,W,H);g.strokeStyle="rgba(63,230,212,.055)";g.lineWidth=1;g.beginPath();
    for(let x=P/2;x<W;x+=P){g.moveTo(x,0);g.lineTo(x,H)}for(let y=P/2;y<H;y+=P){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
    pulsos.forEach(p=>{p.p+=p.v;let x,y,x2,y2;if(p.h){x=p.p%W;y=p.l;x2=x-40;y2=y}else{x=p.l;y=p.p%H;x2=x;y2=y-40}
      const gr=g.createLinearGradient(x,y,x2,y2);gr.addColorStop(0,"rgba(63,230,212,.7)");gr.addColorStop(1,"rgba(63,230,212,0)");
      g.strokeStyle=gr;g.lineWidth=1.5;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()});
  }
  function laco(){if(!roda)return;pinta();quadro=requestAnimationFrame(laco)}
  mede();pinta();
  let tm;addEventListener("resize",()=>{clearTimeout(tm);tm=setTimeout(()=>{mede();pinta()},150)});
  if(calmo||!("IntersectionObserver" in window))return;
  let naTela=false;const liga=()=>{const v=naTela&&!document.hidden;if(v&&!roda){roda=true;quadro=requestAnimationFrame(laco)}else if(!v&&roda){roda=false;cancelAnimationFrame(quadro)}};
  new IntersectionObserver(es=>{naTela=es[0].isIntersecting;liga()}).observe(cv);
  document.addEventListener("visibilitychange",liga);
}

window.Zaac={config:o=>Object.assign(CFG,o),rosto,teatro,whats,fundo,icones:IC,el,calmo};
})();

(function(){
const ZAAC_SELLER="../zaac-seller/";
Zaac.config({whats:SITE.whats,nomeRobo:"Zaac"});
/* ===== cenas com bonecos (uma seção só) ===== */
const FIC="valores fictícios";
const palcoEl=document.getElementById("teatro"),quais=(palcoEl.dataset.cenas||"0,1,2,3").split(",").map(Number);
if(quais.length===1)palcoEl.classList.add("uma");
Zaac.teatro(palcoEl,[
 {aba:"Exame vencido na obra",titulo:"Portaria da obra",embed:"../sst/index.html?embed"},
 {aba:"Lucro no Mercado Livre",titulo:"A reunião do resultado",
  a:{nome:"Funcionário",camisa:"#3b82c4",cabelo:"#2b1d14"},b:{nome:"Chefe",camisa:"#56606e",cabelo:"#8f98a3",gravata:1,oculos:1,pele:"#d9a27a"},
  cenario:[{tipo:"mesa",x:76,frente:1}],inicio:{b:76},
  passos:[{entra:"a",x:24},
   {diz:"a",t:"Chefe, saiu o resultado! Vendemos R$ 84.350 este mês!",emo:"!",bom:1,pula:1},
   {diz:"b",t:"Boa! E o líquido? Quanto sobrou?"},
   {diz:"a",t:"O líquido... ééé...",emo:"?",tenso:true},
   {diz:"b",t:"Quanto gastou de ADS por anúncio? Entrou o frete? Colocou os custos da operação?",emo:"?"},
   {diz:"a",t:"Então... isso eu ia ver na planilha.",emo:"..."},
   {esc:"Chamar o Zaac"},
   {entra:"z",x:50},
   {diz:"z",t:"Bip! Já fiz essa conta. Puxei tudo direto do Mercado Livre.",feliz:1},
   {painel:{cab:"Resultado do mês",linhas:[["Faturamento","R$ 84.350"],["Produto e taxas do ML","− R$ 38.859"],["Fretes","− R$ 18.130"],["Imposto e ADS","− R$ 9.021"],["Operação e retirada","− R$ 5.150"],["Lucro de verdade","R$ 13.190 · 15,6%","ok"]],nota:FIC}},
   {emo:"!",quem:"b",bom:1},{emo:"",quem:"a",tenso:false,ms:200},
   {perg:[["Qual anúncio dá prejuízo?","Dois vendem bem e perdem dinheiro a cada venda. Já marquei os dois em vermelho."],["Quanto o ADS consome?","R$ 3.960 no mês. Em três anúncios, o ADS custa mais do que o lucro que traz."],["Qual é o meu preço mínimo?","Calculo o preço mínimo de cada anúncio, para você nunca vender no prejuízo."]]}],
  fim:"<b>Onde entra o lucro:</b> você para de empurrar anúncio que dá prejuízo e coloca o dinheiro no que sobra de verdade. O Zaac Seller faz essa conta sozinho, anúncio por anúncio.",
  botoes:[{txt:"Conhecer o Zaac Seller",href:ZAAC_SELLER},{txt:"Tirar uma dúvida",msg:"Olá, Adriano! Vi a cena do Zaac Seller no site e quero saber mais."}]},
 {aba:"Cliente fora de hora",titulo:"21h47, loja fechada",
  a:{nome:"Cliente",camisa:"#c4573b",cabelo:"#3a2414",longo:1},b:{nome:"Dono",camisa:"#4d7a52",cabelo:"#2b1d14"},
  cenario:[{tipo:"porta",x:74}],
  passos:[{entra:"a",x:30},
   {diz:"a",t:"Oi! Vocês têm horário amanhã à tarde?"},
   {emo:"...",quem:"a",ms:1500},
   {diz:"a",t:"Ninguém responde. Vou ver no concorrente.",tenso:true},
   {vai:"a",x:12,ms:900},
   {esc:"Chamar o Zaac"},
   {entra:"z",x:54},
   {diz:"z",t:"Opa, espera! Tem sim: 14h, 15h30 ou 17h. Qual fica melhor?",feliz:1},
   {vai:"a",x:30,ms:900},
   {diz:"a",t:"15h30!",emo:"!",bom:1,tenso:false},
   {diz:"z",t:"Reservado. Amanhã cedo eu te mando um lembrete.",feliz:1},
   {sai:"a"},{entra:"b",x:80},
   {diz:"b",t:"Bom dia! Ué, a agenda já tem cliente novo?",emo:"?"},
   {diz:"z",t:"Três. Fechei tudo enquanto você dormia.",feliz:1},
   {emo:"!",quem:"b",bom:1},
   {painel:{cab:"Conta de exemplo",linhas:[["Clientes que não esperam","1 por dia"],["Valor médio de cada um","R$ 60"],["Dias de trabalho no mês","22"],["Deixa de entrar","R$ 1.320 por mês","falso2"]],nota:"troque pelos seus números"}},
   {perg:[["E se for um pedido complicado?","Eu chamo você e já entrego o resumo da conversa pronto."],["Ele fala do meu jeito?","Uso as suas regras, os seus preços e o seu jeito de falar."],["Atende vários ao mesmo tempo?","Quantos chegarem. Ninguém fica na fila."]]}],
  fim:"<b>Onde entra o lucro:</b> quem pergunta fora de hora e recebe resposta marca com você, e não com o vizinho. Você atende quem importa; o repetitivo fica com o robô.",
  botoes:[{txt:"Quero no meu WhatsApp",msg:"Olá, Adriano! Vi a cena do atendimento no site e quero isso no meu WhatsApp."}]},
 {aba:"Qual planilha?",titulo:"Quanto sobrou este mês?",
  a:{nome:"Dona",camisa:"#c43b7a",cabelo:"#3a2414",longo:1},b:{nome:"Funcionário",camisa:"#3b82c4",cabelo:"#2b1d14"},
  cenario:[{tipo:"papeis",x:50}],inicio:{b:78},
  passos:[{entra:"a",x:22},
   {diz:"a",t:"Quanto sobrou este mês?"},
   {diz:"b",t:"Está na planilha!"},
   {diz:"a",t:"Qual delas?",emo:"?"},
   {diz:"b",t:"A do caderno... ou a do celular?",emo:"?",tenso:true},
   {esc:"Chamar o Zaac"},
   {entra:"z",x:50},
   {diz:"z",t:"Juntei pedidos, estoque e caixa num lugar só. Olha o painel.",feliz:1},
   {painel:{cab:"Resumo do mês",linhas:[["Entradas","R$ 18.400"],["Saídas","R$ 11.250"],["Sobrou","R$ 7.150","ok"]],nota:FIC}},
   {diz:"a",t:"Agora eu decido olhando número, e não no chute.",emo:"!",bom:1,pula:1},
   {emo:"",quem:"b",tenso:false,ms:200},
   {perg:[["Faz recibo e contrato?","Preencho sozinho, sem ninguém digitar tudo de novo."],["Dá para ver pelo celular?","Sim. O painel abre no celular, de onde você estiver."],["E o estoque?","Aviso quando estiver na hora de repor."]],quem:"a"}],
  fim:"<b>Onde entra o lucro:</b> quem enxerga o número certo corta o gasto certo. Um sistema do tamanho do seu negócio, sem tela que você não usa.",
  botoes:[{txt:"Quero um sistema assim",msg:"Olá, Adriano! Vi a cena do sistema sob medida no site e quero saber mais."}]}
].filter((c,i)=>quais.includes(i)));
})();
