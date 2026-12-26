// One canonical record per product. Prices are USD cents and quantities count packs.
export const products=[
 {id:'orange',slug:'blood-orange',name:'Blood Orange',art:['wheel','wedge'],family:'Citrus',color:'orange',note:'Bright & bittersweet',
  intro:'Juicy blood orange, a curl of bitter peel and a pinch of sea salt.',detail:'Ripe citrus comes first. The peel leaves a little bitterness on the tongue, then sea salt brings the sweetness back.',
  ingredients:'Sparkling water, blood orange juice, lemon juice, orange peel, sea salt, cane sugar.',
  serve:'Pour over a generous block of ice. Twist a strip of orange peel over the glass, then drop it in.',pair:'Olives and warm focaccia',prices:[2400,4200]},
 {id:'lime',slug:'yuzu-lime',name:'Yuzu Lime',art:['lime-half','yuzu'],family:'Citrus',color:'lime',note:'Sharp & herbal',
  intro:'Tart lime, fragrant yuzu zest and a cool finish of fresh basil.',detail:'A snap of lime gives way to the floral side of yuzu. Basil keeps the last sip fresh and savory.',
  ingredients:'Sparkling water, lime juice, yuzu juice, basil, yuzu zest, cane sugar.',
  serve:'Pat two basil leaves between your palms and tuck them into a tall glass of cracked ice. Pour slowly.',pair:'Crispy rice and chili oil',prices:[2400,4200]},
 {id:'cherry',slug:'wild-cherry',name:'Wild Cherry',art:['cherries','cherry-half'],family:'Stone fruit',color:'cherry',note:'Tart & mellow',
  intro:'Tart wild cherry, a squeeze of lemon and a sprig of garden thyme.',detail:'Dark, juicy cherry lands first. A flash of lemon and a soft note of thyme give the fruit a dry finish.',
  ingredients:'Sparkling water, wild cherry juice, lemon juice, thyme, cane sugar.',
  serve:'Chill a short glass, fill it with ice and add a spoonful of halved cherries. Finish with a small sprig of thyme.',pair:'Dark chocolate with sea salt',prices:[2400,4200]},
 {id:'mix',slug:'mixed-case',name:'Mixed Case',family:'Mixed',color:'mix',note:'All three flavors',
  intro:'Pick three flavor slots and we’ll compose a case just for you.',detail:'Choose Blood Orange, Yuzu Lime or Wild Cherry for each of three slots. Each slot contributes two cans to a six-pack or four to a twelve-pack.',
  serve:'Line up three small glasses of ice. Start with Yuzu Lime, follow with Blood Orange and finish with Wild Cherry.',pair:'A little of everything',prices:[2600,4600]}
];
export const flavors=products.slice(0,3);
export const sizes=[6,12];
export const amount=cents=>'$'+(cents/100).toFixed(cents%100?2:0);
export const defaultMix=['orange','lime','cherry'];
export function validMix(config){
 return Array.isArray(config)&&config.length===3&&config.every(x=>flavors.some(p=>p.id===x))?config.slice():defaultMix.slice();
}
export const key=(p,size,config=defaultMix)=>p.id==='mix'?'mix-'+size+'-'+validMix(config).join('-'):p.id+'-'+size;
export const inventory=products.flatMap(p=>sizes.map((size,i)=>({p,size,id:p.id+'-'+size,price:p.prices[i],stock:i===0?12:8})));
export function sku(id){
 if(typeof id!=='string')return null;
 const ordinary=inventory.find(v=>v.id===id&&v.p.id!=='mix');
 if(ordinary)return ordinary;
 const m=id.match(/^mix-(6|12)(?:-(orange|lime|cherry)-(orange|lime|cherry)-(orange|lime|cherry))?$/);
 if(!m)return null;
 const config=m[2]?m.slice(2):defaultMix.slice(),size=Number(m[1]),base=inventory.find(v=>v.p.id==='mix'&&v.size===size);
 return {...base,id:key(base.p,size,config),config};
}
export function remaining(cart,id){
 const v=sku(id);
 if(!v)return 0;
 const used=Object.entries(cart||{}).reduce((sum,[k,n])=>{
  const item=sku(k);return sum+(item&&item.p===v.p&&item.size===v.size?Math.max(0,n||0):0)
 },0);
 return Math.max(0,v.stock-used);
}
export function validated(obj){
 const cart={};
 if(!obj||typeof obj!=='object'||Array.isArray(obj))return cart;
 for(const [id,n] of Object.entries(obj)){
  const v=sku(id);
  if(!v||!Number.isInteger(n)||n<=0)continue;
  const accepted=Math.min(n,remaining(cart,v.id));
  if(accepted>0)cart[v.id]=(cart[v.id]||0)+accepted;
 }
 return cart;
}
export function lines(cart){
 return Object.entries(validated(cart)).map(([id,qty])=>{const v=sku(id);return {...v,stock:qty+remaining(cart,id),qty,subtotal:v.price*qty}})
}
export const mixDescription=(config,size)=>validMix(config).map(id=>flavors.find(p=>p.id===id)).reduce((acc,p)=>{const x=acc.find(v=>v.id===p.id);if(x)x.count+=size/3;else acc.push({id:p.id,name:p.name,count:size/3});return acc},[]).map(x=>x.count+' × '+x.name).join(' · ');
export function summary(cart,service='ground'){
 const items=lines(cart),sum=items.reduce((s,x)=>s+x.subtotal,0),count=items.reduce((s,x)=>s+x.qty,0);
 const shipping=!count?0:service==='express'?1200:sum>=4200?0:500;
 return {items,count,sum,shipping,total:sum+shipping}
}
export function readStore(k){
 try{return JSON.parse(localStorage.getItem('rivva-v1-'+k))}catch{return null}
}
export function saveStore(k,value){
 try{localStorage.setItem('rivva-v1-'+k,JSON.stringify(value));return true}catch{return false}
}
