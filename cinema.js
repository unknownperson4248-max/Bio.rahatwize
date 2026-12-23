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
  $('name').replaceChildren(words.join(' '),last);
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
    link.append(title,note,arrow);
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
const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
    observer.unobserve(target);
    if(!paused)target.animate([{opacity:0,transform:'translateY(38px)'},{opacity:1,transform:'none'}],{duration:720,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
});
document.querySelectorAll('.chapter').forEach(section=>observer.observe(section));

// Project a tubular trefoil from a moving 3D camera. Rings follow its tangent.
const canvas=$('knot'),ctx=canvas.getContext('2d');
const {sin,cos,PI}=Math,turn=PI*2;
const path=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.25*sin(3*t)];
const curve=Array.from({length:220},(_,i)=>path(turn*i/220));
const dust=Array.from({length:145},()=>[Math.random(),Math.random(),Math.random()]);
let w,h,x=0,y=0,tx=0,ty=0,phase=0,frame=0,last=0,active=true;
function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  const scale=Math.min(2,devicePixelRatio);
  canvas.width=w*scale;canvas.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);
  draw();
}
function draw(){
  const mobile=innerWidth<=760;
  let unit=mobile?Math.min(w*.135,(h-$('headerBio').getBoundingClientRect().bottom+scrollY-40)/7.6):Math.min(w*.077,h*.137);
  const cx=w*(mobile?.51:.725),cy=mobile?(h-94+$('headerBio').getBoundingClientRect().bottom+scrollY-70)/2:h*.48;
  ctx.clearRect(0,0,w,h);
  for(const [a,b,c] of dust){
    ctx.fillStyle='rgba(255,66,79,'+(.18+c*.7)+')';
    ctx.beginPath();ctx.arc((a*w+phase*6*c)%w,((b*h-phase*10*c)%h+h)%h,c*1.35,0,turn);ctx.fill();
  }
  const pitch=.29+sin(phase*.34)*.32+y*.32,yaw=.22+sin(phase*.27)*.42+x*.43,spin=-.44+phase*.085;
  const points=curve.map(([a,b,c])=>{
    const v=b*cos(pitch)-c*sin(pitch),z=b*sin(pitch)+c*cos(pitch);
    const u=a*cos(yaw)+z*sin(yaw),d=z*cos(yaw)-a*sin(yaw);
    return [u*cos(spin)-v*sin(spin),v*cos(spin)+u*sin(spin),d];
  });
  const rings=points.map(([u,v,z],i)=>{
    const [a,b,c]=points[(i+1)%points.length],dx=a-u,dy=b-v,dz=c-z;
    return {u,v,z,i,angle:Math.atan2(dy,dx),ratio:Math.abs(dz)/Math.hypot(dx,dy,dz)};
  });
  // Keep the entire rotating silhouette clear of the type and the action.
  const roomX=mobile?w*.45:w*.246;
  const roomY=mobile?h-107-cy:h*.435;
  for(const {u,v,z} of rings){
    const perspective=(11-z)/11;
    unit=Math.min(unit,roomX*perspective/(Math.abs(u)+.63),roomY*perspective/(Math.abs(v)+.63));
  }
  rings.sort((a,b)=>a.z-b.z);
  for(const {u,v,z,i,angle,ratio} of rings){
    const scale=unit*11/(11-z),r=.61*scale;
    const light=(1+cos(angle+.8+sin(i*turn/220)*.9))/2;
    ctx.save();ctx.translate(cx+u*scale,cy+v*scale);ctx.rotate(angle);
    ctx.scale(Math.max(.16,ratio),1);
    const grad=ctx.createLinearGradient(0,-r,0,r);
    grad.addColorStop(0,'#ff6165');grad.addColorStop(.055,'#b60718');
    grad.addColorStop(.24,'#3b0109');grad.addColorStop(.51,'#110208');
    grad.addColorStop(.78,'#67000e');grad.addColorStop(.93,'#ed0b25');grad.addColorStop(1,'#ff6068');
    ctx.beginPath();ctx.arc(0,0,r,0,turn);ctx.fillStyle=grad;ctx.fill();
    ctx.strokeStyle='rgba(255,55,65,'+(.35+.55*light)+')';ctx.lineWidth=Math.max(.85,r*.027);ctx.stroke();
    ctx.beginPath();const start=3.7-angle+.4*sin(i*.09);
    ctx.arc(0,0,r*.98,start,start+.39);ctx.strokeStyle='#ffb6a7';ctx.lineWidth=r*.038;ctx.stroke();
    ctx.restore();
  }
}
function tick(time){
  if(time-last>31){
    phase+=Math.min(.06,(time-last)/1000);last=time;
    x+=(tx-x)*.075;y+=(ty-y)*.075;draw();
  }
  frame=requestAnimationFrame(tick);
}
function refresh(){
  cancelAnimationFrame(frame);
  document.body.classList.toggle('paused',paused);
  const label=paused?'Play motion':'Pause motion';
  $('motion').setAttribute('aria-label',label);$('motion').title=label;
  if(!paused&&active&&!document.hidden)frame=requestAnimationFrame(tick);
  if(paused)$('cursor').style.opacity=0;
}
$('motion').hidden=false;
$('motion').onclick=()=>{paused=!paused;refresh()};
reduced.addEventListener('change',()=>{paused=reduced.matches;refresh()});
document.addEventListener('visibilitychange',refresh);
new IntersectionObserver(([entry])=>{active=entry.isIntersecting;refresh()}).observe(canvas);
window.addEventListener('pointermove',e=>{
  if(paused)return;
  tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;
  if(e.pointerType==='mouse'){
    $('cursor').style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';
    $('cursor').style.opacity=1;
  }
});
document.addEventListener('pointerleave',()=>$('cursor').style.opacity=0);
new ResizeObserver(resize).observe(canvas);
document.fonts.ready.then(resize);
resize();refresh();
