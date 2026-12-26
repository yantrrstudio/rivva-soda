import {products,flavors,inventory,amount,key,summary,validated,readStore,saveStore,sku,remaining,defaultMix,mixDescription} from './data.mjs';
import {mountCase,updateCase} from './case.mjs';
import {home,slide,shop,product,story,info,cards,purchase,quantity,packPicture} from './views.mjs';
import {mountViewer} from './viewer.mjs';
const $=s=>document.querySelector(s),main=$('#main'),bag=$('#bag'),menu=$('#menu'),live=$('#live');
let cart=validated(readStore('bag')),receipt=readStore('last'),flavor=0,filter='All',current=null,size=6,qty=1,address=0,service='ground',route='',lifetime,atReview='';
let saved=true,mixConfig=defaultMix.slice();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const addresses=['Alex Sample · 8 Orchard Lane, Sun Bay','Sam Sample · 12 Cherry Street, Bayview'];
// Only indices for the two example addresses and the two shipping rates can be restored.
const deliveryKey='rivva-v1-delivery';
try{
 const draft=JSON.parse(sessionStorage.getItem(deliveryKey));
 if(draft?.address===1)address=1;
 if(draft?.service==='express')service='express';
}catch{}
function resetDelivery(){
 address=0;service='ground';atReview='';
 try{sessionStorage.removeItem(deliveryKey)}catch{}
}
const serviceName=s=>s==='express'?'Express':'Standard';
function persist(){saved=saveStore('bag',cart);badge()}
function badge(){$('#badge').textContent=summary(cart).count}
function announce(text){live.textContent=text}
function modalClose(){bag.close();menu.close();syncCycle()}
function showBag(focus){
 const {items,count,sum}=summary(cart);
 const title=`<div class="dialog-head"><h2 id="bag-heading">Your bag (${count})</h2><button class="close icon-btn" aria-label="Close bag" data-dismiss autofocus></button></div>`;
 if(!count){
  bag.innerHTML=title+`<div class="empty"><img width="162" src="img/wheel.webp" alt=""><h3>Your bag is empty</h3><p>Three sodas to try, and a mixed case if you can’t choose.</p><a href="#/shop" class="cta">Shop all</a></div>`;
 }else{
 const scroll=bag.querySelector('.bag-list')?.scrollTop||0;
 bag.innerHTML=title+`<div aria-live="polite" class="progress">${sum>=4200?'Standard delivery is free.':'Add '+amount(4200-sum)+' for free standard delivery.'}<progress max="4200" value="${Math.min(4200,sum)}" aria-label="Progress to free standard delivery"></progress></div>
 <div class="bag-list">${items.map(({p,id,qty,stock,subtotal,size,config})=>`<div class="line">
 <a class="thumb ${p.id}" href="#/drink/${p.slug}" aria-label="View ${p.name}">${packPicture(p,false,config)}</a>
 <div class="line-body"><strong>${p.name}</strong><small>${size}-pack · 330 ml</small>${config?`<small class="mix-config">${mixDescription(config,size)}</small>`:''}${quantity(qty,stock,id,p.name+' '+size+'-pack')}</div>
 <div class="line-right"><strong>${amount(subtotal)}</strong><button class="lined" data-remove="${id}" aria-label="Remove ${p.name} ${size}-pack">Remove</button></div>
 </div>`).join('')}</div>
 <div class="bag-total"><div class="total"><strong>Subtotal</strong><strong>${amount(sum)}</strong></div><p class="micro">Sample order · No payment required${saved?'':' · Bag saved in this tab only'}</p>
 <a class="cta" href="#/checkout">Checkout</a><button class="lined" data-dismiss>Continue shopping</button></div>`;
 bag.querySelector('.bag-list').scrollTop=scroll
 }
 if(!bag.open)bag.showModal();syncCycle();
 const next=focus&&bag.querySelector(focus);
 if(focus)(next&&!next.disabled?next:next?.closest('.qty')?.querySelector('button:enabled')||bag.querySelector('[data-dismiss]')).focus({preventScroll:true})
}
function details(data){
 return `<aside class="summary"><h2>Order summary</h2>${data.items.map(({p,qty,subtotal,size,config})=>`<div class="sum-line"><div class="thumb ${p.id}">${packPicture(p,false,config)}</div><div><strong>${p.name}</strong><small>${qty} × ${size}-pack</small>${config?`<small class="mix-config">${mixDescription(config,size)}</small>`:''}</div><b>${amount(subtotal)}</b></div>`).join('')}
 <div class="total"><span>Subtotal</span><span>${amount(data.sum)}</span></div>
 <div class="total"><span>Delivery</span><span>${data.shipping?amount(data.shipping):'Free'}</span></div>
 <div class="total final"><strong>Total · USD</strong><strong>${amount(data.total)}</strong></div></aside>`
}
function emptyPage(title,detail){return `<section class="page pad prose"><h1>${title}</h1><p>${detail}</p><a class="cta" href="#/shop">Shop all</a></section>`}
function checkout(review=false){
 const data=summary(cart,service);
 if(!data.count)return emptyPage('Your bag is empty','Choose a pack to start a sample order.');
 const delivery=`<form id="delivery">
 <fieldset><legend>Sample address</legend>${addresses.map((s,i)=>`<label class="choice"><input type="radio" name="address" value="${i}" ${address===i?'checked':''}><span>${s}</span></label>`).join('')}</fieldset>
 <fieldset><legend>Delivery method</legend>${['ground','express'].map((s,i)=>`<label class="choice"><input type="radio" name="service" value="${s}" ${service===s?'checked':''}><span>${serviceName(s)} · ${i?'1–2':'3–5'} days</span><b>${summary(cart,s).shipping?amount(summary(cart,s).shipping):'Free'}</b></label>`).join('')}</fieldset>
 <button class="cta" type="submit">Review order</button><button data-bag type="button" class="lined">Edit bag</button></form>`;
 const confirm=`<div class="confirm"><h3>Deliver to</h3><p>${addresses[address]}</p><h3>Delivery</h3><p>${serviceName(service)}</p><h3>Payment</h3><p>Demo only · No charge</p><button class="cta" data-place>Place sample order</button><a class="lined" href="#/checkout">Edit delivery</a></div>`;
 if(review)atReview=JSON.stringify(cart);
 return `<section class="pad page checkout"><div><div class="label">Sample checkout · ${review?'2':'1'} of 2</div><h1>${review?'Review order':'Delivery'}</h1>
 <p>This is a fictional order. Nothing will be charged or shipped.</p>
 ${review?confirm:delivery}</div>${details(data)}</section>`
}
function received(){
 const checked=validated(receipt?.items);
 if(!receipt||!Object.keys(checked).length||!/^RV-[A-Z0-9]{6}$/.test(receipt.id)||![0,1].includes(receipt.address))return emptyPage('No receipt yet','Your latest sample order will appear here.');
 return `<section class="pad page checkout"><div class="confirm"><div class="label">Sample receipt · ${receipt.id}</div><h1>Order complete</h1><p>This was a simulation. No payment, confirmation email or shipment was created.</p><h3>Sample delivery</h3><p>${addresses[receipt.address]} · ${serviceName(receipt.service)}</p><a class="cta" href="#/shop">Back to the shop</a></div>${details(summary(checked,receipt.service))}</section>`
}
function updateBuy(focus){
 if(!current||!$('#purchase'))return;
 const v=sku(key(current,size,mixConfig));
 qty=Math.min(qty,Math.max(1,remaining(cart,v.id)));
 const wasOpen=$('#purchase .mix-accessible')?.open;
 $('#purchase').innerHTML=purchase(current,size,qty,cart,mixConfig);
 if(wasOpen&&$('#purchase .mix-accessible'))$('#purchase .mix-accessible').open=true;
 if(current.id==='mix')updateCase($('.case-viewport'),mixConfig,size);
 if(focus){
  const next=$('#purchase').querySelector(focus);
  (next&&!next.disabled?next:next?.closest('.qty')?.querySelector('button:enabled')||$('#purchase').querySelector('[aria-pressed=true]')).focus({preventScroll:true})
 }
}
function placeMix(id,i){if(current?.id!=='mix'||!flavors.some(f=>f.id===id)||!Number.isInteger(i)||i<0||i>2)return;mixConfig[i]=id;qty=1;updateBuy();announce(mixDescription(mixConfig,size))}
function swapMix(from,to){if(current?.id!=='mix'||![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<3)||from===to)return;[mixConfig[from],mixConfig[to]]=[mixConfig[to],mixConfig[from]];qty=1;updateBuy();announce(mixDescription(mixConfig,size))}
function createViewer(){
 lifetime?.abort();lifetime=new AbortController();
 mountViewer($('[data-viewer]'),lifetime.signal);mountCase($('.case-viewport'),lifetime.signal,placeMix,swapMix)
}
function showPage(move=true){
 modalClose();
 const [path,slug]=location.hash.slice(2).split('/');
 if(route!=='drink'||path!=='drink')size=6;
 route=path||'home';current=null;qty=1;mixConfig=defaultMix.slice();
 document.body.dataset.route=route;
 let title='',html;
 if(route==='home'){html=home(flavors[flavor]);title='Botanical Soda'}
 else if(route==='shop'){filter='All';html=shop(filter);title='Shop all'}
 else if(route==='drink'&&(current=products.find(x=>x.slug===slug))){
  title=current.name;html=product(current,size,qty,cart,mixConfig)
 }else if(route==='story'){html=story();title='Our story'}
 else if(route==='checkout'||route==='review'){html=checkout(route==='review');title='Sample checkout'}
 else if(route==='receipt'){html=received();title='Sample receipt'}
 else{html=info(route);title=({faq:'FAQ',contact:'Contact',privacy:'Privacy'})[route]||'Page not found'}
 main.innerHTML=html;
 document.title='Rivva — '+title;
 document.querySelectorAll('header nav a').forEach(a=>{
  if(a.hash===location.hash||(current&&a.hash==='#/shop'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 });
 updateBuy();createViewer();badge();color();
 if(move){window.scrollTo(0,0);main.focus({preventScroll:true})}
 onScroll();observePage()
}
function color(){
 const scope=$('.hero')||$('.product')||document.body;
 $('meta[name=theme-color]').content=getComputedStyle(scope).getPropertyValue('--paper').trim();
}
function showFlavor(n,btn){
 n=Number(n);if(!Number.isInteger(n)||!flavors[n]||n===flavor){syncCycle();return}
 flavor=n;const p=flavors[flavor],hero=$('.hero');if(!hero)return;
 hero.className='hero changed '+p.id;
 hero.innerHTML=slide(p);
 if(btn){const next=btn.classList.contains('flavor')?$('.flavor[aria-pressed=true]'):$(btn.classList.contains('prev')?'.prev':'.next');next?.focus({preventScroll:true});announce(p.name+'. '+p.intro)}
 createViewer();color();syncCycle()
}
let cycleTimer=0,cycleVisible=true,cycleDragging=false,cyclePaused=false,cycleObserver=null,revealObserver=null;
function cycleAllowed(){
 const hero=$('.hero'),focus=document.activeElement;
 const keyboard=hero?.contains(focus)&&focus?.matches?.(':focus-visible');
 return route==='home'&&hero&&cycleVisible&&!cyclePaused&&!cycleDragging&&!document.hidden&&!reduced.matches&&!keyboard&&!bag.open&&!menu.open;
}
function syncCycle(){
 clearTimeout(cycleTimer);cycleTimer=0;
 const btn=$('[data-cycle]'),progress=$('.cycle-progress');
 if(!btn)return;
 const paused=cyclePaused||reduced.matches;
 btn.dataset.paused=String(paused);btn.setAttribute('aria-pressed',String(paused));btn.setAttribute('aria-label',reduced.matches?'Automatic flavor rotation disabled for reduced motion':paused?'Play flavor rotation':'Pause flavor rotation');
 btn.disabled=reduced.matches;btn.querySelector('.pause-icon').textContent=paused?'▶':'Ⅱ';btn.lastElementChild.textContent=paused?'Play':'Pause';
 progress?.classList.remove('running');
 if(!cycleAllowed())return;
 if(progress){progress.offsetWidth;progress.classList.add('running')}
 cycleTimer=setTimeout(()=>{if(cycleAllowed())showFlavor((flavor+1)%flavors.length,null);else syncCycle()},8000);
}
function observePage(){
 cycleObserver?.disconnect();revealObserver?.disconnect();
 cycleVisible=true;cycleDragging=false;
 const hero=$('.hero');
 if(hero&&'IntersectionObserver'in window){cycleObserver=new IntersectionObserver(entries=>{cycleVisible=entries[0]?.intersectionRatio>=.25;syncCycle()},{threshold:[0,.25]});cycleObserver.observe(hero)}
 if(!reduced.matches&&'IntersectionObserver'in window){
  revealObserver=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');revealObserver.unobserve(e.target)}}),{threshold:.08});
  main.querySelectorAll('.serve-copy,.serve-shot,.collection .hgroup,.collection .product-card,.mix-call>div,.questions>div,.story-intro,.story-images,.story-chapter,.product-copy').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight*.8){el.classList.add('scroll-reveal');revealObserver.observe(el)}})
 }
 syncCycle();
}
for(const ev of ['focusin','focusout'])document.addEventListener(ev,()=>queueMicrotask(syncCycle));
document.addEventListener('pointerdown',e=>{if(e.target.closest('.hero .model')){cycleDragging=true;syncCycle()}},{capture:true});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,()=>{if(cycleDragging){cycleDragging=false;syncCycle()}},{capture:true});
document.addEventListener('visibilitychange',syncCycle);
reduced.addEventListener('change',()=>{main.querySelectorAll('.scroll-reveal').forEach(el=>el.classList.add('revealed'));syncCycle()});
function bagUpdate(selector){
 persist();
 if(['checkout','review'].includes(route))main.innerHTML=checkout(route==='review');
 updateBuy();
 showBag(selector)
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]');
 if(link){
  if(link.classList.contains('skip')){e.preventDefault();main.focus();return}
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
   modalClose();
   if(link.hash===location.hash||(!location.hash&&link.hash==='#/')){
    e.preventDefault();window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});main.focus({preventScroll:true})
   }
  }
  return
 }
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('dismiss'in d)modalClose();
 if('menu'in d)menu.showModal();
 if('bag'in d)showBag();
 if('top'in d){window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});$('header a').focus({preventScroll:true})}
 if('flavor'in d)showFlavor(d.flavor,b);
 if('cycle'in d){cyclePaused=!cyclePaused;syncCycle();announce(cyclePaused?'Flavor rotation paused.':'Automatic flavor rotation resumed.');}
 if('filter'in d){
  filter=d.filter;
  const filtered=products.filter(p=>filter==='All'||filter===p.family);
  document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  $('.filters [role=status]').textContent=filtered.length+(filtered.length>1?' drinks':' drink');
  $('.grid.all').innerHTML=cards(filtered)
 }
 if('size'in d){
  size=Number(d.size);qty=1;updateBuy('[data-size="'+size+'"]');
  announce(size+'-pack selected. '+amount(current.prices[size===6?0:1]))
 }
 if('add'in d){
  const v=sku(d.add);
  if(!v)return;
  const exists=cart[v.id]||0,available=remaining(cart,v.id);
  if(available)cart[v.id]=exists+Math.min(available,Math.max(1,Number(d.qty||1)));
  if(!available&&!exists){announce('All sample cases of this size are already in your bag.');return}
  qty=1;
  if(current&&d.qty)updateBuy('[data-add]');
  const returnTo=document.activeElement;
  persist();showBag();
  bag.addEventListener('close',()=>{
   if(current&&d.qty&&returnTo.isConnected)updateBuy('[data-add]')
  },{once:true});
  if(!available&&bag.querySelector('.progress'))bag.querySelector('.progress').textContent='All sample packs of this size are in your bag.'
 }
 if('delta'in d){
  const id=d.line;
  if(id){
   cart[id]+=Number(d.delta);cart=validated(cart);
   bagUpdate('[data-line="'+id+'"][data-delta="'+d.delta+'"]')
  }else{
   qty=Math.max(1,qty+Number(d.delta));updateBuy('[data-delta="'+d.delta+'"]');
   announce(qty+' packs. '+amount(qty*current.prices[size===6?0:1]))
  }
 }
 if(d.remove){delete cart[d.remove];bagUpdate('[data-remove]')}
 if('place'in d&&route==='review'){
  if(!Object.keys(cart).length||atReview!==JSON.stringify(cart)){location.hash='/checkout';return}
  b.disabled=true;
  receipt={items:cart,id:'RV-'+Date.now().toString(36).slice(-6).toUpperCase(),address,service};
  saveStore('last',receipt);cart={};persist();resetDelivery();size=6;location.replace('#/receipt')
 }
 if('clear'in d){
  cart={};persist();resetDelivery();receipt=null;saveStore('last',null);$('#cleared').textContent='Your bag and sample receipt have been cleared.'
 }
});
for(const dlg of [bag,menu])dlg.addEventListener('close',syncCycle);
for(const dlg of [bag,menu])dlg.addEventListener('click',e=>{
 const r=dlg.getBoundingClientRect();
 if(e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close()
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.matches('[data-mix-slot]')&&current?.id==='mix'){const i=Number(el.dataset.mixSlot);if(flavors.some(f=>f.id===el.value)&&i>=0&&i<3){mixConfig[i]=el.value;qty=1;updateBuy('#mix-slot-'+i);announce(mixDescription(mixConfig,size));}return}
 if(el.name==='address')address=Number(el.value);
 if(el.name==='service'){
  service=el.value;$('.summary').outerHTML=details(summary(cart,service));announce('Total '+amount(summary(cart,service).total))
 }
 if(el.name==='address'||el.name==='service'){
  try{sessionStorage.setItem(deliveryKey,JSON.stringify({address,service}))}catch{}
 }
 if(el.name==='topic'){$('#address').textContent=el.value+'@rivva.example';$('.draft').hidden=true}
});
document.addEventListener('input',e=>{if(e.target.name==='message'){$('.draft').hidden=true;e.target.setCustomValidity('')}});
document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='delivery'){location.hash='/review';return}
 const field=e.target.elements.message;
 if(!field.value.trim()){field.setCustomValidity('Enter a message first.');field.reportValidity();return}
 $('.draft p').textContent=$('#address').textContent+'\n\n'+field.value.trim();$('.draft').hidden=false;$('.draft').focus()
});
document.addEventListener('reset',()=>{if($('.draft')){$('.draft').hidden=true;$('.draft p').textContent='';$('#address').textContent='hello@rivva.example';$('textarea').focus()}});
let pending=0,lastTurn=-1,lastScroll=-1;
function onScroll(){
 pending=0;
 if(route!=='home')return;
 const rect=$('.serve').getBoundingClientRect();
 const progress=reduced.matches?0:Math.max(0,Math.min(1,(window.innerHeight-rect.top)/(window.innerHeight+rect.height)));
 const fade=reduced.matches?0:Math.max(0,Math.min(1,scrollY/innerHeight));
 if(progress!==lastTurn){main.style.setProperty('--turn',progress);lastTurn=progress}
 if(lastScroll!==fade){main.style.setProperty('--scroll',fade);lastScroll=fade}
}
window.addEventListener('scroll',()=>{if(!pending&&route==='home')pending=requestAnimationFrame(onScroll)},{passive:true});
window.addEventListener('resize',onScroll);
reduced.addEventListener('change',onScroll);
window.addEventListener('hashchange',()=>showPage());
window.addEventListener('storage',e=>{
 if(e.key==='rivva-v1-bag'){cart=validated(readStore('bag'));badge();updateBuy();if(bag.open)showBag();
 if(route==='review')location.replace('#/checkout');
 if(route==='checkout')main.innerHTML=checkout()}
 if(e.key==='rivva-v1-last')receipt=readStore('last')
});
if('scrollRestoration'in history)history.scrollRestoration='manual';
showPage(false)
