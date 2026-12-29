(()=>{
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,$=s=>document.querySelector(s);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),cor=c=>`rgb(${c.map(Math.round)})`,lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// hora, topo do ceu, horizonte
const H=[[5.5,[24,34,78],[196,96,92]],[7,[38,78,142],[250,176,112]],[10,[22,92,158],[150,206,236]],[13,[18,94,168],[142,208,242]],[16,[26,84,150],[190,206,212]],[17.6,[44,56,118],[252,158,84]],[19,[14,26,56],[96,62,104]],[21,[8,17,36],[22,40,74]]];
const tom=h=>{let i=0;while(i<H.length-2&&h>H[i+1][0])i++;const a=H[i],b=H[i+1],t=lim((h-a[0])/(b[0]-a[0]));return[mix(a[1],b[1],t),mix(a[2],b[2],t)]};
function cena(cv,base0){
  const x=cv.getContext('2d');let W=0,A=0,F=0;
  const medir=()=>{const d=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();W=r.width;F=r.height;A=F-(base0?base0.offsetHeight:0);cv.width=W*d;cv.height=F*d;x.setTransform(d,0,0,d,0,0)};
  const poli=(p,f)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fillStyle=f;x.fill()};
  const pintar=h=>{
    const [t,b]=tom(h),forca=lim(Math.sin((h-5.7)/12.6*Math.PI)),dia=h>5.6&&h<18.7;
    let g=x.createLinearGradient(0,0,0,A*.86);g.addColorStop(0,cor(t));g.addColorStop(.45,cor(mix(t,b,.28)));g.addColorStop(1,cor(b));x.fillStyle=g;x.fillRect(0,0,W,A);
    if(h>18.4){const o=lim((h-18.4)/1.4);for(let i=0;i<70;i++){const px=(i*137.5%101)/101*W,py=(i*61.8%67)/67*A*.6;x.fillStyle=`rgba(255,255,255,${o*(.25+(i%5)*.13)})`;x.fillRect(px,py,i%7?1.4:2.2,i%7?1.4:2.2)}}
    const largo=W>820,chao=largo?A*.9:A-W*.09,k=lim((h-5.5)/13.2);
    const sx=largo?W*(.62+k*.34):W*(.56+k*.36),sy=largo?chao-A*.03-Math.sin(k*Math.PI)*A*.66:chao-W*.40-Math.sin(k*Math.PI)*W*.13;
    if(h<19.3){const r=largo?Math.min(W,A)*.045:22,c=mix([255,130,60],[255,205,70],forca);
      g=x.createRadialGradient(sx,sy,0,sx,sy,r*7);g.addColorStop(0,`rgba(${c.map(Math.round)},.75)`);g.addColorStop(.25,`rgba(${c.map(Math.round)},.25)`);g.addColorStop(1,`rgba(${c.map(Math.round)},0)`);x.fillStyle=g;x.fillRect(sx-r*7,sy-r*7,r*14,r*14);
      x.beginPath();x.arc(sx,sy,r,0,7);x.fillStyle=cor(mix(c,[255,240,190],forca*.55));x.fill()}
    // relevo do noroeste: quase plano
    const terra=mix(mix(b,[20,48,62],.72),[12,22,40],h>18?lim((h-18)/2):0);
    x.beginPath();x.moveTo(0,A);for(let i=0;i<=40;i++){const q=i/40;x.lineTo(q*W,chao-10-Math.sin(q*5+1)*9-Math.sin(q*13)*4)}x.lineTo(W,A);x.fillStyle=cor(terra);x.fill();
    // casa
    const L=largo?Math.min(W*.44,A*.86):W*1.02,ox=largo?W*.95-L:-W*.01,y0=chao-L*.36,sombra=v=>cor(mix([10,20,40],v,.3+.7*(dia?.25+forca*.75:.08)));
    const p=[[ox+L*.17,y0],[ox+L*.90,y0-L*.045],[ox+L*1.0,y0+L*.25],[ox+L*.04,y0+L*.31]];
    poli([[ox+L*.09,y0+L*.26],[ox+L*.95,y0+L*.21],[ox+L*.95,A+2],[ox+L*.09,A+2]],sombra([236,226,208]));
    const noite=lim((h-17.6)/1.6);[.2,.42,.68].forEach((q,i)=>{const jx=ox+L*q,jy=y0+L*.355,lw=L*(i==2?.17:.13);x.fillStyle=noite>0?cor(mix([52,76,100],[255,206,110],noite)):sombra([92,128,152]);x.fillRect(jx,jy,lw,L*.11);x.fillStyle=sombra([250,246,236]);x.fillRect(jx+lw/2-1.5,jy,3,L*.11);
      if(noite>0){const gg=x.createRadialGradient(jx+lw/2,jy+L*.05,0,jx+lw/2,jy+L*.05,L*.2);gg.addColorStop(0,`rgba(255,200,100,${.35*noite})`);gg.addColorStop(1,'rgba(255,200,100,0)');x.fillStyle=gg;x.fillRect(jx-L*.2,jy-L*.15,L*.55,L*.45)}});
    poli(p,sombra([176,92,62]));
    const pt=(u,v)=>{const a=[p[0][0]+(p[1][0]-p[0][0])*u,p[0][1]+(p[1][1]-p[0][1])*u],c=[p[3][0]+(p[2][0]-p[3][0])*u,p[3][1]+(p[2][1]-p[3][1])*u];return[a[0]+(c[0]-a[0])*v,a[1]+(c[1]-a[1])*v]};
    x.lineWidth=1;x.strokeStyle='rgba(30,12,8,.22)';for(let i=1;i<16;i++){x.beginPath();x.moveTo(...pt(0,i/16));x.lineTo(...pt(1,i/16));x.stroke()}
    const C=6,R=3,luz=k*C;
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){
      const u=.09+c*.137,v=.1+r*.272,q=[pt(u,v),pt(u+.129,v),pt(u+.129,v+.255),pt(u,v+.255)];
      const brilho=dia?Math.exp(-(((c+.5-luz)/1.5)**2)-(((r-.9)/2.1)**2))*(.25+forca*.75):0;
      const base=mix([10,18,38],[24,66,128],dia?.2+forca*.8:.12);
      const gg=x.createLinearGradient(...q[0],...q[2]);gg.addColorStop(0,cor(mix(base,[255,232,170],brilho*.95)));gg.addColorStop(.6,cor(mix(base,[120,190,240],brilho*.6)));gg.addColorStop(1,cor(base));poli(q,gg);
      x.strokeStyle=`rgba(190,215,240,${.10+forca*.2})`;x.lineWidth=.8;
      for(let i=1;i<4;i++){x.beginPath();x.moveTo(...pt(u+.129*i/4,v));x.lineTo(...pt(u+.129*i/4,v+.255));x.stroke()}
      for(let i=1;i<6;i++){x.beginPath();x.moveTo(...pt(u,v+.255*i/6));x.lineTo(...pt(u+.129,v+.255*i/6));x.stroke()}
      x.beginPath();q.forEach((z,i)=>i?x.lineTo(...z):x.moveTo(...z));x.closePath();x.strokeStyle=dia?'rgba(225,235,245,.75)':'rgba(130,150,180,.4)';x.lineWidth=1.6;x.stroke()}
  };
  return{medir,pintar};
}
const ceu=cena($('#ceu'),$('.hora')),noite=cena($('#noite')),sol=$('#sol'),rel=$('#relogio'),fr=$('#frase');
const falas=h=>h<7?'O sol nasce e os painéis acordam.':h<10?'A luz sobe e a geração também.':h<14.5?'Sol alto, hora boa do telhado.':h<17?'Ainda gerando pra casa usar.':h<18.5?'Fim do dia: a sobra vira crédito.':'De noite, a casa usa a rede.';
let mexeu=false;
const por=(h,fala)=>{ceu.pintar(h);const m=Math.floor(h%1*6)*10;rel.textContent=Math.floor(h)+'h'+(m?String(m).padStart(2,'0'):'');fr.textContent=fala?falas(h):'Arraste o sol';sol.setAttribute('aria-valuetext',rel.textContent+'. '+falas(h))};
const tudo=()=>{ceu.medir();noite.medir();por(+sol.value,mexeu);noite.pintar(20.6)};
sol.addEventListener('input',()=>{mexeu=true;por(+sol.value,true)});
let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw||innerWidth>820){lw=innerWidth;tudo()}});
tudo();
if(!calmo){const de=5.6,ate=10,t0=performance.now();const passo=t=>{if(mexeu)return;const q=lim((t-t0)/2600),e=1-(1-q)**3,h=de+(ate-de)*e;sol.value=h;por(h,false);if(q<1)requestAnimationFrame(passo)};requestAnimationFrame(passo)}
const f=$('#form'),msg=$('#msg'),env=$('#enviar');
const montar=()=>{const d=new FormData(f),t=`Olá, TKR! Quero um orçamento de energia solar ${d.get('onde')}. A conta de luz vem ${d.get('conta')} e o telhado é ${d.get('telhado').startsWith('que')?'um que ainda não sei dizer o tipo':d.get('telhado')}. Podemos conversar?`;msg.textContent=t;env.href='https://wa.me/5517997152178?text='+encodeURIComponent(t)};
f.addEventListener('change',montar);f.addEventListener('submit',e=>e.preventDefault());montar();
})();
