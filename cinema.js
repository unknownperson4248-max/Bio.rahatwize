'use strict';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const safe=value=>{
  if(!value)return '';
  try{const u=new URL(value,location.origin);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}
};
function render(data){
  const name=data.name||'Rahat Wize',words=name.trim().split(/\s+/);
  const last=document.createElement('span');
  last.textContent=words.pop();
  $('name').replaceChildren(words.join(" ")+" ",last);
  if(data.photo&&safe(data.photo))$('portrait').src=safe(data.photo);
  $('portrait').alt=name;
  for(const key of ['headerBio','footerCredit','bio'])if(data[key])$(key).textContent=data[key];
  if(/^Welcome to my Portfilo/i.test($('bio').textContent))$('bio').textContent='Welcome to my portfolio.';
  let count=0;
  for(const item of data.links||[]){
    const url=safe(item.url);
    if(!url||item.visible===false||item.enabled===false)continue;
    const project=/wizefftopup\.com$/.test(new URL(url).hostname)||/FF ID BUY/i.test(item.name);
    const link=document.createElement('a');
    link.className=project?'project':'row';
    link.href=url;link.target='_blank';link.rel='noopener noreferrer';
    const title=document.createElement(project?'strong':'span');
    title.textContent=item.brand||item.name;
    const note=document.createElement('small');
    note.textContent=item.sub||'';
    const arrow=document.createElement('b');
    arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');
    if(project)link.append(emblem(count));link.append(title,note,arrow);
    if(project&&count++===0)$('projects').replaceChildren();
    $(project?'projects':'links').append(link);
  }
  if(!$('links').children.length)$('links').textContent='Social links are currently unavailable.';
}
async function load(){
  const response=await fetch('/api/config',{cache:'no-store'});
  if(!response.ok)throw Error('Profile unavailable');
  return response.json();
}
const initialName=$('name').textContent;
if(!paused&&!location.hash)$('intro').hidden=false;
load().catch(()=>({})).then(data=>{
  render({name:initialName,...data});resize();
  if(data.introEnabled===false)$('intro').hidden=true;
});
function emblem(index){
 const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
 el.setAttribute('viewBox','0 0 200 140');el.setAttribute('aria-hidden','true');
 el.innerHTML='<defs><linearGradient id="metal'+index+'" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ff808b"/><stop offset=".52" stop-color="#a40317"/><stop offset=".9" stop-color="#ff112b"/><stop offset="1" stop-color="#610010"/></linearGradient></defs><g stroke="#ff9d9f" stroke-width=".8" fill="url(#metal'+index+')">'+(index?'<path d="M56 31Q35 31 28 62L18 103Q16 136 50 112L71 91H129L150 112Q184 136 182 103L172 62Q165 31 144 31Z"/><path fill="#24000a" d="M51 46h10v11h11v10H61v11H51V67H40V57H51Z"/><circle fill="#310009" cx="135" cy="68" r="7"/><circle fill="#310009" cx="151" cy="53" r="7"/>':'<path d="M19 54L51 19H149L181 54L100 131Z"/><path d="M19 54H181L149 19L128 54L100 19L72 54L51 19ZM72 54L100 131L128 54Z"/><path fill="#fff6" d="M19 54H72L100 131Z"/>')+'</g>';
 return el;
}
const metal=$('knot'),dust=$('sparks'),g=metal.getContext('2d'),d=dust.getContext('2d');
const stars=Array.from({length:125},()=>[Math.random()-.5,Math.random()-.5,Math.random()]);
let time=0,last=0,raf=0,mx=0,my=0,tx=0,ty=0;
function resize(){
 for(const c of [metal,dust]){
  const scale=Math.min(devicePixelRatio,1.6);
  c.width=c.clientWidth*scale;c.height=c.clientHeight*scale;
  c.getContext('2d').setTransform(scale,0,0,scale,0,0);
 }
 update();
}
// Four extruded steel rails in camera space, with a moving specular edge.
function draw(w,h){
 const phone=w<=760,s=phone?Math.min(w*1.1,h*.65):Math.min(w*.62,h);
 const cx=w*(phone?.5:.73),cy=h*(phone?.34:.46);
 const yaw=mx*.26+Math.sin(time*.7)*.09,pitch=my*.19+scrollY/h*.48;
 const {sin,cos}=Math;
 g.clearRect(0,0,w,h);
 for(const angle of [-.78,.78,Math.PI-.78,Math.PI+.78]){
  function project(x,y,z){
   const u=x*cos(angle)-y*sin(angle),v=y*cos(angle)+x*sin(angle);
   const a=u*cos(yaw)+z*sin(yaw),b=z*cos(yaw)-u*sin(yaw);
   const k=s*2.15/(2.15-b*cos(pitch)-v*sin(pitch));
   return [cx+a*k,cy+(v*cos(pitch)-b*sin(pitch))*k];
  }
  function face(points,colors){
   const p=points.map(pt=>project(...pt));
   const fill=g.createLinearGradient(...p[0],...p[3]);
   colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));
   g.fillStyle=fill;g.beginPath();p.forEach(pt=>g.lineTo(...pt));g.closePath();g.fill();
  }
  const start=.06+.75*Math.max(0,1-time/1.65)**3;
  for(let i=0;i<3;i++){
   const y=-.147+i*.108,z=.04-i*.045,x=start+i*.074;
   face([[x,y,z],[1.6,y,z],[1.6,y,z-.065],[x,y,z-.065]],['#ff5b61','#86000c','#140005']);
   face([[x,y,z],[1.6,y,z],[1.6,y+.099,z],[x+.07,y+.099,z]],['#f93643','#48030b','#14060b','#0a080b','#1f0a10','#59000a']);
   face([[x,y+.004,z],[1.6,y+.004,z],[1.6,y+.009,z],[x,y+.009,z]],['#fff2e4','#ff0011']);
  }
 }
}
function update(now=performance.now()){
 cancelAnimationFrame(raf);
 if(!paused)time+=Math.min(.045,(now-last)/1000);
 last=now;mx+=(tx-mx)*.08;my+=(ty-my)*.08;
 if(scrollY<innerHeight*1.3)draw(metal.clientWidth,metal.clientHeight);
 const w=dust.clientWidth,h=dust.clientHeight;
 d.clearRect(0,0,w,h);
 for(const [x,y,z] of stars){
  const k=.12+((z+100-(time*.07+scrollY*.00015)%1)%1);
  d.fillStyle='rgba(255,43,47,'+(.78-k*.55)+')';
  d.beginPath();d.arc(w*(.5+x/k),h*(.5+y/k),.78/k,0,Math.PI*2);d.fill();
 }
 const offset=$('projects').getBoundingClientRect().top/innerHeight;
 [...$('projects').children].forEach((el,i)=>{
  const t=paused||w<761?0:Math.min(1,Math.max(0,(offset-.48)*2));
  el.style.transform=paused?'none':'translateZ('+(-540*t)+'px) rotateY('+((i?-1:1)*(9+48*t)+mx*6)+'deg) rotateX('+(12*t-my*4)+'deg) translateY('+Math.sin(time*1.3+i*2)*6+'px)';
 });
 if(!paused&&!document.hidden)raf=requestAnimationFrame(update);
}
function motion(stop){
 paused=stop;document.body.classList.toggle('paused',paused);
 $('motion').title=paused?'Play motion':'Pause motion';$('motion').setAttribute('aria-label',$('motion').title);
 if(stop){time=Math.max(time,2);$('intro').hidden=true}
 update();
}
$('motion').hidden=false;$('motion').onclick=()=>motion(!paused);
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1});
addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>update());
reduced.addEventListener('change',()=>motion(reduced.matches));
resize();motion(paused);
