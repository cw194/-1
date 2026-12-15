'use strict';
const $ = (q, root=document) => root.querySelector(q);
const $$ = (q, root=document) => Array.from(root.querySelectorAll(q));
const offline = Boolean(window.OFFLINE_PREVIEW) || location.protocol === 'file:';
const asset = key => window.LOCAL_IMAGES?.[key] || 'assets/'+key+(key==='mark'?'.svg':'.webp');
const img = (key,alt='',cls='',priority=false) => `<img class="${cls}" src="${asset(key)}" alt="${alt}" ${priority?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`;
const drawer = $('#panel');
const local = {
  read(key, fallback){try{return JSON.parse(localStorage.getItem('plusone-'+key))??fallback}catch{return fallback}},
  write(key,value){try{localStorage.setItem('plusone-'+key, JSON.stringify(value))}catch{}}
};
let en = local.read('language','de')==='en', waitlist = false;
const t = (de,eng) => en ? eng : de;
const money = v => en?'€'+v:v+' €';
const icons={
  bag:'<path d="M5 8h14l1.5 13h-17L5 8Z"/><path d="M8.2 9V6.4a3.8 3.8 0 0 1 7.6 0V9"/>',
  search:'<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16.1 16.1 5 5"/>',
  right:'<path d="M2 12h20m-7-7 7 7-7 7"/>',left:'<path d="M22 12H2m7-7-7 7 7 7"/>',
  next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',close:'<path d="m5 5 14 14m0-14L5 19"/>',
  menu:'<path d="M2 8h20M2 16h20"/>',add:'<path d="M12 3v18M3 12h18"/>',minus:'<path d="M3 12h18"/>',
  check:'<path d="m4 12 5 5L20 6"/>',up:'<path d="M12 22V2m-7 7 7-7 7 7"/>',
  external:'<path d="M4 20 20 4M5 4h15v15"/>',share:'<path d="M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2"/>'
};
const icon = (id,size=22) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
const small = (act,ic,name,cls='',size=21) => `<button type="button" class="icon ${cls}" data-act="${act}" aria-label="${name}">${icon(ic,size)}</button>`;
const button = (act,title,cls='primary') => `<button type="button" data-act="${act}" class="${cls}">${title} ${icon('right',22)}</button>`;
const mark=()=>`<a class="logo" href="#home" aria-label="Plus One Beauty">${img('mark','+1','',true)}</a>`;
const looks=[['Poplin','Satin'],['Suede','Suede'],['Velvet','Velvet']];
const shades = {
 cheek:{Poplin:['#C77C7C','Kühles Rosé','Cool rose'],Suede:['#b15a3d','Warme Terrakotta','Warm terracotta'],Velvet:['#82334a','Tiefe Beere','Deep berry']},
 lip:{Poplin:['#ad625f','Zartes Rosenholz','Soft rosewood'],Suede:['#a54a31','Warmes Braunrot','Warm chestnut'],Satin:['#bd112e','Transparentes Kirschrot','Sheer cherry red'],Velvet:['#670e2a','Dunkle Pflaume','Dark plum']}
};

