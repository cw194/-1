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
const shadeName=(cat,nm)=>t(...shades[cat][nm].slice(1));
const products = {
 match:{name:'The Match',price:55,image:'block',second:'hand',gallery:['hand','tone','twist','matchset'],desc:['Cheek Balm + Pocket Lip mit Clip','Cheek Balm + Pocket Lip with clip'],copy:['Dein Rouge und dein Lippenbalsam schließen bündig zu einem Oval. Wähle beide Farben. Der abnehmbare Clip für die Brusttasche ist dabei.','A cream blush and a tinted lip balm that click together. Choose a shade for each. The detachable pocket clip is included.']},
 cheek:{name:'Cheek Balm',price:30,image:'stills',second:'poplin',gallery:['stills','tone','poplin','suede','velvet'],desc:['Creme-Rouge · 3 Farben','Cream blush · 3 shades'],copy:['Eine runde Kuppe für einen Hauch Farbe. Direkt auf die Wangen tupfen und mit den Fingerspitzen nach außen verblenden.','A domed cream blush for a soft wash of colour. Dab onto cheeks and blend outwards with your fingertips.']},
 lip:{name:'Pocket Lip',price:32,image:'stills',second:'satin',gallery:['stills','tone','lips','satin','velvet'],desc:['Getönter Lippenbalsam · 4 Farben','Tinted lip balm · 4 shades'],copy:['Mit der schrägen Spitze die Lippen nachziehen. Einmal für einen Hauch Farbe, ein zweites Mal für mehr Intensität.','Trace your lips with the angled tip. One swipe for a tint. Another for a stronger shade.']},
 fold:{name:'Fold Duo',price:49,image:'ice',second:'look',gallery:['empty','look','ice'],desc:['Leder-Sleeve · Ice','Leather sleeve · Ice'],copy:['Eisblaues Nappaleder mit poliertem Klappring. Die diagonale Falte umschließt dein geschlossenes Duo. Der Sleeve wird leer geliefert.','Ice blue nappa leather with a polished hinged ring. The diagonal fold holds your closed duo. Sleeve only, makeup sold separately.']},
 foldset:{name:'The Fold Set',price:99,image:'gift',second:'look',gallery:['gift','tone','ice','look'],desc:['The Match + Fold Duo in Ice','The Match + Fold Duo in Ice'],copy:['Dein komplettes Match mit Clip und dem eisblauen Sleeve. Häng es an den Henkel oder trag das Duo mit dem Clip am Blazer.','Your complete Match with a clip and an ice blue sleeve. Wear it on the handle of your bag or clip the duo to a blazer pocket.']}
};
const isDuo=id=>['match','foldset'].includes(id);
function makeItem(id,cheek,lip,qty=1) {
  return {id,cheek:isDuo(id)||id==='cheek'?cheek:null,lip:isDuo(id)||id==='lip'?lip:null,quantity:qty};
}
const valid=(s,name)=>Object.prototype.hasOwnProperty.call(shades[s],name);
const okItem=x=>x&&Object.prototype.hasOwnProperty.call(products,x.id)&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=99&&(!(isDuo(x.id)||x.id==='cheek')||valid('cheek',x.cheek))&&(!(isDuo(x.id)||x.id==='lip')||valid('lip',x.lip));
let stored = local.read('bag',[]);
let bag=Array.isArray(stored)?stored.filter(okItem).map(s=>makeItem(s.id,s.cheek,s.lip,s.quantity)):[];
const totalQty=()=>bag.reduce((sum,i)=>sum+i.quantity,0);
const totalPrice=()=>bag.reduce((sum,i)=>sum+i.quantity*products[i.id].price,0);
const choice={id:'match',cheek:'Poplin',lip:'Satin',pic:0,edit:-1};
let slide=0,mode='',filter='all',campaign=0;
function header(){
 $('#header').innerHTML=`<nav class="major" aria-label="${t('Hauptmenü','Main menu')}">
 <button class="shop-toggle" data-act="shop" aria-expanded="false" aria-controls="shoplist">Shop ${icon('down',14)}</button>
 <button data-act="open:match">The Match</button>
 <a href="#campaign">${t('Kampagne','Campaign')}</a>
 </nav><div class="minor">${small('menu','menu',t('Menü','Menu'))}${small('search','search',t('Suchen','Search'))}</div>
 ${mark()}<nav class="utilities" aria-label="${t('Optionen','Options')}">
 <button class="lang" data-act="language" aria-label="${t('Switch to English','Auf Deutsch umstellen')}">${en?'EN':'DE'} <span>/</span> € ${icon('down',13)}</button>
 ${small('search','search',t('Suche','Search'),'desktop')}
 <button class="bag" data-act="bag">${icon('bag',22)}<span class="desktop">${t('Tasche','Bag')}</span><span class="count">(${totalQty()})</span></button>
 </nav><div id="shoplist" hidden></div>`;
}
const slides=()=>[
 {img:'caro',mini:'Caro Daur × +1',head:'The Match',body:t('Dein Cheek Balm und Pocket Lip.','Your Cheek Balm and Pocket Lip.')+'<br>'+t('Zwei Farben, die zusammenklicken.','Two shades that click into place.'),cta:t('Duo zusammenstellen','Build your duo'),action:'open:match',alt:t('KI-Kampagnenmotiv von Caro Daur mit dem Look aus Poplin und Satin','AI campaign image of Caro Daur wearing Poplin and Satin')},
 {img:'look',mini:'Fold Duo   /   Ice',head:'Wear it out',body:t('Dein Duo im eisblauen Leder-Sleeve.','Your duo in ice blue leather.')+'<br>'+t('Mit einem Klick an deiner Tasche.','One click onto your bag.'),cta:t('Fold Set entdecken','Explore the Fold Set'),action:'open:foldset',alt:t('Fold Duo in Ice am schwarzen Taschenhenkel','Fold Duo in Ice on a black bag')},
 {img:'after',mini:t('Die Kampagne','The campaign'),head:'Your +1',body:t('Wir wollten nur bis zehn bleiben.','We said we’d leave by ten.')+'<br>'+t('Dann wurde es 01:43 Uhr.','Then it was 1:43 am.'),cta:t('Zur Kampagne','View campaign'),action:'goto:campaign',alt:t('Zwei Freundinnen im Blitzlicht','Two friends on a night out')}
];
function hero(){
 const a=slides()[slide],h=$('.hero');
 h.dataset.slide=slide;
 h.innerHTML=`${img(a.img,a.alt,'stage',true)}<div class="hero-copy"><span class="micro">${a.mini}</span><h1>${a.head}</h1><p>${a.body}</p>${button(a.action,a.cta)}</div>
 <div class="slide-count"><span>0${slide+1}</span><div class="gauge"><i style="--step:${slide}"></i></div><span>03</span></div>
 <div class="slide-arrows">${small('slide:-1','left',t('Vorheriges Motiv','Previous slide'),'round')}${small('slide:1','right',t('Nächstes Motiv','Next slide'),'round')}</div>`;
}
const frame=(id,photo,cls='',a='',priority=false)=>`<span class="frame f-${photo} item-${id} ${cls}">${img(photo,a,'',priority)}</span>`;
function tile(id) {
 const p=products[id], caption=t(...p.desc);
 return `<article class="card">
   <button class="tile" data-act="open:${id}" aria-label="${p.name} · ${money(p.price)}">
    ${frame(id,p.image,'base',p.name)}${frame(id,p.second,'hover') }
    ${isDuo(id)?`<span class="label">${t('Set','Set')} &nbsp; / &nbsp; ${t('inkl. Clip','incl. clip')}</span>`:''}
    <span class="quick">${icon('add',19)}</span>
   </button>
   <div class="cardname"><button data-act="open:${id}">${p.name}</button><span>${money(p.price)}</span></div>
   <p>${caption}</p>
   <div class="dots">${shades[id]?Object.entries(shades[id]).map(([s,c])=>`<button data-act="color:${id}:${s}" aria-label="${p.name} ${s}" title="${s}" style="--c:${c[0]}"></button>`).join(''):''}</div>
 </article>`;
}
function collection(){
 const tabs=[['all',t('Alle','All')],['makeup','Make-up'],['sets','Sets'],['acc',t('Accessoires','Accessories')]];
 const list={all:['match','cheek','lip','fold'],makeup:['cheek','lip'],sets:['match','foldset'],acc:['fold']};
 $('#collection').innerHTML=`<div class="section-top"><h2>${t('Die Kollektion','The collection')}</h2><nav class="tabs">${tabs.map(([a,b])=>`<button data-act="filter:${a}" aria-pressed="${filter===a}">${b}</button>`).join('')}</nav></div>
 <div class="grid">${list[filter].map(tile).join('')}</div>
 ${filter==='acc'?`<p class="note">${t('Der abnehmbare Clip für die Brusttasche liegt beiden Sets bei.','The removable pocket clip is included in both sets.')} <button class="underline" data-act="filter:sets">${t('Sets ansehen','See sets')}</button></p>`:''}`;
}
function scene(){
 $('#store').innerHTML=`<section class="hero" id="home" aria-roledescription="Carousel" aria-label="${t('Kampagnen','Campaigns')}"></section>
 <section id="collection"></section>
 <section class="edit split" id="duo">
  <div class="photo">${img('hand',t('Das Duo locker in der Hand','The duo in one hand'))}</div>
  <div class="storycopy"><div class="micro">01 &nbsp; / &nbsp; The Match</div><h2>Better<br><em>together.</em></h2>
  <p>${t('Das Plus gehört auf die Wangen. Die Eins auf die Lippen. Zusammen werden sie zum Duo für deine Tasche. Ist eine Hälfte leer, kaufst du nur diesen Stick nach.','The plus goes on your cheeks. The one goes on your lips. Click them together and take them anywhere. When one runs out, simply replace that stick.')}</p>
  ${button('open:match',t('Mein Match finden','Find my Match'),'linebtn')}</div>
 </section>
 <section class="lookbook" id="looks"><div class="section-top"><h2>${t('Drei Looks zum Start','Three looks to try')}</h2><button class="linebtn" data-act="open:match">${t('Alle 12 Kombinationen','All 12 combinations')} ${icon('right',20)}</button></div><div class="lookgrid">
 ${looks.map(([l,r],n)=>`<button class="look" data-act="look:${n}"><span class="portrait">${img(['satin','suede','velvet'][n],l+' × '+r)}<span class="pairdot" style="--a:${shades.cheek[l][0]};--b:${shades.lip[r][0]}"></span></span><span class="look-title">${l} × ${r} ${icon('right')}</span><span class="text">${[t('Kühles Rosé und Kirschrot','Cool rose and cherry red'),t('Terrakotta und warmes Braunrot','Terracotta and warm chestnut'),t('Tiefe Beere und Pflaume','Deep berry and dark plum')][n]}</span></button>`).join('')}
 </div></section>
 <section class="wear split" id="fold"><div class="photo">${img('look',t('Eisblaues Leder an einer schwarzen Tasche','Ice blue leather on a black bag'))}</div><div class="foldbox">${img('ice','Fold Duo · Ice')}<div><div class="micro">02 &nbsp; / &nbsp; Fold Duo</div><h2>Wear your +1.</h2><p>${t('Eisblaues Nappaleder, ein silberfarbener Ring und deine zwei Farben.','Ice blue nappa, a silver-tone ring and your two shades.')}</p>${button('open:foldset',t('Das Fold Set','The Fold Set')+' · '+money(99))}<button class="underline" data-act="open:fold">${t('Nur der Sleeve','Sleeve only')} · ${money(49)}</button></div></div></section>
 <section class="campaign" id="campaign"></section>`;
 hero();collection();campaignSection();
}
function campaignSection(){
 const scenes=[
  ['night','21:12',t('„Nur bis zehn.“','“Just until ten.”'),t('Zwei Freundinnen, eine Einladung. Die Lippen in Satin, das Rouge in Poplin. Am Henkel der Tasche schwingt das +1.','Two friends, one invitation. Satin on the lips, Poplin on the cheeks. A +1 swinging from the handle of a bag.')],
  ['dance','23:36',t('Hände frei.','Hands free.'),t('Die Tasche bleibt am Tisch. Das Match zieht mit dem Clip an die Brusttasche ihres Tanzpartners.','The bag stays at the table. The Match clips onto her dance partner’s blazer.')],
  ['after','01:43',t('„Noch einen Song.“','“One more song.”'),t('Längst nach zehn. Ein letzter Blick in den Spiegel, ein Hauch Farbe und zurück zu der Person, mit der man immer länger bleibt.','Long past ten. One last look in the mirror, a touch of colour, and back to the person you always stay out late with.')]
 ];
 const [photo,time,title,copy]=scenes[campaign];
 $('#campaign').innerHTML=`<div class="campaign-copy"><div class="micro">${t('Die Kampagne','Campaign')} &nbsp;·&nbsp; ${time}</div><h2>${title}</h2><p>${copy}</p>
 ${button('look:0',t('Den Look ansehen','Explore the look'),'linebtn')}
 <div class="counter">${small('story:-1','left',t('Zurück','Previous'),'round')} ${scenes.map(([x,tm],i)=>`<button class="time" data-act="time:${i}" aria-pressed="${campaign===i}">${tm}</button>`).join('')} ${small('story:1','right',t('Weiter','Next'),'round')}</div></div>
 <div class="photo">${img(photo,title,'still')}<span class="caption">${t('KI-Kampagnenmotiv','AI campaign image')}</span></div>`;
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
 list.innerHTML=`<nav><div><span class="micro">Drop 01</span><button data-act="category:all">${t('Alle Produkte','All products')}</button><button data-act="category:sets">Sets</button><button data-act="goto:looks">${t('Looks ansehen','See the looks')}</button></div>
 ${Object.entries(products).map(([id,p])=>`<button data-act="open:${id}">${frame(id,p.image)}${p.name}</button>`).join('')}</nav>`;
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
 const opts=[['category:all','Shop'],['open:match','The Match'],['open:foldset','The Fold Set'],['category:makeup','Make-up'],['goto:fold',t('Accessoires','Accessories')],['goto:campaign',t('Kampagne','Campaign')],['info',t('Fragen & Antworten','FAQ')],['language',en?'Deutsch / €':'English / €']];
 show('side menu',opts.map(([a,b])=>button(a,b,'menurow')).join('')+'<a class="menurow" data-guide href="/konzept">Brand Guide '+icon('external')+'</a>',t('Menü','Menu'));
}
function search(){
 show('side',`<input type="search" class="search" maxlength="60" placeholder="${t('Produkt oder Farbton suchen','Search by product or shade')}" aria-label="${t('Suchbegriff','Search term')}"><div id="results"></div>`,t('Suche','Search'));
 const input=$('.search');
 input.oninput=()=>{
 const q=input.value.trim().toLowerCase();
 const found=Object.entries(products).filter(([id,p])=>{
  const list=isDuo(id)?['cheek','lip']:[id];
  const colors=list.flatMap(k=>Object.entries(shades[k]||{}).flatMap(([s,l])=>[s,...l]));
  const tags={match:'duo rouge blush wangen lippen set',cheek:'rouge blush wangen',lip:'lippenstift lippenpflege',fold:'tasche hülle accessory',foldset:'tasche hülle sleeve cheek lip duo rouge blush leder'}[id];
  return (p.name+' '+p.desc.join(' ')+' '+tags+' '+colors.join(' ')).toLowerCase().includes(q);
 });
 $('#results').innerHTML=found.map(([id,p])=>`<button class="result" data-act="searchpick:${id}">${frame(id,p.image)}<span>${p.name}<small>${t(...p.desc)}</small></span><span>${money(p.price)}</span></button>`).join('')||`<p class="note">${t('Nichts gefunden. Probiere „Satin“ oder „Fold“.','Nothing found. Try “Satin” or “Fold”.')}</p>`;
 };input.oninput();input.focus();
}
function colorRow(cat){
 return `<fieldset class="colorrow"><legend>${products[cat].name} <span>${choice[cat]} · ${shadeName(cat,choice[cat])}</span></legend>
 <div>${Object.entries(shades[cat]).map(([s,c])=>`<button data-act="shade:${cat}:${s}" aria-pressed="${choice[cat]===s}" aria-label="${products[cat].name} ${s}" style="--c:${c[0]}"><i></i>${s}</button>`).join('')}</div></fieldset>`;
}
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function pick(id,c=null,l=null,edit=-1){
 if(!own(products,id))return;
 Object.assign(choice,{id,cheek:valid('cheek',c)?c:'Poplin',lip:valid('lip',l)?l:'Satin',pic:products[id].gallery.includes('tone')&&((c&&c!=='Poplin')||(l&&l!=='Satin'))?1:0,edit});
 detail();
}
function shadePreview(cat){
 const name=choice[cat],x={cheek:{Poplin:18.1,Suede:39.5,Velvet:82.6},lip:{Poplin:22.3,Suede:40.8,Satin:59.3,Velvet:77.7}};
 const image=cat==='cheek'?'rouge':'lips';
 return `<div class="shadepic ${cat}"><div class="swatchbar" style="--offset:${50-x[cat][name]*5.85}%">${img(image,products[cat].name+' · '+name,'',true)}</div><span class="shade-caption">${products[cat].name}<strong>${name}</strong></span></div>`;
}
function toneSlide(id){
 return '<div class="tone-slide">'+(isDuo(id)?shadePreview('cheek')+shadePreview('lip'):shadePreview(id))+'</div>';
}
function gallery(){
 const {id,pic}=choice,p=products[id], src=p.gallery[pic];
 return `<div class="gallery">
  ${src==='tone'?toneSlide(id):frame(id,src,'big',p.name,true)}
  <div class="gal-arrows">${small('pic:-1','prev',t('Vorheriges Foto','Previous photo'),'round',17)}${small('pic:1','next',t('Nächstes Foto','Next photo'),'round',17)}</div>
  <div class="pips">${p.gallery.map((im,i)=>`<button data-act="image:${i}" aria-pressed="${pic===i}" aria-label="${t('Foto','Photo')} ${i+1}"><i></i></button>`).join('')}</div>
 </div>`;
}
function detail(keep=false){
 const {id,cheek,lip,edit}=choice, p=products[id];
 const duo=isDuo(id),withFold=id==='foldset';
 const preview=duo?`<div class="chosen"><span style="--a:${shades.cheek[cheek][0]};--b:${shades.lip[lip][0]}" class="pairdot"></span><span>${cheek} × ${lip}</span></div>`:'';
 show('product',`${xButton()}${gallery()}<div class="panel-info">
  <div class="micro">+1 Beauty &nbsp; / &nbsp; Drop 01</div>
  <div class="product-title"><h2 id="panelTitle">${p.name}</h2><span>${money(p.price)}</span></div>
  <p class="copy">${t(...p.copy)}</p>
  ${duo?`<div class="saving">${money(withFold?12:7)} ${t('Preisvorteil gegenüber dem Einzelkauf','less than buying separately')}</div>`:''}
  ${duo||id==='cheek'?colorRow('cheek'):''}${duo||id==='lip'?colorRow('lip'):''}
  ${duo?`<button class="upgrade" data-act="upgrade" aria-pressed="${withFold}">${img('ice','Ice')}<span>${t('Mit Fold Duo in Ice','Add Fold Duo in Ice')}<small>${withFold?t('Im Set enthalten','Included in this set'):'+'+money(44)}</small></span><span class="check">${withFold?icon('check',16):''}</span></button>`:''}
  ${id==='fold'?`<p class="copy">${t('Eine Größe für beide geschlossenen Sticks. Ohne Clip tragen.','Fits two closed sticks. Remove the clip before use.')}</p>`:''}
  <div class="product-actions">
  <button class="primary" data-act="add">${edit<0?t('In die Tasche','Add to bag'):t('Auswahl übernehmen','Update selection')}<span>${money(p.price*(edit<0?1:bag[edit].quantity))}</span></button>
  ${edit>=0?`<button data-act="bag" class="underline">${t('Zurück zur Tasche','Back to bag')}</button>`:''}
  </div>
  ${duo?`<div class="chosenrow">${preview}<button class="share" data-act="share">${icon('share',17)} ${t('Look teilen','Share look')}</button></div>`:button(id==='fold'?'open:foldset':'asduo',id==='fold'?t('Komplettes Set für 99 €','Full set for €99'):t('Zum Duo für 55 € ergänzen','Make it a duo for €55'),'linebtn')}
  <div class="fineprint">${t('Vorschau · Preise und Farben sind Entwürfe. Noch kein Verkauf.','Preview · Colours and prices are indicative. Not yet for sale.')}</div></div>`,null,keep);
}
function refreshBag(){local.write('bag',bag);$('.count').textContent='('+totalQty()+')'}
function add(){
 const {id,cheek,lip,edit}=choice;
 const entry=makeItem(id,cheek,lip,edit<0?1:bag[edit].quantity);
 const twin=bag.find((v,i)=>i!==edit&&v.id===entry.id&&v.cheek===entry.cheek&&v.lip===entry.lip);
 if(twin){twin.quantity=Math.min(99,twin.quantity+entry.quantity);if(edit>=0)bag.splice(edit,1)}
 else if(edit>=0)bag[edit]=entry;
 else bag.push(entry);
 refreshBag();cart()
}
const colors=i=>[i.cheek?'Cheek Balm · '+i.cheek:'',i.lip?'Pocket Lip · '+i.lip:'',isDuo(i.id)?t('Clip inklusive','Clip included'):'',['foldset','fold'].includes(i.id)?'Fold Duo · Ice':''].filter(Boolean);
function cart(keep=false){
 const title=t('Deine Tasche','Your bag')+' ('+totalQty()+')';
 if(!bag.length) return show('side',`<div class="empty">${img('hand','The Match')}<p>${t('Deine Tasche ist noch leer.','Your bag is empty.')}</p>${button('category:all',t('Kollektion entdecken','Discover the collection'))}</div>`,title);
 const rows=bag.map((item,k)=>{
 const p=products[item.id];
 return `<article class="order-item">${frame(item.id,p.image,'thumb',p.name)}
  <div class="order-info"><div class="order-name"><span>${p.name}</span>${money(p.price*item.quantity)}</div>
  <p>${colors(item).join('<br>')}</p><div class="controls"><div class="stepper">
  ${small('minus:'+k,'minus',t('Menge reduzieren','Decrease quantity'),'',14)}<span>${item.quantity}</span>${small('plus:'+k,'add',t('Menge erhöhen','Increase quantity'),'',14)}</div>
  ${item.id!=='fold'?`<button class="underline" data-act="change:${k}">${t('Ändern','Edit')}</button>`:''}
  <button class="underline" data-act="remove:${k}">${t('Entfernen','Remove')}</button></div></div></article>`
 }).join('');
 const upgradeAt=bag.findIndex(v=>v.id==='match');
 const options=waitlist?button('signup',t('Zum Launch vormerken','Join the waitlist')):button('download',t('Auswahl herunterladen','Download selection'));
 show('side',`<div class="orders">${rows}</div>
 ${upgradeAt>-1?`<button class="upgrade" data-act="foldadd:${upgradeAt}">${img('ice','Fold Duo')}<span>${t('Mit Sleeve zum Fold Set','Upgrade to the Fold Set')}<small>+${money(44)} ${t('pro Duo','per duo')}</small></span>${icon('add',18)}</button>`:''}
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
 const {id,cheek,lip}=choice;
 const text='+1 · '+products[id].name+' — Cheek Balm '+cheek+' × Pocket Lip '+lip;
 const link=offline?'':location.origin+'/?'+new URLSearchParams({product:id,cheek,lip});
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
  [t('Kann ich die Sticks einzeln nachkaufen?','Can I replace just one stick?'),t('Ja. Beide Sticks sind eigenständige Produkte mit eigener Kappe. Wenn einer leer ist, tauschst du nur diesen Stick aus. Den Sleeve behältst du.','Yes. Each stick is complete and has its own cap. Replace the finished stick and keep the sleeve.')],
  [t('Wie trage ich das Duo?','How do I wear the duo?'),t('Mit dem Clip an der Brusttasche oder ohne Clip im Fold Duo. Der Sleeve aus Nappaleder wird über beide geschlossenen Sticks geschoben und mit dem Ring am Taschenhenkel befestigt.','Clip it to a breast pocket, or remove the clip and slide both closed sticks into the Fold Duo. Fasten the ring to your bag handle.')],
  [t('Kann ich bereits bestellen?','Can I order now?'),t('Dies ist die Vorschau auf die erste Kollektion. Du kannst dein Set konfigurieren und die Auswahl speichern. Farben und Preise sind vorläufig.','This is a preview of the first collection. Build your set and save your selection. Shades and prices are provisional.')]];
 if(key==='info')show('side',faq.map(([q,a])=>`<details><summary>${q} ${icon('add',18)}</summary><p>${a}</p></details>`).join(''),t('Fragen & Antworten','FAQ'));
 if(key==='privacy')show('side',`<p>${t('Deine Tasche und deine Sprache werden in diesem Browser gespeichert. Du kannst beides hier löschen.','Your bag and language are stored in this browser. You can erase both here.')}</p>
 <p>${waitlist?t('Bei der Anmeldung speichern wir die E-Mail-Adresse, den Zeitpunkt, die Einwilligung und deine erste Auswahl für die einmalige Launch-Benachrichtigung.','When you sign up we store your email, timestamp, consent and first selection for the one-time launch notification.'):t('Die Gästeliste ist in dieser Vorschau deaktiviert. Es gibt keinen Bezahlvorgang.','Sign-ups are off in this preview. It does not accept payments.')}</p>
 <p>${t('Alle Bilder und Schriften werden mit der Website ausgeliefert. Die Vorschau enthält keine Analyse- oder Werbe-Tracker.','All images and fonts are included with the site. This preview uses no advertising or analytics trackers.')}</p>
 ${button('erase',t('Lokale Auswahl löschen','Clear local data'),'linebtn')}${waitlist?button('signup',t('Zur Gästeliste','Guest list')):''}`,t('Datenschutz','Privacy'));
 if(key==='about')show('side',`<div class="aboutpic">${img('night',t('KI-Kampagne mit Caro Daur','AI campaign with Caro Daur'))}</div><h3>Who’s your +1?</h3>
 <p>${t('Eine Einladung mit Begleitung. Wer ist die erste Person, der du den Screenshot schickst? +1 ist das Make-up für diese Abende. Zwei Sticks, die einzeln funktionieren und zusammen unseren Namen tragen.','An invitation for two. Who gets the screenshot first? +1 is makeup for those nights. Two sticks that work apart and spell our name together.')}</p><p>${t('Die Kampagnenmotive mit Caro Daur sind KI-generierte Entwürfe. Die Produktbilder zeigen Designstudien.','The Caro Daur campaign images are AI-generated concepts. Product images show design studies.')}</p>${button('goto:campaign',t('Zur Kampagne','Explore campaign'))}`,t('Über +1','About +1'));
}
function goTo(anchor){exit();requestAnimationFrame(()=>document.getElementById(anchor)?.scrollIntoView())}
function deep(q){
 const p=new URLSearchParams(q);
 if(own(products,p.get('product')))pick(p.get('product'),p.get('cheek'),p.get('lip'));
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
    pick(x,find('cheek'),find('lip'));break;
  }
  case 'slide':slide=(slide+k+3)%3;hero();break;
  case 'story':case 'time':campaign=a==='time'?k:(campaign+k+3)%3;campaignSection();break;
  case 'language':exit();en=!en;local.write('language',en?'en':'de');render();break;
  case 'category':case 'filter':filter=x;collection();if(a==='category')goTo('collection');break;
  case 'goto':goTo(x);break;
  case 'color':pick(x,x==='cheek'?y:null,x==='lip'?y:null);break;
  case 'open':pick(x);break;
  case 'look':pick('match',...looks[k]);break;
  case 'pic':case 'image':{
   const n=products[choice.id].gallery.length;
   choice.pic=a==='image'?k:(choice.pic+k+n)%n;
   $('.gallery').outerHTML=gallery();break;
  }
  case 'asduo':choice.id='match';choice.pic=0;detail();break;
  case 'upgrade':choice.id=choice.id==='match'?'foldset':'match';choice.pic=0;detail(true);break;
  case 'shade':{
    choice[x]=y;
    choice.pic=products[choice.id].gallery.indexOf('tone');
    if(choice.pic<0)choice.pic=0;
    detail(true);break;
  }
  case 'add':add();break;
  case 'bag':cart();break;
  case 'change':pick(bag[k].id,bag[k].cheek,bag[k].lip,k);break;
  case 'remove':bag.splice(k,1);refreshBag();cart(true);break;
  case 'minus':case 'plus':bag[k].quantity=Math.min(99,bag[k].quantity+(a==='plus'?1:-1));if(!bag[k].quantity)bag.splice(k,1);refreshBag();cart(true);break;
  case 'foldadd':pick('foldset',bag[k].cheek,bag[k].lip,k);add();break;
  case 'share':share(trigger);break;
  case 'download':download();break;
  case 'signup':signup();break;
  case 'erase':try{localStorage.removeItem('plusone-bag');localStorage.removeItem('plusone-language')}catch{}bag=[];en=false;exit();render();break;
  case 'info':case 'about':case 'privacy':info(a);break;
 }
 
 if(trigger&&!trigger.isConnected&&trigger.tagName==='BUTTON'&&['pic','shade','filter','time','slide','story','image','upgrade','plus','minus'].includes(a)){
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

