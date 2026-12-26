import {flavors,validMix,mixDescription} from './data.mjs';
const label=Object.fromEntries(flavors.map(p=>[p.id,p.name]));
const tone={orange:'#c83211',lime:'#16512e',cherry:'#880a32'};
const valid=id=>Object.hasOwn(label,id);
export function caseMarkup(config,size){
 const mix=validMix(config),rows=size===6?2:4;
 const cans=Array.from({length:size},(_,i)=>{
  const id=mix[i%3],col=i%3,row=Math.floor(i/3);
  const segments=Array.from({length:12},(_,k)=>`<i class="can-segment" style="--angle:${k*30}deg;--texture:${(((k+6)%12)*100/11).toFixed(3)}%"></i>`).join('');
  return `<span class="case-can" style="--cx:${(col-1)*61}px;--cz:${(row-(rows-1)/2)*61}px;--flavor:${tone[id]};--wrap:url(img/${id}-wrap.webp)" data-can="${id}" data-lane="${col}" data-row="${row}">${segments}<i class="can-top"></i><i class="case-anchor" data-anchor="${col}" data-row="${row}"></i></span>`;
 }).join('');
 return `<span class="case-model" style="--depth:${rows*61+14}px" aria-hidden="true"><span class="case-floor"></span>${cans}<span class="case-wall front"><img src="img/rivva.svg" alt=""><span>BOTANICAL MIX · ${size} CANS</span><span class="case-stripes">${mix.map(id=>`<i style="background:${tone[id]}"></i>`).join('')}</span></span><span class="case-wall rear">RIVVA · 330 ML</span><span class="case-wall left">VARIETY CASE</span><span class="case-wall right">REAL FRUIT · FINE BUBBLES</span></span>`;
}
const targets=()=>[0,1,2].map(i=>`<button type="button" class="case-target" data-case-slot="${i}" aria-label="Slot ${i+1}"><span>${i+1}</span></button>`).join('');
const palette=()=>`<div class="case-palette" role="group" aria-label="Pick a flavor to place"><div class="palette-label"><span>THE FIZZ BAR</span><small>Drag a can or tap to pick</small></div><div class="palette-cans">${flavors.map(f=>`<button type="button" class="flavor-token ${f.id}" data-can-token="${f.id}" aria-label="Pick ${f.name}" aria-pressed="false"><img alt="" src="img/${f.id}-mini.webp" draggable="false"><span>${f.name}</span></button>`).join('')}</div></div>`;
export function caseViewer(config,size){
 return `<div class="case-stage"><div class="case-viewport" tabindex="0" role="group" data-size="${size}" data-mix="${validMix(config).join(',')}" aria-label="Rotate the ${size}-can custom case. ${mixDescription(config,size)}" aria-describedby="case-help">${caseMarkup(config,size)}${targets()}</div>${palette()}<div class="case-instructions"><button type="button" class="case-reset">Reset view</button><span id="case-help">Drag a flavor to a numbered slot, or choose it then tap a slot. Drag the box or use arrow keys to rotate.</span></div><p class="case-status sr" aria-live="polite"></p></div>`;
}
export function mountCase(root,signal,onPlace,onSwap){
 if(!root)return;
 const stage=root.closest('.case-stage'),slotButtons=[...root.querySelectorAll('[data-case-slot]')];
 let yaw=-24,pitch=-30,rotation=null,rotationMoved=false,drag=null,selected=null,ghost=null,suppressUntil=0,frame=0,over=null;
 const config=()=>validMix(root.dataset.mix?.split(','));
 const caseSize=()=>Number(root.dataset.size)||6;
 const speak=(text)=>{stage.querySelector('.case-status').textContent=text};
 const on=(el,type,fn,opts={})=>el?.addEventListener(type,fn,{...opts,signal});
 function position(){
  frame=0;if(signal.aborted||!root.isConnected)return;
  const outer=root.getBoundingClientRect(),rows=caseSize()/3;
  const front=Math.cos(yaw*Math.PI/180)>=0?rows-1:0;
  // Project the actual can tops; the visible front row changes as the box turns.
  const points=slotButtons.map((button,i)=>{
   const a=root.querySelector(`[data-anchor="${i}"][data-row="${front}"]`),r=a?.getBoundingClientRect();
   return {button,i,x:r?r.left+r.width/2-outer.left:outer.width*(.3+.2*i),y:r?r.top+r.height/2-outer.top:outer.height*.32};
  });
  const ordered=points.slice().sort((a,b)=>a.y-b.y);
  // Give overlapping projected circles distinct targets in near side-on views.
  for(let i=1;i<ordered.length;i++){const a=ordered[i-1],b=ordered[i];if(Math.hypot(a.x-b.x,a.y-b.y)<36)b.y=Math.max(b.y,a.y+36)}
  points.forEach(({button,i,x,y})=>{
   button.style.left=Math.max(21,Math.min(outer.width-21,x))+'px';
   button.style.top=Math.max(21,Math.min(outer.height-21,y))+'px';
   const id=config()[i];button.style.setProperty('--slot-tone',tone[id]);button.setAttribute('aria-label','Slot '+(i+1)+': '+label[id]+', '+caseSize()/3+' cans'+(selected?'. Place '+label[selected]:''));
   button.title=selected?'Place '+label[selected]+' here':'Slot '+(i+1)+' · '+label[id];
  });
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(position)}
 function paint(){root.style.setProperty('--yaw',yaw+'deg');root.style.setProperty('--pitch',pitch+'deg');schedule()}
 function markSelection(id){selected=valid(id)?id:null;stage.dataset.selected=selected||'';stage.querySelectorAll('[data-can-token]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.canToken===selected)));schedule()}
 function highlight(i){if(over===i)return;over=i;slotButtons.forEach(b=>b.classList.toggle('drop-over',Number(b.dataset.caseSlot)===i));}
 function closest(x,y){
  const r=root.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;
  let index=null,best=Infinity;
  slotButtons.forEach((b,i)=>{const q=b.getBoundingClientRect(),d=Math.hypot(x-q.left-q.width/2,y-q.top-q.height/2);if(d<=Math.max(35,q.width*.86)&&d<best){index=i;best=d}});
  return index;
 }
 function animate(i){root.querySelectorAll('[data-lane="'+i+'"]').forEach(el=>{el.classList.add('case-pop');setTimeout(()=>el.classList.remove('case-pop'),350)})}
 function place(id,i){
  if(!valid(id)||!Number.isInteger(i)||i<0||i>2)return;
  onPlace(id,i);markSelection(id);animate(i);speak(label[id]+' placed in slot '+(i+1)+'. '+caseSize()/3+' cans updated.');
 }
 function swap(from,to){if(from===to||!Number.isInteger(to)||to<0||to>2)return;onSwap(from,to);animate(from);animate(to);speak('Slots '+(from+1)+' and '+(to+1)+' swapped.')}
 function createGhost(id,x,y){ghost=document.createElement('div');ghost.className='case-drag-ghost';ghost.setAttribute('aria-hidden','true');const img=document.createElement('img');img.src='img/'+id+'-mini.webp';img.alt='';ghost.append(img);document.body.append(ghost);moveGhost(x,y);}
 function moveGhost(x,y){if(ghost){ghost.style.left=x+'px';ghost.style.top=y+'px'}}
 function clearDrag(){ghost?.remove();ghost=null;drag=null;highlight(null);stage.classList.remove('placing')}
 function begin(e,button){
  if(e.button!==0||drag)return;
  const token=button.dataset.canToken,slot=button.dataset.caseSlot;
  const id=valid(token)?token:config()[Number(slot)];if(!valid(id))return;
  e.stopPropagation();
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,flavor:id,from:token!==undefined?null:Number(slot),button,moved:false};
  try{button.setPointerCapture(e.pointerId)}catch{}
 }
 on(stage,'pointerdown',e=>{const b=e.target.closest('[data-can-token],[data-case-slot]');if(b)begin(e,b)},{capture:true});
 on(stage,'pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  if(!drag.moved){drag.moved=true;stage.classList.add('placing');createGhost(drag.flavor,e.clientX,e.clientY);if(drag.from===null)markSelection(drag.flavor)}
  e.preventDefault();e.stopPropagation();moveGhost(e.clientX,e.clientY);highlight(closest(e.clientX,e.clientY));
 },{capture:true});
 function finish(e,cancel=false){
  if(drag?.id!==e.pointerId)return;
  const d=drag,i=!cancel&&d.moved?closest(e.clientX,e.clientY):null;
  clearDrag();
  if(!d.moved)return;
  suppressUntil=performance.now()+450;e.preventDefault();e.stopPropagation();
  if(i===null){speak('Drop cancelled. Your case has not changed.');return}
  if(d.from===null)place(d.flavor,i);else swap(d.from,i);
 }
 on(stage,'pointerup',e=>finish(e),{capture:true});on(stage,'pointercancel',e=>finish(e,true),{capture:true});on(stage,'lostpointercapture',e=>finish(e,true),{capture:true});
 on(stage,'click',e=>{
  const b=e.target.closest('[data-can-token],[data-case-slot]');if(!b)return;
  e.stopPropagation();
  if(e.detail&&performance.now()<suppressUntil){e.preventDefault();return}
  const token=b.dataset.canToken,i=Number(b.dataset.caseSlot);
  if(valid(token)){markSelection(token);speak(label[selected]+' selected. Choose a numbered slot.');return}
  if(selected)place(selected,i);else{markSelection(config()[i]);speak(label[selected]+' selected from slot '+(i+1)+'. Choose a slot to replace.')}
 });
 on(root,'pointerdown',e=>{if(e.button!==0||rotation||e.target.closest('[data-case-slot]'))return;rotation={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId};rotationMoved=false;try{root.setPointerCapture(e.pointerId)}catch{}root.classList.add('held')});
 on(root,'pointermove',e=>{if(rotation?.id!==e.pointerId||drag)return;const dx=e.clientX-rotation.x,dy=e.clientY-rotation.y;if(Math.hypot(dx,dy)>5)rotationMoved=true;if(!rotationMoved)return;yaw=rotation.yaw+dx*.7;pitch=Math.min(10,Math.max(-65,rotation.pitch+dy*.55));paint()});
 const end=e=>{if(rotation?.id!==e.pointerId)return;rotation=null;root.classList.remove('held')};
 for(const name of ['pointerup','pointercancel','lostpointercapture'])on(root,name,end);
 on(root,'click',e=>{if(e.target.closest('[data-case-slot]')||drag)return;if(e.detail&&rotationMoved){rotationMoved=false;return}yaw+=30;paint()});
 on(root,'keydown',e=>{if(e.target!==root)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();yaw+=30;paint();return}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home'){yaw=-24;pitch=-30}else if(e.key==='ArrowLeft')yaw-=15;else if(e.key==='ArrowRight')yaw+=15;else pitch=Math.min(10,Math.max(-65,pitch+(e.key==='ArrowUp'?-10:10)));paint()});
 on(stage.querySelector('.case-reset'),'click',()=>{yaw=-24;pitch=-30;paint()});
 on(stage,'keydown',e=>{if(e.key==='Escape'&&!drag){markSelection(null);speak('Flavor selection cleared.')}});
 on(root,'rivva-caseupdate',schedule);on(window,'resize',schedule);
 let ro;if('ResizeObserver'in window){ro=new ResizeObserver(schedule);ro.observe(root)}
 signal.addEventListener('abort',()=>{clearDrag();cancelAnimationFrame(frame);ro?.disconnect()},{once:true});
 paint();
}
export function updateCase(root,config,size){
 if(!root)return;
 const model=root.querySelector('.case-model');model.outerHTML=caseMarkup(config,size);
 root.dataset.mix=validMix(config).join(',');root.dataset.size=String(size);
 root.setAttribute('aria-label','Rotate the '+size+'-can custom case. '+mixDescription(config,size));
 root.dispatchEvent(new CustomEvent('rivva-caseupdate'));
}
