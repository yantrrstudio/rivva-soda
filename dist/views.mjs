import {products,flavors,amount,sizes,inventory,key,sku,remaining,defaultMix,validMix,mixDescription} from './data.mjs';
import {caseViewer} from './case.mjs';

export const icon=(d,cls='')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const orbit=`<svg viewBox="0 0 34 21" aria-hidden="true"><path d="M11 5c-6 1-9 3-9 6s7 6 15 6 15-3 15-6c0-2-3-5-10-6m4-3-5 3 3 5"/><path d="M14 8V3h4v5"/></svg>`;
const burst=`<svg viewBox="0 0 40 40" class="burst" aria-hidden="true"><path d="M20 1Q23 18 39 20Q23 22 20 39Q17 22 1 20Q17 18 20 1"/></svg>`;
const seal=`<svg class="seal" viewBox="-68 -68 136 136" aria-label="Made with real fruit. Zero alcohol." role="img">
 <defs><path id="sealpath" d="M0 -44a44 44 0 1 1 -0.1 0"/><path id="sealpath2" d="M-52 0a52 52 0 0 0 104 0"/></defs>
 <circle cx="0" cy="0" r="65" stroke="currentColor" stroke-width="1.6" fill="none"/>
 <text><textPath href="#sealpath" startOffset="0">MADE WITH REAL FRUIT</textPath></text>
 <text><textPath text-anchor="middle" href="#sealpath2" startOffset="50%">ZERO ALCOHOL</textPath></text>
 <circle cx="-48" cy="8" r="2.6"/><circle cx="48" cy="8" r="2.6"/>
 <g stroke="currentColor" stroke-width="2.3" stroke-linecap="round" fill="none">
 ${Array.from({length:18},(_,i)=>`<path transform="rotate(${i*20})" d="M0 -27l0 ${i%2?-6:-10}"/>`).join('')}
 <circle r="22"/><path d="M-13 3q14 23 26 0M-15 4l4 -3m22 0 4 3"/>
 </g>
 <ellipse cx="-7" cy="-6" rx="2.2" ry="5.2"/><ellipse cx="7" cy="-6" rx="2.2" ry="5.2"/>
</svg>`;
// The top half of the path spans the first 50 percent starting on the left.
function stamp(){
 return seal.replace("M0 -44a44 44 0 1 1 -0.1 0","M-44 0a44 44 0 0 1 88 0").replace('href="#sealpath" startOffset="0"','text-anchor="middle" href="#sealpath" startOffset="50%"')
}
const link=p=>'#/drink/'+p.slug;
export const mini=(p,full=false)=>`<img src="img/${p.id}${full?'':'-mini'}.webp" width="600" height="1500" alt="" draggable="false" ${full?'':'loading="lazy"'}>`;
export function packPicture(p,full=false,config=defaultMix){
 return p.id==='mix'?`<div class="trio">${validMix(config).map(id=>mini(flavors.find(x=>x.id===id),full)).join('')}</div>`:mini(p,full);
}
function viewer(p){
 return `<div class="inspect">
 <button class="model" data-viewer="${p.id}" data-title="${p.name}" aria-label="Turn the ${p.name} can" aria-describedby="spin-help">
 <img src="img/${p.id}.webp" width="600" height="1500" alt="" draggable="false" fetchpriority="high">
 <canvas hidden aria-hidden="true"></canvas></button>
 <button data-reset class="turn">${orbit}<span data-viewlabel>Drag to spin</span></button>
 <span id="spin-help" class="sr">Drag in any direction. Arrow keys turn and tilt. Press Enter to turn a quarter, or Home to reset.</span>
 </div>`
}
const fruit=(p,i,cls)=>`<img src="img/${p.art[i]}.webp" class="fruit ${cls}" alt="" draggable="false">`;
function choose(p){
 return `<div class="picker" role="group" aria-label="Choose flavor">
 <button class="icon-btn prev" data-flavor="${(products.indexOf(p)+2)%3}" aria-label="Previous flavor">${icon('m15 5-7 7 7 7')}</button>
 ${flavors.map((x,i)=>`<button class="flavor ${x.id}" data-flavor="${i}" aria-label="${x.name}" aria-pressed="${x===p}"><img src="img/${x.art[0]}.webp" alt=""></button>`).join('')}
 <button class="icon-btn next" data-flavor="${(products.indexOf(p)+1)%3}" aria-label="Next flavor">${icon('m9 5 7 7-7 7')}</button><button class="cycle" type="button" data-cycle aria-pressed="false" aria-label="Pause flavor rotation"><span class="pause-icon" aria-hidden="true">Ⅱ</span><span>Pause</span></button>
 </div>`
}
const word=(v)=>`<svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 240 90"><text x="0" y="87" textLength="240" lengthAdjust="spacingAndGlyphs">${v.toUpperCase()}</text></svg>`;
export function slide(p){
 return `<h1><span class="sr">Rivva ${p.name} botanical soda</span>${p.name.split(' ').map(word).join('')}</h1>
 <div class="scenery" aria-hidden="true">${fruit(p,0,'slice')}${fruit(p,1,'segment')}<img class="fruit sprig" src="img/leaves.webp" alt="">${burst}${burst}</div>
 ${stamp()}${viewer(p)}
 <div class="flavorbar"><div class="tasting"><div class="label">Botanical soda<span></span>0.0% ABV</div><p>${p.intro}</p></div>
 ${choose(p)}<a class="cta hero-buy" href="${link(p)}">Shop ${p.name} <span class="price">${amount(p.prices[0])}</span></a></div><div class="cycle-progress" aria-hidden="true"><i></i></div>`
}
export const faq=[
 ['What’s in a Rivva?','Sparkling water, real juice, herbs or citrus peel and a little cane sugar. Each flavor has its own ingredient list on the product page. These recipes are illustrative.'],
 ['Is it alcohol free?','Yes. All three Rivva recipes are imagined as 0.0% ABV sodas. Serve straight from the fridge or over ice.'],
 ['Can I try all three flavors?','Yes. Customize three flavor slots in the <a href="#/drink/mixed-case">Mixed Case</a>. Each slot contributes two cans in a six-pack or four in a twelve-pack; repeat a favorite or try all three.'],
 ['How big are the cans?','Each can holds 330 ml. A six-pack holds 1.98 liters, and a twelve-pack holds 3.96 liters.'],
 ['How do I store the drinks?','Keep unopened cans in a cool, shaded spot and chill them before serving. For the most fizz, open a can just before pouring.'],
 ['How much is delivery?','The demo applies $5 standard delivery below $42 and free standard delivery from $42. Express delivery is $12 at any order value. All prices are examples in US dollars.'],
 ['Will I be charged?','No. This is a fictional storefront for a Yantrr Studio design study. You can review a sample order using a fictional address. Nothing ships, and no payment or personal details are collected.'],
 ['Can I cancel a sample order?','There’s nothing to cancel. A sample order only creates a receipt in this browser. You can clear it from the <a href="#/privacy">privacy page</a>.'],
 ['How can I get in touch?','See <a href="#/contact">Contact</a> for the sample inboxes and local message preview. This concept doesn’t send messages.']
];
export const accordion=entries=>entries.map(([question,answer])=>`<details><summary>${question}<span></span></summary><p>${answer}</p></details>`).join('');
export function cards(list){
 return list.map(p=>`<article class="product-card ${p.color}">
 <a href="${link(p)}"><div class="picture">${p.id==='mix'?'':fruit(p,0,'small-fruit')}${packPicture(p,true)}</div>
 <div class="card-caption"><h3>${p.name}</h3><span>From ${amount(p.prices[0])}</span></div>
 <p>${p.note}</p></a><button class="quick" data-add="${key(p,6)}" aria-label="Add a 6-pack of ${p.name} to bag">Add 6-pack ${icon('M4 12h16M12 4v16')}</button></article>`).join('')
}
export const more=(p)=>`<section class="pad collection"><div class="hgroup"><h2>${p?'More to try':'Meet the range'}</h2><a class="lined" href="#/shop">Shop all</a></div>
<div class="grid">${cards(products.filter(x=>x!==p).slice(0,3))}</div></section>`;
export function home(p){
 return `<section class="hero ${p.id}" aria-label="Featured flavors">${slide(p)}</section>
 <div class="campaign-band" aria-label="Rivva promise"><span>330 ml / Real fruit</span><b>Bright by nature. Dry by finish.</b><span>Fine bubbles / 0.0% ABV</span></div><section class="serve pad"><div class="serve-shot"><img width="1000" height="1500" src="img/pour.webp" alt="An orange spritz with a dark citrus slice in afternoon sunlight" loading="lazy"></div>
 <div class="serve-copy"><div class="rivva-edition">THE RIVVA POUR <span>01 / ICE COLD</span></div><h2>Ice first. <br>Then the <br><em>fizz.</em></h2><p>Fill a short glass with ice. Pour slowly down the side, then squeeze a twist of peel over the bubbles.</p>
 <a class="lined" href="#/story">Our story</a></div>
 <img class="story-wheel" loading="lazy" alt="" src="img/wheel.webp"></section>
 ${more()}
 <section class="mix-call pad mix"><div><div class="label">The mixed case</div><h2>Your taste.<br>Your case.</h2><p>Choose three slots and make a six- or twelve-can case. Repeat a favorite or try a little of everything.</p><a class="cta" href="#/drink/mixed-case">Build your case <span class="price">From $26</span></a></div><div class="case-promo">${packPicture(products[3],true)}</div></section>
 <section class="pad questions"><h2>Curious?</h2><div>${accordion([faq[0],faq[2],faq[6]])}<a href="#/faq" class="lined">All questions</a></div></section>`
}
export function shop(filter){
 const filters=['All','Citrus','Stone fruit','Mixed'];
 const list=products.filter(p=>filter==='All'||filter===p.family);
 return `<section class="pad page shop"><div class="label">330 ml · 0.0% ABV</div><h1>Shop all</h1>
 <div class="filters" role="group" aria-label="Filter drinks">${filters.map(x=>`<button data-filter="${x}" aria-pressed="${filter===x}">${x}</button>`).join('')}<span class="label" role="status">${list.length} ${list.length===1?'drink':'drinks'}</span></div>
 <div class="grid all">${cards(list)}</div>
 <p class="notice">Sample inventory · All prices in USD · This store simulates orders.</p></section>`
}
export function quantity(n,cap,id='',name='packs'){
 return `<div class="qty"><button data-line="${id}" data-delta="-1" aria-label="Decrease ${name}" ${n===1?'disabled':''}>${icon('M5 12h14')}</button><span>${n}</span><button data-line="${id}" data-delta="1" aria-label="Increase ${name}" ${n>=cap?'disabled':''}>${icon('M5 12h14M12 5v14')}</button></div>`
}
export function purchase(p,size,qty,cart,config=defaultMix){
 const id=key(p,size,config),{price,stock}=sku(id);
 const available=remaining(cart,id);
 return `<div class="pack-options" role="group" aria-label="Pack size">${sizes.map((s,i)=>`<button data-size="${s}" aria-pressed="${s===size}"><strong>${s}-pack</strong> <b>${amount(p.prices[i])}</b><small>${amount(Math.round(p.prices[i]/s))} per can</small></button>`).join('')}</div>
 ${p.id==='mix'?`<fieldset class="mix-builder"><legend>Build your own mix</legend><p>Drag your favorites to the numbered 3D slots, or tap a can and a slot. Each slot adds ${size/3} cans.</p><p class="mix-note" role="status">${mixDescription(config,size)}</p><details class="mix-accessible"><summary>Alternative slot controls<span></span></summary><div class="mix-options">${validMix(config).map((id,i)=>`<div class="mix-slot"><label for="mix-slot-${i}">Slot ${i+1}</label><select id="mix-slot-${i}" data-mix-slot="${i}">${flavors.map(f=>`<option value="${f.id}" ${f.id===id?'selected':''}>${f.name}</option>`).join('')}</select></div>`).join('')}</div></details></fieldset>`:''}
 <div class="buy-row">${quantity(qty,available)}<button class="cta" data-add="${id}" data-qty="${qty}" ${available?'':'disabled'}>${available?'Add to bag <span class="price">'+amount(price*qty)+'</span>':'Limit reached'}</button></div>
 <p class="micro">${available?'Free standard delivery from $42':'All sample packs of this size are in your bag.'} · Demo store</p>`
}
export function product(p,size,qty,cart,config=defaultMix){
 return `<section class="product ${p.color}">
 <div class="product-visual">${p.id==='mix'?caseViewer(config,size):viewer(p)}</div>
 <div class="product-copy"><a class="lined back" href="#/shop">Shop all</a>
 <p class="label">${p.note} · 330 ml</p><h1>${p.name}</h1><p>${p.detail}</p>
 <div class="variations" aria-label="Choose a flavor">${products.map(x=>`<a class="${x.id}" href="${link(x)}" title="${x.name}" aria-label="${x.name}" ${x===p?'aria-current="page"':''}>${x.id==='mix'?'<span>Mix</span>':fruit(x,0,'swatch')}</a>`).join('')}</div>
 <div id="purchase">${purchase(p,size,qty,cart,config)}</div>
 ${accordion([['Ingredients',p.ingredients||flavors.map(x=>'<strong>'+x.name+'</strong> · '+x.ingredients).join('<br><br>')],['How to serve',p.serve+'<br><br>Pairs well with '+p.pair.toLowerCase()+'.'],['Delivery & returns','This is a sample storefront. No goods are shipped, no returns are needed and no payments are taken. See our <a href="#/faq">FAQ</a> for demo rates.']])}
 </div></section>${more(p)}`
}
export function story(){
 return `<section class="story"><div class="pad story-intro"><span class="label">Our story</span><h1>Leave a little<br>peel on.</h1><p>There’s a moment just after you break the skin of an orange when the whole room smells of citrus. That’s where Rivva begins.</p></div>
 <div class="story-images"><img src="img/grove.webp" alt="Mandarins nestling among deep green leaves"><img src="img/terrace.webp" alt="Orange branches over a sunlit terrace"></div>
 <div class="pad story-chapter"><div><span class="label">The recipe</span><h2>Juice, peel<br>& patience.</h2></div><div><p>Juice gives a soda its first sip. What stays with you is often something smaller. A ribbon of citrus peel. The scent of basil on your fingers. A few grains of salt.</p><p>Each Rivva pairs fruit with one of those small details. We keep the bubbles fine and the finish dry, so there’s room for food at the table.</p><a class="cta" href="#/shop">Find your flavor</a></div></div>
 <p class="notice">Rivva is a fictional drinks brand created by Yantrr Studio.</p></section>`
}
export function info(route){
 const block=(heading,body,lead='Rivva soda')=>`<section class="pad page prose"><div class="label">${lead}</div><h1>${heading}</h1>${body}</section>`;
 if(route==='faq')return block('FAQ',accordion(faq)+'<p>Still curious? <a class="lined" href="#/contact">Contact us</a></p>','The details');
 if(route==='contact')return block('Contact',`<p>Choose an inbox and preview a message. These addresses are fictional. Nothing is saved or sent.</p>
 <form class="contact-form"><label>Topic<select name="topic"><option value="hello">Product question</option><option value="orders">Order question</option><option value="trade">Stock Rivva</option></select></label>
 <p class="micro">Sample inbox · <strong id="address">hello@rivva.example</strong></p>
 <label>Message<textarea rows="4" name="message" required maxlength="600" placeholder="Which flavor works best with a slice of lemon?"></textarea></label><button class="cta" type="submit">Preview message</button>
 <div class="draft" tabindex="-1" hidden><strong>Local preview · Unsent</strong><p></p><button type="reset" class="lined">Clear message</button></div></form>
 <p>For an immediate answer, try the <a class="lined" href="#/faq">FAQ</a>.</p>`);
 if(route==='privacy')return block('Privacy',`<p>This private concept uses browser storage for the bag and the last sample receipt. The sample address choice and delivery method stay in this tab until you place a sample order, clear your data or close the tab.</p><p>Contact previews are discarded when you leave that page. The store uses no advertising trackers or payment service. Access to this private preview is managed by the host.</p><button class="lined" data-clear>Clear bag and sample receipt</button><p role="status" id="cleared"></p>`);
 return block('Lost your way?',`<p>That page isn’t here. Try a different flavor.</p><a class="cta" href="#/shop">Shop all</a>`,'Page not found')
}
