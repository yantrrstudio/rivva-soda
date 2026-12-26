import {render} from './lathe.mjs';
const cache=new Map();
function pixels(src){
 if(!cache.has(src))cache.set(src,(async()=>{
   const img=new Image();
   img.src=src;
   await img.decode();
   const scratch=document.createElement('canvas');
   scratch.width=img.naturalWidth;scratch.height=img.naturalHeight;
   const ctx=scratch.getContext('2d');
   ctx.drawImage(img,0,0);
   const map=ctx.getImageData(0,0,scratch.width,scratch.height);
   scratch.width=scratch.height=0;
   return map;
 })().catch(e=>{cache.delete(src);throw e}));
 return cache.get(src);
}
export function mountViewer(box,signal){
 if(!box)return;
 let frame=0,yaw=0,tilt=.116,active=null,moved=false,wrap,lid,loading=false,requested=false;
 const canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d');
 const reset=box.parentElement.querySelector('[data-reset]');
 const label=box.parentElement.querySelector('[data-viewlabel]');
 const normal=label.textContent;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 let low=620;
 function draw(){
  frame=0;
  if(signal.aborted||!box.isConnected||!requested||!wrap||!lid)return;
  if(yaw===0&&tilt===.116){canvas.hidden=true;return}
  const height=active?low:Math.max(360,Math.round(Math.min(box.clientHeight*Math.min(2,devicePixelRatio||1),1500)));
  const width=Math.round(height*.4);
  if(canvas.height!==height){canvas.width=width;canvas.height=height}
  const out=ctx.createImageData(width,height);
  const now=performance.now();
  render(width,height,out.data,wrap,lid,yaw,tilt);
  ctx.putImageData(out,0,0);
  if(active&&performance.now()-now>25)low=440;
  canvas.hidden=false;
 }
 function schedule(){
  if(!frame)frame=requestAnimationFrame(draw)
 }
 async function load(){
  if(loading||wrap||signal.aborted)return;
  loading=true;
  try{
   [wrap,lid]=await Promise.all([pixels('img/'+box.dataset.viewer+'-wrap.webp'),pixels('img/lid.svg')]);schedule();
  }catch{if(!signal.aborted)label.textContent='Tap can to retry'}
  finally{loading=false}
 }
 const listen=(t,n,fn)=>t.addEventListener(n,fn,{signal});
 function turn(y,t){
  requested=true;
  yaw=y;tilt=Math.max(-1.57,Math.min(1.57,t));
  if(!wrap)load();
  label.textContent=yaw===0&&tilt===.116?normal:'Reset view';
  const angle=((yaw*180/Math.PI)%360+360)%360;
  canvas.parentElement.setAttribute('aria-label',box.dataset.title+' can, '+(Math.abs(tilt)>1.05?(tilt>0?'lid':'base'):angle<45||angle>315?'front':angle>135&&angle<225?'back':'side')+' view. Select to turn.');
  schedule()
 }
 listen(box,'pointerenter',load);
 listen(box,'focus',load);
 listen(box,'pointerdown',e=>{
  if(active||e.button!==0)return;
  box.setPointerCapture(e.pointerId);
  active={x:e.clientX,y:e.clientY,angle:yaw,pitch:tilt,id:e.pointerId};
  moved=false;box.classList.add('held');load()
 });
 listen(box,'pointermove',e=>{
  if(active?.id!==e.pointerId)return;
  const dx=e.clientX-active.x,dy=e.clientY-active.y;
  if(!moved&&Math.hypot(dx,dy)<4)return;
  moved=true;
  turn(active.angle+dx*3.8/box.clientWidth,active.pitch+dy*3.6/box.clientHeight)
 });
 function end(e){
  if(active?.id!==e.pointerId)return;
  active=null;box.classList.remove('held');schedule()
 }
 for(let name of ['pointercancel','lostpointercapture','pointerup'])listen(box,name,end);
 listen(box,'click',e=>{
  if(e.detail&&moved){moved=false;return}
  turn(yaw+Math.PI/2,.116)
 });
 listen(box,'keydown',e=>{
  const steps={ArrowRight:[.32,0],ArrowLeft:[-.32,0],ArrowUp:[0,.2],ArrowDown:[0,-.2],Home:[]};
  if(!Object.hasOwn(steps,e.key))return;
  e.preventDefault();
  const [a,b]=steps[e.key];if(e.key==='Home')turn(0,.116);else turn(yaw+a,tilt+b)
 });
 listen(reset,'click',()=>{
  if(yaw===0&&tilt===.116)turn(Math.PI,.116);else turn(0,.116)
 });
 listen(window,'resize',schedule);
 const timer=setTimeout(()=>{if(!navigator.connection?.saveData&&!reduce.matches)load()},1350);
 signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);clearTimeout(timer)},{once:true});
}