shades.bronze={
 Light:['#efbd94','Heller Sand','Light sand'],Medium:['#dd9966','Goldener Honig','Golden honey'],
 Tan:['#b56843','Warme Terrakotta','Warm terracotta'],Deep:['#69301c','Dunkler Espresso','Dark espresso']
};
const shadeName=(cat,nm)=>t(...shades[cat][nm].slice(1));
const products = {
 match:{name:'The Match',price:55,image:'block',second:'hand',gallery:['hand','tone','pair','twist','matchset'],desc:['Cheek Balm + Pocket Lip · 12 Duos','Cheek Balm + Pocket Lip · 12 duos'],copy:['Such dir je eine Farbe für Wangen und Lippen aus. Beide Sticks schließen bündig zu einem Oval. Den Clip für die Brusttasche bekommst du dazu.','Pick a shade for cheeks and one for lips. The two sticks click together into a single oval. A detachable pocket clip comes with every duo.']},
 bronze:{name:'Soft Bronze',price:36,image:'bronze',second:'riviera',gallery:['depth','bronzetones','riviera','bronze','compact'],desc:['Bronzepuder mit Spiegel · 4 Töne','Bronzing powder with mirror · 4 shades'],copy:['Ein Hauch Wärme in einer Spiegeldose. Streiche den gepressten Bronzer mit einem weichen Pinsel über Schläfen und Wangenknochen.','A touch of warmth in a mirrored compact. Sweep the pressed powder over your temples and cheekbones with a soft brush.']},
 foldset:{name:'The Fold Set',price:99,image:'gift',second:'look',gallery:['gift','tone','ice','look','hand'],desc:['The Match + Fold Duo in Ice','The Match + Fold Duo in Ice'],copy:['Dein Duo mit Clip und dem eisblauen Sleeve. Häng es an den Henkel oder trag das Duo mit dem Clip am Blazer.','Your duo with a clip and an ice blue sleeve. Wear it on the handle of your bag or clip the duo to a blazer pocket.']},
 bronzeset:{name:'The Bronze Set',price:55,image:'bronzeset',second:'brush',gallery:['bronzeset','depth','brush','bronzetones','riviera'],desc:['Soft Bronze + Pocket Brush','Soft Bronze + Pocket Brush'],copy:['Soft Bronze mit Spiegel und der passende Reisepinsel in Bordeaux. Wähle eine von vier Farbtiefen.','Soft Bronze with a mirror and a matching pocket brush in burgundy. Choose one of four shades.']},
 fold:{name:'Fold Duo',price:49,image:'ice',second:'look',gallery:['ice','look','empty'],for:'match',desc:['Ice · Nappaleder','Ice · Nappa leather'],copy:['Die diagonale Falte aus eisblauem Nappaleder hält das geschlossene Duo. Nimm den Clip ab und befestige den Ring am Henkel.','A fold of ice blue nappa holds the closed duo. Remove the clip and fasten the hinged ring to your bag.']},
 cuff:{name:'Cuff',price:79,image:'cuff',gallery:['cuff','cuffdetail'],for:'match',desc:['Silver · Poliertes Metall','Silver · Polished metal'],copy:['Ein geschwungener Rahmen mit silbernem Glanz. Durch den offenen Ausschnitt bleiben beide Farben und die Fuge sichtbar. Schiebe das geschlossene Duo ohne Clip hinein.','A sculpted silver-tone frame. The cutout reveals the two halves and the seam between them. Slide in your closed duo without the clip.']},
 tint:{name:'Tint',price:45,image:'tint',gallery:['tint','tintdetail'],for:'match',desc:['Lemon · Transparentes Acetat','Lemon · Transparent acetate'],copy:['Licht fällt durch das zitronengelbe Acetat auf die beiden Sticks. Nimm den Clip ab, schiebe das geschlossene Duo hinein und häng es an deine Tasche.','Light passes through lemon acetate onto the two sticks. Remove the clip, slide in the closed duo and fasten the ring to your bag.']},
 loop:{name:'The Loop',price:24,image:'loop',second:'carry',gallery:['loop','carry'],for:'match',desc:['Bordeaux · Lederschlaufe','Bordeaux · Leather loop'],copy:['Lege die Lederschlaufe um den Taschenhenkel. Der Clip deines Duos rastet in den schmalen Metallsteg ein. Beide Farben bleiben sichtbar.','Wrap the leather loop around your bag handle. Snap the clip from your duo into the small metal bar. Both halves stay in view.']},
 compact:{name:'Fold Compact',price:59,image:'compact',second:'day',gallery:['compact','day','bronze'],for:'bronze',desc:['Butter · Runder Leder-Sleeve','Butter · Round leather sleeve'],copy:['Weiches Leder in Buttergelb für die runde Spiegeldose. Der Ring bleibt am Henkel, wenn du Soft Bronze zum Nachschminken herausnimmst.','Butter yellow leather cut to fit your mirrored compact. Leave the ring on your bag when you slip out Soft Bronze for a touch-up.']},
 brush:{name:'Pocket Brush',price:24,image:'brush',second:'bronzeset',gallery:['brush','bronzeset'],for:'bronze',desc:['Bordeaux · Pinsel mit Klappring','Bordeaux · Brush with hinged ring'],copy:['Die weiche Kuppel verteilt das Puder auf Schläfen und Wangen. Schütze die Borsten unterwegs mit der Kappe und häng den Pinsel am Ring auf.','Sweep powder over temples and cheeks with the soft dome. Pop on the protective cap and use the hinged ring to clip it onto your bag.']}
};
const accessories=Object.keys(products).filter(id=>products[id].for);
const sets={foldset:['match','fold'],bronzeset:['bronze','brush']};
const isDuo=id=>id==='match'||id==='foldset';
const isBronze=id=>id==='bronze'||id==='bronzeset';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const valid=(s,name)=>own(shades[s],name);
const saveFor=id=>sets[id].reduce((acc,part)=>acc+products[part].price,0)-products[id].price;
function makeItem(id,cheek,lip,qty=1,shade=null) {
 return {id,cheek:isDuo(id)?cheek:null,lip:isDuo(id)?lip:null,quantity:qty,shade:isBronze(id)?shade:null};
}
const okItem=x=>x&&own(products,x.id)&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=99&&(!isDuo(x.id)||(valid('cheek',x.cheek)&&valid('lip',x.lip)))&&(!isBronze(x.id)||valid('bronze',x.shade));
let stored = local.read('bag',[]);
let bag=Array.isArray(stored)?stored.filter(okItem).map(s=>makeItem(s.id,s.cheek,s.lip,s.quantity,s.shade)):[];
const totalQty=()=>bag.reduce((sum,i)=>sum+i.quantity,0);
const totalPrice=()=>bag.reduce((sum,i)=>sum+i.quantity*products[i.id].price,0);
const choice={id:'match',cheek:'Poplin',lip:'Satin',bronze:'Medium',pic:0,edit:-1};
let slide=0,mode='',filter='all',accessFilter='all',campaign=0;
function header(){
 $('#header').innerHTML=`<nav class="major" aria-label="${t('Hauptmenü','Main menu')}">
 <button class="shop-toggle" data-act="shop" aria-expanded="false" aria-controls="shoplist">Shop ${icon('down',14)}</button>
 <button data-act="category:acc">${t('Accessoires','Accessories')}</button>
 <a href="#campaign">${t('Kampagne','Campaign')}</a>
 </nav><div class="minor">${small('menu','menu',t('Menü','Menu'))}${small('search','search',t('Suchen','Search'))}</div>
 ${mark()}<nav class="utilities" aria-label="${t('Optionen','Options')}">
 <button class="lang" data-act="language" aria-label="${t('Switch to English','Auf Deutsch umstellen')}">${en?'EN':'DE'} <span>/</span> € ${icon('down',13)}</button>
 ${small('search','search',t('Suche','Search'),'desktop')}
 <button class="bag" data-act="bag">${icon('bag',22)}<span class="desktop">${t('Tasche','Bag')}</span><span class="count">(${totalQty()})</span></button>
 </nav><div id="shoplist" hidden></div>`;
}
const slides=()=>[
 {img:'caro',mini:'Caro Daur × +1',head:'The Match',body:t('Cheek Balm und Pocket Lip.','Your Cheek Balm and Pocket Lip.')+'<br>'+t('Zwei Farben, die zusammenklicken.','Two shades that click into place.'),cta:t('Duo zusammenstellen','Build your duo'),action:'open:match',alt:t('KI-Porträt von Caro Daur vor eisblauem Himmel','AI portrait of Caro Daur against an ice blue sky')},
 {img:'riviera',mini:t('Neu   /   4 Töne','New   /   4 shades'),head:'Soft Bronze',body:t('Wärme für die Wangen.<br>Ein Spiegel für unterwegs.','Warmth for your cheeks.<br>A mirror for the road.'),cta:t('Farbton finden','Find your shade'),action:'open:bronze',alt:t('KI-Kampagne mit Caro Daur am Meer und Soft Bronze','AI campaign with Caro Daur by the sea and Soft Bronze')},
 {img:'look',mini:'Fold Duo   /   Ice',head:'Wear it out',body:t('Dein Duo im eisblauen Leder-Sleeve.','Your duo in ice blue leather.')+'<br>'+t('Mit einem Klick an deiner Tasche.','One click onto your bag.'),cta:t('Alle Accessoires','All accessories'),action:'category:acc',alt:t('Fold Duo in Ice am schwarzen Taschenhenkel','Fold Duo in Ice on a black bag')},
 {img:'after',mini:t('Die Kampagne','The campaign'),head:'Your +1',body:t('Wir wollten nur bis zehn bleiben.','We said we’d leave by ten.')+'<br>'+t('Dann wurde es 01:43 Uhr.','Then it was 1:43 am.'),cta:t('Zur Kampagne','View campaign'),action:'goto:campaign',alt:t('Zwei Freundinnen im Blitzlicht','Two friends on a night out')}
];
function hero(){
 const a=slides()[slide],h=$('.hero');
 h.dataset.slide=slide;
 h.innerHTML=`${img(a.img,a.alt,'stage',true)}<div class="hero-copy"><span class="micro">${a.mini}</span><h1>${a.head}</h1><p>${a.body}</p>${button(a.action,a.cta)}</div>
 ${slide===2?'':`<span class="campaign-credit">${t('KI-Kampagnenmotiv','AI campaign image')}</span>`}
 <div class="slide-count"><span>0${slide+1}</span><div class="gauge"><i style="--step:${slide}"></i></div><span>04</span></div>
 <div class="slide-arrows">${small('slide:-1','left',t('Vorheriges Motiv','Previous slide'),'round')}${small('slide:1','right',t('Nächstes Motiv','Next slide'),'round')}</div>`;
}
const frame=(id,photo,cls='',a='',priority=false)=>`<span class="frame f-${photo} item-${id} ${cls}">${img(photo,a,'',priority)}</span>`;
function tile(id) {
 const p=products[id], caption=t(...p.desc);
 const label=p.for?products[p.for].name:(sets[id]?'Set':id==='match'?t('Mit Clip','With clip'):t('Neu','New'));
 return `<article class="card">
   <button class="tile" data-act="open:${id}" aria-label="${p.name} · ${money(p.price)}">
    ${frame(id,p.image,'base',p.name)}${p.second?frame(id,p.second,'hover'):''}
    <span class="label">${label}</span>
    <span class="quick">${icon('add',19)}</span>
   </button>
   <div class="cardname"><button data-act="open:${id}">${p.name}</button><span>${money(p.price)}</span></div>
   <p>${caption}</p>
   ${isBronze(id)?bronzeDots(id):''}
 </article>`;
}
function bronzeDots(id){
 return `<div class="dots">${Object.entries(shades.bronze).map(([s,c])=>`<button data-act="depth:${id}:${s}" aria-label="${products[id].name} · ${s}" title="${s}" style="--c:${c[0]}"></button>`).join('')}</div>`;
}
function filters(tabs,act,value){
 return `<nav class="tabs" aria-label="${act==='filter'?'Beauty':t('Accessoires','Accessories')}">${tabs.map(([a,b])=>`<button data-act="${act}:${a}" aria-pressed="${value===a}">${b}</button>`).join('')}</nav>`;
}
function collection(){
 const tabs=[['all',t('Alle','All')],['makeup','Make-up'],['sets','Sets']];
 const list={all:['match','bronze','foldset','bronzeset'],makeup:['match','bronze'],sets:['foldset','bronzeset']};
 $('#collection').innerHTML=`<div class="section-top"><h2>${t('Die Kollektion','The collection')}</h2>${filters(tabs,'filter',filter)}</div>
 <div class="grid ${filter==='all'?'':'twoup'}">${list[filter].map(tile).join('')}</div>`;
}
function accessoriesSection(){
 const tabs=[['all',t('Alle','All')],['match','The Match'],['bronze','Soft Bronze']];
 $('#accessories').innerHTML=`<div class="section-top"><div><p class="micro">Wear your +1</p><h2>${t('Accessoires','Accessories')}</h2></div>${filters(tabs,'compatible',accessFilter)}</div>
 <div class="grid accessory-grid ${accessFilter}">${accessories.filter(id=>accessFilter==='all'||products[id].for===accessFilter).map(tile).join('')}</div>`;
}
function scene(){
 $('#store').innerHTML=`<section class="hero" id="home" aria-roledescription="Carousel" aria-label="${t('Kampagnen','Campaigns')}"></section>
 <section id="collection"></section>
 <section class="wear split" id="fold">
  <button class="carry-photo photo" data-act="open:fold">${img('look',t('Fold Duo in Ice an einer schwarzen Ledertasche','Fold Duo in Ice on a black bag'))}<span>Fold Duo · Ice ${icon('right',18)}</span></button>
  <button class="carry-photo photo" data-act="open:compact">${img('day',t('Fold Compact in Butter am Henkel einer braunen Tasche','Fold Compact in Butter on a brown bag'))}<span>Fold Compact · Butter ${icon('right',18)}</span></button>
 </section>
 <section id="accessories"></section>
 <section class="edit split" id="duo">
  <div class="photo">${img('hand',t('Das Duo locker in der Hand','The duo in one hand'))}</div>
  <div class="storycopy"><div class="micro">01 &nbsp; / &nbsp; The Match</div><h2>Better<br><em>together.</em></h2>
  <p>${t('Das Plus gehört auf die Wangen. Die Eins auf die Lippen. Zusammen werden sie zum Duo für deine Tasche. Mit dem abnehmbaren Clip trägst du es am Blazer.','The plus goes on your cheeks. The one goes on your lips. Click them together and take them anywhere. Wear the duo on your blazer with the removable clip.')}</p>
  ${button('open:match',t('Mein Match finden','Find my Match'),'linebtn')}</div>
 </section>
 <section class="lookbook" id="looks"><div class="section-top"><h2>${t('Drei Looks zum Start','Three looks to try')}</h2><button class="linebtn" data-act="open:match">${t('Alle 12 Kombinationen','All 12 combinations')} ${icon('right',20)}</button></div><div class="lookgrid">
 ${looks.map(([l,r],n)=>`<button class="look" data-act="look:${n}"><span class="portrait">${img(['satin','suede','velvet'][n],l+' × '+r)}<span class="pairdot" style="--a:${shades.cheek[l][0]};--b:${shades.lip[r][0]}"></span></span><span class="look-title">${l} × ${r} ${icon('right')}</span><span class="text">${[t('Kühles Rosé und Kirschrot','Cool rose and cherry red'),t('Terrakotta und warmes Braunrot','Terracotta and warm chestnut'),t('Tiefe Beere und Pflaume','Deep berry and dark plum')][n]}</span></button>`).join('')}
 </div></section>
 <section class="sun split" id="bronze">
 <div class="storycopy"><div class="micro">02 &nbsp; / &nbsp; Soft Bronze</div>
 <h2>Golden<br><em>hour.</em></h2>
 <p>${t('Ein Pinselstrich über Schläfen und Wangen. Vier Töne von hellem Sand bis zu dunklem Espresso, in einer Dose mit Spiegel.','A soft sweep across temples and cheeks. Four shades from light sand to deep espresso, in a mirrored compact.')}</p>
 ${bronzeDots('bronze')}
 ${button('open:bronze',t('Soft Bronze entdecken','Explore Soft Bronze')+' · '+money(36),'linebtn')}</div>
 <div class="photo">${img('riviera',t('KI-Motiv mit Caro Daur und Soft Bronze am Meer','AI campaign image of Caro Daur with Soft Bronze by the sea'))}<span class="caption">${t('KI-Kampagnenmotiv','AI campaign image')}</span></div>
 </section>
 <section class="campaign" id="campaign"></section>`;
 hero();collection();accessoriesSection();campaignSection();
}
function campaignSection(){
 const scenes=[
  ['night','21:12',t('„Nur bis zehn.“','“Just until ten.”'),t('Zwei Freundinnen, eine Einladung. Die Lippen in Satin, das Rouge in Poplin. Am Henkel der Tasche schwingt das +1.','Two friends, one invitation. Satin on the lips, Poplin on the cheeks. A +1 swinging from the handle of a bag.')],
  ['dance','23:36',t('Hände frei.','Hands free.'),t('Die Tasche bleibt am Tisch. Das Duo kommt mit dem Clip an die Brusttasche des Blazers.','The bag stays at the table. The Match clips onto her dance partner’s blazer.')],
  ['after','01:43',t('„Noch einen Song.“','“One more song.”'),t('Längst nach zehn. Ein letzter Blick in den Spiegel, ein Hauch Farbe und zurück zu der Person, mit der man immer länger bleibt.','Long past ten. One last look in the mirror, a touch of colour, and back to the person you always stay out late with.')]
 ];
 const [photo,time,title,copy]=scenes[campaign];
 $('#campaign').innerHTML=`<div class="campaign-copy"><div class="micro">${t('Die Kampagne','Campaign')} &nbsp;·&nbsp; ${time}</div><h2>${title}</h2><p>${copy}</p>
 ${button('look:0',t('Den Look ansehen','Explore the look'),'linebtn')}
 <div class="counter">${small('story:-1','left',t('Zurück','Previous'),'round')} ${scenes.map(([x,tm],i)=>`<button class="time" data-act="time:${i}" aria-pressed="${campaign===i}">${tm}</button>`).join('')} ${small('story:1','right',t('Weiter','Next'),'round')}</div></div>
 <div class="photo">${img(photo,title,'still photo-'+photo)}<span class="caption">${t('KI-Kampagnenmotiv','AI campaign image')}</span></div>`;
}
function footer(){
 $('#footer').innerHTML=`<div class="foothead">${mark()}<h2>Who’s your <em>plus one?</em></h2>${small('goto:home','up',t('Nach oben','Back to top'),'round')}</div>
 <div class="footlinks"><span>© +1 Beauty</span><a href="#collection">Shop</a><button data-act="info">${t('Fragen & Antworten','FAQ')}</button><button data-act="about">${t('Über +1','About +1')}</button><button data-act="privacy">${t('Datenschutz','Privacy')}</button><a href="/konzept" data-guide>Brand Guide</a><span>${t('Kollektion in Vorschau · KI-Motive','Collection preview · AI images')}</span></div>`;
}
function render(){
 document.documentElement.lang=en?'en':'de';header();scene();footer();
}


function dismissMenu(){
 const list=$('#shoplist');if(!list)return;
 list.hidden=true;$('.shop-toggle').setAttribute('aria-expanded','false');
}
function shopmenu(){
 const list=$('#shoplist');
 if(!list.hidden){dismissMenu();return}
 list.innerHTML=`<nav><div><span class="micro">Drop 01</span><button data-act="category:all">${t('Beauty & Sets','Beauty & sets')}</button><button data-act="category:acc">${t('Alle Accessoires','All accessories')}</button><button data-act="goto:looks">${t('Looks ansehen','See the looks')}</button></div>
 ${['match','bronze','fold','cuff','compact'].map(id=>`<button data-act="open:${id}">${frame(id,products[id].image)}${products[id].name}</button>`).join('')}</nav>`;
 list.hidden=false;$('.shop-toggle').setAttribute('aria-expanded','true');
}
const xButton=()=>small('close','close',t('Schließen','Close'),'close');
function show(type,html,label,keep=false){
 dismissMenu();
 const scroll=drawer.scrollTop;
 mode=type;
 drawer.className=type;
 drawer.innerHTML=label?`<div class="panel-top"><h2 id="panelTitle">${label}</h2>${xButton()}</div><div class="panel-content">${html}</div>`:html;
 if(!drawer.open)drawer.showModal();
 document.documentElement.classList.add('locked');
 drawer.scrollTop=keep?scroll:0;
 if(!keep)$('.close',drawer)?.focus({preventScroll:true});
}
function exit(){if(drawer.open)drawer.close();dismissMenu();if(!offline&&location.search.includes('product='))history.replaceState(null,'',location.pathname+location.hash)}
drawer.addEventListener('close',()=>{if(!drawer.open){mode='';document.documentElement.classList.remove('locked')}});
drawer.addEventListener('click',ev=>{
 const r=drawer.getBoundingClientRect();
 if(ev.target===drawer&&(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom))exit()
});
function mobileMenu(){
 const opts=[['category:all','Shop'],['open:match','The Match'],['open:bronze','Soft Bronze'],['category:acc',t('Accessoires','Accessories')],['category:sets','Sets'],['goto:campaign',t('Kampagne','Campaign')],['info',t('Fragen & Antworten','FAQ')],['language',en?'Deutsch / €':'English / €']];
 show('side menu',opts.map(([a,b])=>button(a,b,'menurow')).join('')+'<a class="menurow" data-guide href="/konzept">Brand Guide '+icon('external')+'</a>',t('Menü','Menu'));
}
function search(){
 show('side',`<input type="search" class="search" maxlength="60" placeholder="${t('Produkt oder Farbton suchen','Search by product or shade')}" aria-label="${t('Suchbegriff','Search term')}"><div id="results"></div>`,t('Suche','Search'));
 const input=$('.search');
 input.oninput=()=>{
 const q=input.value.trim().toLowerCase();
 const found=Object.entries(products).filter(([id,p])=>{
  const list=isDuo(id)?['cheek','lip']:isBronze(id)?['bronze']:[];
  const colors=list.flatMap(k=>Object.entries(shades[k]).flatMap(([s,l])=>[s,...l]));
  const tags=isDuo(id)?'duo rouge blush wangen lippen set pocket lip cheek balm':isBronze(id)?'bronzer compact spiegel puder bronze powder mirror':'accessoires accessory';
  const extra=p.for?products[p.for].name:'';
  return [p.name,...p.desc,...p.copy,tags,extra,...colors].join(' ').toLowerCase().includes(q);
 });
 $('#results').innerHTML=found.map(([id,p])=>`<button class="result" data-act="searchpick:${id}">${frame(id,p.image)}<span>${p.name}<small>${t(...p.desc)}</small></span><span>${money(p.price)}</span></button>`).join('')||`<p class="note">${t('Nichts gefunden. Probiere „Satin“ oder „Bronze“.','Nothing found. Try “Satin” or “Bronze”.')}</p>`;
 };input.oninput();input.focus();
}
function colorRow(cat){
 return `<fieldset class="colorrow"><legend>${{cheek:'Cheek Balm',lip:'Pocket Lip',bronze:t('Farbton','Shade')}[cat]} <span>${choice[cat]} · ${shadeName(cat,choice[cat])}</span></legend>
 <div>${Object.entries(shades[cat]).map(([s,c])=>`<button data-act="shade:${cat}:${s}" aria-pressed="${choice[cat]===s}" aria-label="${{cheek:'Cheek Balm',lip:'Pocket Lip',bronze:'Soft Bronze'}[cat]} ${s}" style="--c:${c[0]}"><i></i>${s}</button>`).join('')}</div></fieldset>`;
}
function pick(id,c=null,l=null,edit=-1,depth=null){
 if(!own(products,id))return;
 let pic=0;
 if(isDuo(id)&&((c&&valid('cheek',c))||(l&&valid('lip',l))))pic=products[id].gallery.indexOf('tone');
 if(isBronze(id)&&valid('bronze',depth))pic=products[id].gallery.indexOf('depth');
 Object.assign(choice,{id,cheek:valid('cheek',c)?c:'Poplin',lip:valid('lip',l)?l:'Satin',bronze:valid('bronze',depth)?depth:'Medium',pic,edit});
 detail();
}
function shadePreview(cat){
 const name=choice[cat],x={cheek:{Poplin:18.1,Suede:39.5,Velvet:82.6},lip:{Poplin:22.3,Suede:40.8,Satin:59.3,Velvet:77.7}};
 const image=cat==='cheek'?'rouge':'lips';
 return `<div class="shadepic ${cat}"><div class="swatchbar" style="--offset:${50-x[cat][name]*5.85}%">${img(image,(cat==='cheek'?'Cheek Balm':'Pocket Lip')+' · '+name,'',true)}</div><span class="shade-caption">${cat==='cheek'?'Cheek Balm':'Pocket Lip'}<strong>${name}</strong></span></div>`;
}
function gallery(){
 const {id,pic,bronze}=choice,p=products[id],src=p.gallery[pic];
 const depth=`<span class="depth-photo ${bronze}">${img('bronzetones','Soft Bronze · '+bronze,'',true)}<span>${bronze}</span></span>`;
 let display;
 if(src==='tone')display='<div class="tone-slide">'+shadePreview('cheek')+shadePreview('lip')+'</div>';
 else if(src==='depth')display=depth;
 else if(src.endsWith('detail'))display=frame(id,src.replace('detail',''),'big magnify',p.name,true);
 else display=frame(id,src,'big',src==='bronzetones'?'Light, Medium, Tan, Deep':p.name,true);
 return `<div class="gallery${src==='depth'?' depth-bg':''}">
  ${display}
  <div class="gal-arrows">${small('pic:-1','prev',t('Vorheriges Foto','Previous photo'),'round',17)}${small('pic:1','next',t('Nächstes Foto','Next photo'),'round',17)}</div>
  <div class="pips">${p.gallery.map((im,i)=>`<button data-act="image:${i}" aria-pressed="${pic===i}" aria-label="${t('Foto','Photo')} ${i+1}"><i></i></button>`).join('')}</div>
 </div>`;
}
function detail(keep=false){
 const {id,cheek,lip,edit,bronze}=choice,p=products[id];
 const duo=isDuo(id),powder=isBronze(id),isSet=!!sets[id];
 const target=duo?'foldset':'bronzeset', base=sets[target][0], addon=sets[target][1];
 const extra=products[target].price-products[base].price;
 const preview=duo?`<span style="--a:${shades.cheek[cheek][0]};--b:${shades.lip[lip][0]}" class="pairdot"></span>${cheek} × ${lip}`:powder?`<span class="pairdot" style="background:${shades.bronze[bronze][0]}"></span>${bronze}`:'';
 const accessoryNote=p.for?(id==='loop'?t('Lederschlaufe ohne Clip. Der Clip liegt jedem Match Duo bei.','Leather loop only. The clip comes with every Match duo.'):id==='brush'?t('Ein Pinsel mit Kappe. Soft Bronze ist separat erhältlich.','One brush with cap. Soft Bronze is sold separately.'):t('Du erhältst die Hülle ohne Make-up.','Sleeve only. Make-up sold separately.')):'';
 const related=p.for==='match'?'match':'bronze';
 show('product',`${xButton()}${gallery()}<div class="panel-info">
  <div class="micro">+1 Beauty &nbsp; / &nbsp; ${p.for?t('Accessoires','Accessories'):'Drop 01'}</div>
  <div class="product-title"><h2 id="panelTitle">${p.name}</h2><span>${money(p.price)}</span></div>
  ${p.for?`<div class="compat">${t('Für ','For ')}${products[p.for].name} &nbsp;·&nbsp; ${t(...p.desc)}</div>`:''}
  <p class="copy">${t(...p.copy)}</p>
  ${isSet?`<div class="saving">${money(saveFor(id))} ${t('Preisvorteil gegenüber dem Einzelkauf','less than buying separately')}</div>`:''}
  ${duo?colorRow('cheek')+colorRow('lip'):powder?colorRow('bronze'):`<p class="copy note">${accessoryNote}</p>`}
  ${duo||powder?`<button class="upgrade" data-act="upgrade" aria-pressed="${isSet}">${img(products[addon].image,'')}<span>${duo?t('Mit Fold Duo in Ice','Add Fold Duo in Ice'):t('Mit Pocket Brush','Add Pocket Brush')}<small>${isSet?t('Im Set enthalten','Included in this set'):'+'+money(extra)}</small></span><span class="check">${isSet?icon('check',16):''}</span></button>`:''}
  <div class="product-actions">
  <button class="primary" data-act="add">${edit<0?t('In die Tasche','Add to bag'):t('Auswahl übernehmen','Update selection')}<span>${money(p.price*(edit<0?1:bag[edit].quantity))}</span></button>
  ${edit>=0?`<button data-act="bag" class="underline">${t('Zurück zur Tasche','Back to bag')}</button>`:''}
  </div>
  ${p.for?button('open:'+related,products[related].name+' '+t('ansehen','details'),'linebtn'):`<div class="chosenrow"><div class="chosen">${preview}</div><button class="share" data-act="share">${icon('share',17)} ${t('Look teilen','Share look')}</button></div>`}
  ${p.for?'':`<button class="related" data-act="browse:${base}">${t('Passende Accessoires','Matching accessories')} ${icon('right',17)}</button>`}
  <div class="fineprint">${t('Vorschau · Preise und Farben sind Entwürfe. Noch kein Verkauf.','Preview · Colours and prices are indicative. Not yet for sale.')}</div></div>`,null,keep);
}
function refreshBag(){local.write('bag',bag);$('.count').textContent='('+totalQty()+')'}
function add(){
 const {id,cheek,lip,edit}=choice;
 const entry=makeItem(id,cheek,lip,edit<0?1:bag[edit].quantity,choice.bronze);
 const twin=bag.find((v,i)=>i!==edit&&v.id===entry.id&&v.cheek===entry.cheek&&v.lip===entry.lip&&v.shade===entry.shade);
 if(twin){twin.quantity=Math.min(99,twin.quantity+entry.quantity);if(edit>=0)bag.splice(edit,1)}
 else if(edit>=0)bag[edit]=entry;
 else bag.push(entry);
 refreshBag();cart()
}
const colors=i=>[i.cheek?'Cheek Balm · '+i.cheek:'',i.lip?'Pocket Lip · '+i.lip:'',isDuo(i.id)?t('Clip inklusive','Clip included'):'',i.shade?'Soft Bronze · '+i.shade:'',i.id==='foldset'?'Fold Duo · Ice':i.id==='bronzeset'?'Pocket Brush':products[i.id].for?t(...products[i.id].desc):''].filter(Boolean);
function cart(keep=false){
 const title=t('Deine Tasche','Your bag')+' ('+totalQty()+')';
 if(!bag.length) return show('side',`<div class="empty">${img('hand','The Match')}<p>${t('Deine Tasche ist noch leer.','Your bag is empty.')}</p>${button('category:all',t('Kollektion entdecken','Discover the collection'))}</div>`,title);
 const rows=bag.map((item,k)=>{
 const p=products[item.id];
 return `<article class="order-item">${frame(item.id,p.image,'thumb',p.name)}
  <div class="order-info"><div class="order-name"><span>${p.name}</span>${money(p.price*item.quantity)}</div>
  <p>${colors(item).join('<br>')}</p><div class="controls"><div class="stepper">
  ${small('minus:'+k,'minus',t('Menge reduzieren','Decrease quantity'),'',14)}<span>${item.quantity}</span>${small('plus:'+k,'add',t('Menge erhöhen','Increase quantity'),'',14)}</div>
  ${!p.for?`<button class="underline" data-act="change:${k}">${t('Ändern','Edit')}</button>`:''}
  <button class="underline" data-act="remove:${k}">${t('Entfernen','Remove')}</button></div></div></article>`
 }).join('');
 const upgradeAt=bag.findIndex(v=>v.id==='match'||v.id==='bronze');
 const offer=bag[upgradeAt]?.id==='match'?'foldset':'bronzeset', [base,addon]=sets[offer];
 const options=waitlist?button('signup',t('Zum Launch vormerken','Join the waitlist')):button('download',t('Auswahl herunterladen','Download selection'));
 show('side',`<div class="orders">${rows}</div>
 ${upgradeAt>-1?`<button class="upgrade" data-act="bundleadd:${upgradeAt}">${img(products[addon].image,'')}<span>${products[offer].name} · ${products[addon].name}<small>+${money(products[offer].price-products[base].price)} ${t('pro Set','per set')}</small></span>${icon('add',18)}</button>`:''}
 <div class="total"><div>${t('Zwischensumme','Subtotal')} <span>${money(totalPrice())}</span></div>
 <p>${t('Vorschau · Du kannst deine Auswahl speichern. Es wird keine Bestellung ausgelöst.','Preview · Save your selection. No order will be placed.')}</p>
 ${options}<button data-act="category:all" class="underline">${t('Weiter entdecken','Keep exploring')}</button></div>`,title,keep)
}
function download(){
 const pack=bag.map(v=>v.quantity+' × '+products[v.id].name+'    '+money(products[v.id].price*v.quantity)+'\n'+colors(v).join('\n')).join('\n\n');
 const file='+1 BEAUTY   /   DROP 01\n\n'+pack+'\n\n'+t('Gesamt','Total')+'     '+money(totalPrice())+'\n\n'+t('Persönliche Auswahl · Vorschau ohne Bestellung','Personal selection · Preview only, no order placed');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+file],{type:'text/plain;charset=utf-8'}));a.download='Plus_One_My_Match.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function share(trigger){
 const {id,cheek,lip,bronze}=choice;
 const text='+1 BEAUTY · '+products[id].name+' — '+(isDuo(id)?'Cheek Balm '+cheek+' × Pocket Lip '+lip:bronze);
 const link=offline?'':location.origin+'/?'+new URLSearchParams(isDuo(id)?{product:id,cheek,lip}:{product:id,shade:bronze});
 if(navigator.share){try{await navigator.share(link?{text,url:link}:{text});return}catch(err){if(err.name==='AbortError')return}}
 let ok=false;
 try{await navigator.clipboard.writeText(link||text);ok=true}catch{const tmp=document.createElement('textarea');tmp.value=link||text;drawer.append(tmp);tmp.select();ok=document.execCommand('copy');tmp.remove()}
 if(!ok){prompt(t('Deine Auswahl kopieren','Copy your selection'),link||text);return}
 const old=trigger.innerHTML;trigger.textContent=t('Kopiert','Copied');setTimeout(()=>trigger.innerHTML=old,2000)
}
function signup(){
 if(!waitlist||!bag.length)return;
 show('side',`<form id="signup">
 <p>${t('Wir merken dich mit deiner ersten Auswahl für den Launch von +1 vor.','Join the +1 launch list with your first selection.')}</p>
 <label>${t('E-Mail-Adresse','Email address')}<input type="email" placeholder="mail@example.com" name="email" maxlength="254" autocomplete="email" required></label>
 <label class="optin"><input type="checkbox" required name="consent"><span>${t('Ich möchte einmalig per E-Mail über den Launch informiert werden. Dafür dürfen meine E-Mail-Adresse und die erste Auswahl gespeichert werden.','I would like to receive a single launch email and agree to the storage of my email address and first selection for that purpose.')}</span></label>
 <button type="button" class="underline" data-act="privacy">${t('Datenschutz','Privacy')}</button>
 <button type="submit" class="primary">${t('Auf die Liste','Join the list')}${icon('right')}</button>
 <p class="error" role="status"></p></form>`,t('Die Gästeliste','Guest list'));
 $('#signup').onsubmit=async ev=>{
 ev.preventDefault();const f=ev.currentTarget,send=$('button[type=submit]',f);
 send.disabled=true;
 try{
  const result=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:f.elements.email.value,consent:f.elements.consent.checked,items:bag})});
  if(!result.ok)throw Error();
  if(drawer.open&&f.isConnected) show('side',`<p>${t('Deine Adresse ist auf der Gästeliste. Pro Adresse wird nur die erste Auswahl gespeichert.','Your address is on the list. Only your first selection is stored per address.')}</p>${button('close',t('Zurück','Continue'))}`,t('Du bist dabei.','You’re on the list.'))
 }catch{$('.error',f).textContent=t('Anmeldung fehlgeschlagen. Prüfe deine Adresse oder versuche es später erneut.','Could not save your entry. Check your email or try again later.');send.disabled=false}
 }
}

function info(key){
 const faq=[
  [t('Was gehört zum Match?','What is in The Match?'),t('Ein Cheek Balm, ein Pocket Lip und ein abnehmbarer Clip. Du wählst die beiden Farben selbst.','One Cheek Balm, one Pocket Lip and a detachable clip. Pick both shades yourself.')],

  [t('Gibt es die Sticks einzeln?','Can I buy a single stick?'),t('Cheek Balm und Pocket Lip gibt es ausschließlich als Duo. Du kannst beide Farben frei kombinieren. Die Hüllen bekommst du separat.','Cheek Balm and Pocket Lip are available only as a duo. Mix and match the shades as you like. Sleeves are sold separately.')],
  [t('Was passt zu meinem Produkt?','Which accessories fit?'),t('Fold Duo, Cuff und Tint nehmen das geschlossene Match ohne Clip auf. Für The Loop brauchst du den mitgelieferten Clip. Fold Compact passt zur Spiegeldose von Soft Bronze. Die Pocket Brush ist der dazugehörige Pinsel.','Fold Duo, Cuff and Tint hold The Match with the clip removed. The Loop works with the included clip. Fold Compact holds the Soft Bronze compact. Pocket Brush is its matching brush.')],
  [t('Was ist in den Sets?','What is in the sets?'),t('Das Fold Set kombiniert The Match samt Clip mit dem Fold Duo in Ice. Das Bronze Set enthält Soft Bronze in deinem Farbton und die Pocket Brush.','The Fold Set pairs The Match and clip with Fold Duo in Ice. The Bronze Set pairs Soft Bronze in your shade with Pocket Brush.')],
  [t('Kann ich bereits bestellen?','Can I order now?'),t('Dies ist die Vorschau auf die erste Kollektion. Du kannst dein Set konfigurieren und die Auswahl speichern. Farben und Preise sind vorläufig.','This is a preview of the first collection. Build your set and save your selection. Shades and prices are provisional.')]];
 if(key==='info')show('side',faq.map(([q,a])=>`<details><summary>${q} ${icon('add',18)}</summary><p>${a}</p></details>`).join(''),t('Fragen & Antworten','FAQ'));
 if(key==='privacy')show('side',`<p>${t('Deine Tasche und deine Sprache werden in diesem Browser gespeichert. Du kannst beides hier löschen.','Your bag and language are stored in this browser. You can erase both here.')}</p>
 <p>${waitlist?t('Bei der Anmeldung speichern wir die E-Mail-Adresse, den Zeitpunkt, die Einwilligung und deine erste Auswahl für die einmalige Launch-Benachrichtigung.','When you sign up we store your email, timestamp, consent and first selection for the one-time launch notification.'):t('Die Gästeliste ist in dieser Vorschau deaktiviert. Es gibt keinen Bezahlvorgang.','Sign-ups are off in this preview. It does not accept payments.')}</p>
 <p>${t('Alle Bilder und Schriften werden mit der Website ausgeliefert. Die Vorschau enthält keine Analyse- oder Werbe-Tracker.','All images and fonts are included with the site. This preview uses no advertising or analytics trackers.')}</p>
 ${button('erase',t('Lokale Auswahl löschen','Clear local data'),'linebtn')}${waitlist?button('signup',t('Zur Gästeliste','Guest list')):''}`,t('Datenschutz','Privacy'));
 if(key==='about')show('side',`<div class="aboutpic">${img('night',t('KI-Kampagne mit Caro Daur','AI campaign with Caro Daur'))}</div><h3>Who’s your +1?</h3>
 <p>${t('Eine Einladung mit Begleitung. Wer ist die erste Person, der du den Screenshot schickst? +1 ist das Make-up für diese Abende. Zwei Sticks, die zusammen unseren Namen tragen. Ein kleiner Spiegel zum Nachschminken.','An invitation for two. Who gets the screenshot first? +1 is makeup for those nights. Two sticks that spell our name together. A little mirror for touch-ups.')}</p><p>${t('Die Kampagnenmotive mit Caro Daur sind KI-generierte Entwürfe. Die Produktbilder zeigen Designstudien.','The Caro Daur campaign images are AI-generated concepts. Product images show design studies.')}</p>${button('goto:campaign',t('Zur Kampagne','Explore campaign'))}`,t('Über +1','About +1'));
}
function goTo(anchor){exit();requestAnimationFrame(()=>document.getElementById(anchor)?.scrollIntoView())}
function deep(q){
 const p=new URLSearchParams(q);
 const id=p.get('product');
 if(id==='lip'||id==='cheek')pick('match',p.get('cheek'),p.get('lip'));
 else if(own(products,id))pick(id,p.get('cheek'),p.get('lip'),-1,p.get('shade'));
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')dismissMenu();
 if(drawer.open&&mode==='product'&&['ArrowLeft','ArrowRight'].includes(e.key))clickAction('pic:'+(e.key==='ArrowRight'?'1':'-1'));
});
function clickAction(act,trigger){
 const [a,x,y]=act.split(':'),k=+x;
 switch(a){
  case 'shop':shopmenu();break;
  case 'close':exit();break;
  case 'menu':mobileMenu();break;
  case 'search':search();break;
  case 'searchpick':{
    const q=$('.search').value.toLowerCase().trim();
    const find=category=>q?Object.keys(shades[category]).find(n=>n.toLowerCase().includes(q)||shadeName(category,n).toLowerCase().includes(q)):null;
    pick(x,find('cheek'),find('lip'),-1,find('bronze'));break;
  }
  case 'slide':slide=(slide+k+4)%4;hero();break;
  case 'story':case 'time':campaign=a==='time'?k:(campaign+k+3)%3;campaignSection();break;
  case 'language':exit();en=!en;local.write('language',en?'en':'de');render();break;
  case 'category':
   if(x==='acc'){accessFilter='all';accessoriesSection();goTo('accessories')}
   else{filter=x;collection();goTo('collection')}break;
  case 'filter':filter=x;collection();break;
  case 'browse':case 'compatible':accessFilter=x;accessoriesSection();if(a==='browse')goTo('accessories');break;
  case 'goto':goTo(x);break;
  case 'depth':pick(x,null,null,-1,y);break;
  case 'open':pick(x);break;
  case 'look':pick('match',...looks[k]);break;
  case 'pic':case 'image':{
   const n=products[choice.id].gallery.length;
   choice.pic=a==='image'?k:(choice.pic+k+n)%n;
   $('.gallery').outerHTML=gallery();break;
  }
  case 'upgrade':{
   const duo=isDuo(choice.id), showColor=products[choice.id].gallery[choice.pic];
   choice.id=sets[choice.id]?sets[choice.id][0]:duo?'foldset':'bronzeset';
   choice.pic=['tone','depth'].includes(showColor)?products[choice.id].gallery.indexOf(showColor):0;
   detail(true);break;
  }
  case 'shade':{
    choice[x]=y;
    choice.pic=products[choice.id].gallery.indexOf(x==='bronze'?'depth':'tone');
    detail(true);break;
  }
  case 'add':add();break;
  case 'bag':cart();break;
  case 'change':pick(bag[k].id,bag[k].cheek,bag[k].lip,k,bag[k].shade);break;
  case 'remove':bag.splice(k,1);refreshBag();cart(true);break;
  case 'minus':case 'plus':bag[k].quantity=Math.min(99,bag[k].quantity+(a==='plus'?1:-1));if(!bag[k].quantity)bag.splice(k,1);refreshBag();cart(true);break;
  case 'bundleadd':{
    const b=bag[k];Object.assign(choice,{id:b.id==='match'?'foldset':'bronzeset',cheek:b.cheek,lip:b.lip,bronze:b.shade,edit:k});add();break;
  }
  case 'share':share(trigger);break;
  case 'download':download();break;
  case 'signup':signup();break;
  case 'erase':try{localStorage.removeItem('plusone-bag');localStorage.removeItem('plusone-language')}catch{}bag=[];en=false;exit();render();break;
  case 'info':case 'about':case 'privacy':info(a);break;
 }
 
 if(trigger&&!trigger.isConnected&&trigger.tagName==='BUTTON'&&['pic','shade','filter','compatible','time','slide','story','image','upgrade','plus','minus'].includes(a)){
   const newEl=$(`[data-act="${act}"]`,drawer.open?drawer:document);newEl?.focus({preventScroll:true})
 }
}
document.addEventListener('click',ev=>{
 const trigger=ev.target.closest('[data-act]');
 if(!ev.target.closest('#shoplist,.shop-toggle'))dismissMenu();
 if(trigger)clickAction(trigger.dataset.act,trigger);
});
let touch;
document.addEventListener('touchstart',ev=>{
 const el=ev.target.closest('.hero,.gallery,.campaign .photo');
 if(el&&!ev.target.closest('button'))touch={x:ev.touches[0].clientX,y:ev.touches[0].clientY,what:el.matches('.hero')?'slide':(el.matches('.gallery')?'pic':'story')};
},{passive:true});
document.addEventListener('touchend',ev=>{
 if(!touch)return;const x=ev.changedTouches[0].clientX-touch.x,y=ev.changedTouches[0].clientY-touch.y;
 if(Math.abs(x)>46&&Math.abs(x)>2*Math.abs(y))clickAction(touch.what+':'+(x<0?1:-1));
 touch=null;
},{passive:true});
document.addEventListener('touchcancel',()=>touch=null);
const gaptest=document.createElement('div');
gaptest.style.cssText='display:flex;position:absolute;flex-direction:column;row-gap:1px';
gaptest.innerHTML='<i></i><i></i>';document.body.appendChild(gaptest);
if(!gaptest.scrollHeight)document.body.classList.add('flex-old');
gaptest.remove();
render();
deep(location.search);
if(!offline){
 fetch('/api/config').then(r=>r.json()).then(data=>{waitlist=data.waitlistEnabled===true;if(drawer.open&&$('.orders'))cart(true)}).catch(()=>{});
}


