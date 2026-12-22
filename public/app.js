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

shades.shade=shades.bronze;
shades.liner={Rosewood:['#b57169','Rosenholz','Rosy nude'],Cocoa:['#85472f','Warmes Braun','Warm brown'],Plum:['#642437','Dunkle Pflaume','Deep plum']};
shades.finish={
 Ice:['#c7dfef'],Bordeaux:['#5c1829'],Ink:['#1b191a'],Butter:['#f4dea0'],Havana:['linear-gradient(60deg,#220b00,#ac5924 35%,#3b1603 55%,#a45a19 81%,#3e1500)'],
 Rose:['#dfa5a7'],Smoke:['#737179'],Silver:['linear-gradient(45deg,#787a80,#eeeded,#999da3)'],Gold:['linear-gradient(45deg,#b98431,#ffeaba,#bb892c)']
};
const leather=['Ice','Bordeaux','Ink'];
const cheek=Object.keys(shades.cheek),lip=Object.keys(shades.lip),shade=Object.keys(shades.shade),liner=Object.keys(shades.liner);
const makeup=['match','pen','wake','bronze'];
const extras=['claw','fold','tint','cuff','wakesleeve','pensleeve','compact','brush','clip','loop'];
const sets=['wardrobe','fullset','lipset','foldset','bronzeset'];
const products={
 match:{name:'The Match',price:55,image:'block',photos:['peptidepair','hand','twist','pairtones','rouge','peptidetones'],opts:{cheek,lip},sub:['Blush + getönter Peptid-Balm','Blush + tinted peptide balm'],copy:['Ein Tupfer Creme-Blush auf die Wangen, ein Hauch Farbe auf die Lippen. Der getönte Peptid-Balm hat eine runde Kuppe und ein transparentes, glänzendes Finish. Beide Sticks schließen flach aneinander.','A tap of cream blush on the cheeks, a wash of colour on the lips. The rounded peptide balm leaves a sheer, glossy tint. The two sticks click together along the flat edge.'],note:['Immer als Duo. Hüllen und Brusttaschenclip separat.','Always a duo. Sleeves and pocket clip sold separately.'],related:['fold','tint','cuff','clip','lipset']},
 pen:{name:'Lip Pen',price:22,image:'pen',photos:['pencrop','lipset','pensleeve'],opts:{liner},sub:['Konturenstift · 3 Farben','Lip liner · 3 shades'],copy:['Mit der feinen Spitze zuerst den Lippenbogen zeichnen, dann die Mundwinkel verbinden. Die Linie mit dem Finger nach innen verwischen. Darüber den getönten Balm aus The Match tupfen.','Trace the Cupid’s bow with the fine tip and work inwards from the corners. Blur the line with a fingertip and tap the tinted balm from The Match over it.'],note:['Ein Konturenstift in deinem Farbton.','One lip liner in your chosen shade.'],related:['pensleeve','lipset','match']},
 wake:{name:'Wake Me Up Cream',price:42,image:'wake',photos:['wakesleeve','fullset'],sub:['Tagescreme im Pumpspender · 30 ml','Day cream in a mini pump · 30 ml'],copy:['Einmal drücken, mit den Fingerspitzen auf Wangen, Stirn und Kinn verteilen. Kurz einziehen lassen, dann ist die Haut bereit für Sonnenschutz und Make-up.','Press once and smooth the light cream over cheeks, forehead and chin. Let it settle before applying sunscreen and makeup.'],note:['Eisblaue Pumpflasche mit klarer Schutzkappe. Fold Cream ist separat erhältlich.','Ice blue pump bottle with a clear cap. Fold Cream sold separately.'],related:['wakesleeve','fullset']},
 bronze:{name:'Soft Bronze',price:36,image:'bronze',photos:['depth','bronzetones','riviera','bronzeset'],opts:{shade},sub:['Bronzepuder mit Spiegel · 4 Töne','Mirrored bronzer · 4 shades'],copy:['Mit einem weichen Pinsel etwas Puder aufnehmen und über Schläfen und Wangen streichen. Den Spiegel im Deckel brauchst du spätestens, wenn die Lippen wieder Farbe bekommen.','Swirl a soft brush over the pressed powder and sweep it across the temples and cheeks. Keep the mirror handy for a fresh touch of lip colour.'],note:['Eine Spiegeldose in deiner Farbe.','One mirrored compact in your chosen shade.'],related:['brush','compact','bronzeset']},
 fold:{name:'Fold Duo',price:49,image:'duosleeve',photos:['look','empty'],opts:{finish:leather},for:'match',sub:['Nappaleder für The Match','Nappa leather for The Match'],copy:['Die schräge Falte gibt den Blick auf das +1 frei. Das geschlossene Duo gleitet von oben hinein. Der Ring bleibt am Taschenhenkel.','A diagonal fold reveals the +1. Slide the closed duo into the top. The ring stays on the handle of your bag.']},
 tint:{name:'Tint Pocket',price:45,image:'acetate',photos:['block'],opts:{finish:['Rose','Smoke','Havana']},for:'match',sub:['Offene Acetattasche für The Match','Open acetate pocket for The Match'],copy:['Die tiefe, schräge Kante lässt fast die Hälfte des Duos frei. Greif es oben und zieh es mit einer Hand heraus. Durch das Acetat schimmert das zweifarbige Gehäuse.','A low diagonal opening leaves almost half the duo exposed. Grip it at the top and lift it out with one hand. The two colours show through the acetate.']},
 cuff:{name:'Cuff',price:79,image:'cuffpair',photos:['block'],opts:{finish:['Silver','Gold']},for:'match',sub:['Poliertes Metall für The Match','Polished metal for The Match'],copy:['Ein schmales Band schwingt sich um das Duo. Durch den offenen Ausschnitt bleiben die beiden Hälften sichtbar. Wähle zwischen Silberglanz und warmem Goldton.','A slim band curves around the duo. The cutout reveals both halves of the case. Choose a cool silver or a warm gold finish.']},
 wakesleeve:{name:'Fold Cream',price:49,image:'wakesleeve',photos:['wake'],opts:{finish:leather},for:'wake',sub:['Leder für Wake Me Up Cream','Leather for Wake Me Up Cream'],copy:['Das Nappaleder legt sich eng um die kleine Flasche. Die Kante verläuft unterhalb des Pumpkopfs. So kannst du die Kappe abziehen, während die Creme im Sleeve bleibt.','Soft nappa wraps around the little bottle. The fold sits below the pump so you can take the cap off while the cream stays in its sleeve.']},
 pensleeve:{name:'Fold Pen',price:29,image:'pensleeve',photos:['pen'],opts:{finish:leather},for:'pen',sub:['Leder für den Lip Pen','Leather for Lip Pen'],copy:['Der schlanke Köcher hängt am silberfarbenen Ring. Schiebe deinen Lip Pen mit aufgesetzter Kappe hinein.','A slim leather sheath suspended from a silver-tone ring. Slide in your Lip Pen with its cap on.']},
 compact:{name:'Fold Compact',price:59,image:'compactsleeve',photos:['day','bronze'],opts:{finish:[...leather,'Butter']},for:'bronze',sub:['Leder für Soft Bronze','Leather for Soft Bronze'],copy:['Eine runde Tasche für die Spiegeldose. Die Falte ist an einer Seite tiefer, damit du das Compact mit zwei Fingern herausnehmen kannst.','A round pouch for the mirrored compact. The fold dips on one side so you can remove it with two fingers.']},
 claw:{name:'The Claw',price:39,image:'claw',photos:['clawhair','clawbag'],opts:{finish:['Havana','Ice','Bordeaux']},sub:['Haarklammer aus Acetat · 3 Farben','Acetate hair claw · 3 colours'],copy:['Zwei Bänder aus Acetat kreuzen sich zu einem geschwungenen Plus. Im Zentrum sitzt ein kleiner silberner Pin. Zum Hochstecken löst du die Klammer von der Lederlasche am Taschenhenkel.','Two curved acetate ribbons cross to form a plus, with a tiny silver pin at the centre. Slip the claw off the leather loop on your bag when you want to put your hair up.'],note:['Eine Haarklammer mit abnehmbarer schwarzer Lederschlaufe und Ring.','One hair claw with a detachable black leather strap and ring.'],related:['tint','fold']},
 clip:{name:'The Clip',price:16,image:'clip',photos:['dance'],for:'match',sub:['Brusttaschenclip für The Match','Pocket clip for The Match'],copy:['Der silberfarbene Clip sitzt auf der Rückseite des geschlossenen Duos. So trägst du es an der Brusttasche deines Blazers.','The silver-tone clip fits onto the back of your closed duo. Slip it onto the breast pocket of your blazer.'],note:['Nur der Clip. Separat erhältlich, in keinem Set enthalten.','Clip only. Sold separately and never bundled.'],related:['match','loop']},
 loop:{name:'The Loop',price:24,image:'loop',photos:['carry'],for:'match',sub:['Lederschlaufe für The Clip','Leather loop for The Clip'],copy:['Lege die bordeauxrote Lederschlaufe um den Henkel und befestige den Clip des Duos am schmalen Metallsteg.','Wrap the burgundy leather loop around your bag handle and secure the duo’s clip to the narrow bar.'],note:['Nur die Lederschlaufe. Du benötigst The Clip zusätzlich.','Leather loop only. Requires The Clip, sold separately.'],related:['clip','match']},
 brush:{name:'Pocket Brush',price:24,image:'brush',photos:['brushopen','bronzeset'],for:'bronze',sub:['Pinsel mit Kappe und Metall-Sleeve','Capped brush with metal sleeve'],copy:['Ein Band aus poliertem Metall schwingt sich um den bordeauxroten Griff. Die runde Pinselspitze verteilt Soft Bronze auf den Wangen. Danach schließt die Kappe bündig über den Borsten.','A sweep of polished metal curves around the burgundy handle. Brush Soft Bronze onto your cheeks with the domed tip, then slip the cap back on to cover the bristles completely.'],note:['Inklusive Schutzkappe und silberfarbenem Metall-Sleeve.','Includes a protective cap and a silver-tone metal sleeve.'],related:['bronze','bronzeset']},
 lipset:{name:'The Lip Set',price:69,image:'lipset',parts:['match','pen'],opts:{cheek,lip,liner},sub:['The Match + Lip Pen','The Match + Lip Pen'],copy:['Die Kontur in Cocoa, darüber ein Hauch Satin? Stell deine Lippenkombination zusammen und wähle den Blush dazu.','A Cocoa outline with a wash of Satin? Pair your liner and balm, then pick the blush to go with them.']},
 foldset:{name:'The Fold Set',price:99,image:'foldset',parts:['match','fold'],opts:{cheek,lip,finish:leather},sub:['The Match + Fold Duo','The Match + Fold Duo'],copy:['Wähle die beiden Farben deines Duos und den Leder-Sleeve für die Tasche.','Pick the shades for your duo and a leather sleeve to carry them.']},
 bronzeset:{name:'The Bronze Set',price:55,image:'bronzeset',parts:['bronze','brush'],opts:{shade},sub:['Soft Bronze + Pocket Brush','Soft Bronze + Pocket Brush'],copy:['Soft Bronze in deinem Ton und die geschlossene Pocket Brush mit Metall-Sleeve.','Your shade of Soft Bronze and the capped Pocket Brush in its metal sleeve.']},
 fullset:{name:'The Full Set',price:139,image:'fullset',parts:makeup,opts:{cheek,lip,liner,shade},sub:['Alle vier Beauty-Produkte','All four beauty products'],copy:['Tagespflege, das Duo für Wangen und Lippen, ein feiner Konturenstift und Bronzer mit Spiegel. Vier Produkte für deinen Look.','Day cream, the duo for cheeks and lips, a precise lip liner and a bronzer with mirror. Four products for your look.']},
 wardrobe:{name:'The Wardrobe',price:319,image:'wardrobe',parts:[...makeup,'fold','pensleeve','wakesleeve','compact','brush'],opts:{cheek,lip,liner,shade,finish:leather},sub:['Vier Lederhüllen und ein Metall-Sleeve','Four leather sleeves and one metal sleeve'],copy:['Vier Beauty-Produkte in passenden Lederhüllen und die Pocket Brush im silberfarbenen Metall-Sleeve. Du wählst die Make-up-Töne und eine Lederfarbe für alle vier Hüllen.','Four beauty essentials in matching leather sleeves, plus the capped Pocket Brush in its silver-tone metal sleeve. Pick your shades and one leather colour for all four sleeves.']}
};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const valueFor=(id,k,value)=>products[id].opts?.[k]?.find(v=>v.toLowerCase()===String(value).toLowerCase());
const defaults={cheek:'Poplin',lip:'Satin',shade:'Medium',liner:'Rosewood',finish:'Ice'};
const members=id=>products[id].parts||[id];
const sumParts=id=>members(id).reduce((sum,i)=>sum+products[i].price,0);
const fieldLabel=(k,id)=>({cheek:'Cheek Blush',lip:'Tinted Peptide Lip Balm',liner:'Lip Pen',shade:'Soft Bronze',finish:id==='wardrobe'?t('Alle vier Lederhüllen','All four leather sleeves'):id==='foldset'?'Fold Duo':t('Farbe','Colour')})[k];
const fields=id=>Object.keys(products[id].opts||{});
function initial(id,source={}){
 const row={id};
 for(const k of fields(id))row[k]=valueFor(id,k,source[k])||valueFor(id,k,defaults[k])||products[id].opts[k][0];
 return row;
}
const lineItem=(row,quantity=1)=>({...initial(row.id,row),quantity});
const same=(a,b)=>a.id===b.id&&fields(b.id).every(k=>a[k]===b[k]);
const okItem=x=>x&&own(products,x.id)&&Number.isInteger(x.quantity)&&x.quantity>0&&x.quantity<=99&&fields(x.id).every(k=>valueFor(x.id,k,x[k])||k==='finish'&&!x[k]&&['foldset','fold','cuff','compact'].includes(x.id));
const stored=local.read('bag',[]);
let bag=Array.isArray(stored)?stored.filter(okItem).map(s=>lineItem({...s,finish:s.finish||(s.id==='compact'?'Butter':undefined)},s.quantity)):[];
const totalQty=()=>bag.reduce((sum,i)=>sum+i.quantity,0);
const totalPrice=()=>bag.reduce((sum,i)=>sum+i.quantity*products[i.id].price,0);
let choice,edit=-1,pic=0,mode='',campaign=0,filter='all';
const selected={};
for(const id of Object.keys(products))selected[id]=initial(id);
selected.fold.finish='Ice';selected.wakesleeve.finish='Bordeaux';selected.pensleeve.finish='Ink';selected.compact.finish='Ice';selected.claw.finish='Havana';
const goBtn=(act,title)=>button(act,title,'textlink');
const swatch=(key,val)=>`<i aria-hidden="true" style="--tone:${shades[key][val][0]}"></i>`;

const photolabels={
 dressing:['Caro Daur legt vor dem Spiegel einen Ohrring an','Caro Daur putting on an earring at the mirror'],
 taxi:['Caro Daur lacht auf der Rückbank eines Taxis','Caro Daur laughing in the back of a cab'],
 wake:['Eisblaue Pumpflasche mit durchsichtiger Schutzkappe','Ice blue pump bottle with clear cap'],
 brush:['Geschlossene Pocket Brush mit geschwungenem Metall-Sleeve','Capped Pocket Brush with its curved metal sleeve'],
 brushopen:['Geöffneter Puderpinsel mit Schutzkappe daneben','Open powder brush with cap alongside'],
 clawhair:['The Claw im Haar','The Claw in the hair'],clawbag:['The Claw als Taschenanhänger','The Claw as a bag charm'],
 look:['Fold Duo in Ice an einer Tasche','Fold Duo in Ice on a bag'],night:['Caro beim Ausgehen mit ihrer Freundin','Caro on a night out with her friend'],
 after:['Zwei Freundinnen vor dem Spiegel','Two friends at the mirror'],dance:['Ein Duo am Revers','A duo on a blazer'],riviera:['Soft Bronze am Meer','Soft Bronze by the sea'],
 hand:['The Match in der Hand','The Match in hand'],twist:['Die zwei Hälften von The Match','Two halves of The Match'],peptidepair:['Cheek Blush und getönter Peptid-Balm','Cheek Blush and Tinted Peptide Lip Balm']
};
const alt=(key,defaultText='')=>photolabels[key]?t(...photolabels[key]):defaultText;
const strips={duosleeve:3,compactsleeve:3,pensleeve:3,wakesleeve:3,cuffpair:2,claw:3,acetate:3};
const shadeKeys={cheek:'rouge',lip:'peptidetones'};
function colourPhoto(k,v){
 const source=shadeKeys[k];
 const x=k==='lip'?[22.3,40.8,59.3,77.7]:[18.1,39.6,61,82.6];
 const n=['Poplin','Suede','Satin','Velvet'].indexOf(v);
 return `<span class="stick ${k}" style="--off:${50-x[n]*5.85}%">${img(source,v,'',true)}<span>${v}</span></span>`;
}
function photo(id,row,key=products[id].image,eager=false){
 const p=products[id],descr=alt(key,p.name);
 if(key==='pairtones')return `<span class="pairshots">${colourPhoto('cheek',row.cheek)}${colourPhoto('lip',row.lip)}</span>`;
 if(key==='pencrop'){
  const pos={Rosewood:29.1,Cocoa:49.2,Plum:68.9}[row.liner];
  return `<span class="zoompen" style="--off:${50-pos*5.25}%">${img('pen','Lip Pen · '+row.liner,'',true)}<small>${row.liner}</small></span>`;
 }
 if(key==='depth'){
  const n=shade.indexOf(row.shade);
  return `<span class="bronze-photo" style="--x:${n%2*-100}%;--y:${n>1?-100:0}%"><span class="quad">${img('bronzetones','Soft Bronze · '+row.shade,'',eager)}</span></span>`;
 }
 if(strips[key]){
  if(key==='compactsleeve'&&row.finish==='Butter')return photo(id,row,'compact',eager);
  const family=({claw:'claw',cuffpair:'cuff',acetate:'tint',compactsleeve:'compact',pensleeve:'pensleeve',wakesleeve:'wakesleeve',duosleeve:'fold'})[key];
  const n=Math.max(products[family].opts.finish.indexOf(row.finish),0);
  const offset=key==='claw'?[0,-98,-195.5][n]:key==='wakesleeve'?[-9,-100,-193][n]:-100*n;
  return `<span class="strip s-${key}" style="--size:${strips[key]*100}%;--left:${offset}%">${img(key,products[family].name+' · '+products[family].opts.finish[n],'',eager)}</span>`;
 }
 if(key==='kit')return `<span class="kit">${['duosleeve','pensleeve','wakesleeve','compactsleeve'].map(k=>photo('wardrobe',row,k,true)).join('')}</span>`;
 return `<span class="shot ph-${key}">${img(key,descr,'',eager)}</span>`;
}
function tile(id){
 const p=products[id],row=selected[id],f=fields(id)[0];
 const previewKey=id==='bronze'?'depth':p.image;
 const dots=(f&&f!=='cheek')?p.opts[f].map(s=>`<button data-act="swatch:${id}:${f}:${s}" aria-label="${p.name} · ${s}" aria-pressed="${s===row[f]}" title="${s}">${swatch(f,s)}</button>`).join(''):'';
 return `<article class="card" data-id="${id}">
   <button class="tile" data-act="open:${id}" aria-label="${p.name} · ${money(p.price)}">${photo(id,row,previewKey)}
    <span class="quick">${icon('add',19)}</span>
   </button>
   <div class="cardname"><button data-act="open:${id}">${p.name}</button><span>${money(p.price)}</span></div>
   <p>${t(...p.sub)}</p>
   ${dots?`<div class="swatches">${dots}<small>${row[f]}</small></div>`:''}
 </article>`;
}
function header(){
 $('#header').innerHTML=`<nav class="major" aria-label="${t('Hauptmenü','Main menu')}">
 <a href="#collection">Beauty</a><button data-act="goto:accessories">${t('Accessoires','Accessories')}</button><a href="#sets">Sets</a><a href="#sport">Sport</a><a href="#campaign">${t('Kampagne','Campaign')}</a>
 </nav><div class="minor">${small('menu','menu',t('Menü','Menu'))}${small('search','search',t('Suchen','Search'))}</div>
 ${mark()}<nav class="utilities" aria-label="${t('Optionen','Options')}">
 <button class="lang" data-act="language" aria-label="${t('Switch to English','Auf Deutsch umstellen')}">${en?'EN':'DE'} / €</button>
 ${small('search','search',t('Suche','Search'),'desktop',20)}
 <button class="bag" data-act="bag">${icon('bag',20)}<span class="desktop">${t('Tasche','Bag')}</span><span class="count">(${totalQty()})</span></button>
 </nav>`;
 headerScroll();
}
function headerScroll(){
 $('#header').classList.toggle('scrolled',window.scrollY>70);
}
window.addEventListener('scroll',headerScroll,{passive:true});
const playIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M6 3.9a.8.8 0 0 1 1.21-.69l13 8.1a.81.81 0 0 1 0 1.38l-13 8.1A.8.8 0 0 1 6 20.1Z"/></svg>';
function sportSection(){
 const credit=t('KI-Kampagnenmotive','AI campaign imagery');
 const label=t('Sportfilm abspielen, 24 Sekunden','Play sport film, 24 seconds');
 return `<section id="sport" class="sport" aria-labelledby="sportTitle">
 <div class="sport-intro">
  <div><span class="eyebrow">+1 Sport</span><h2 id="sportTitle">The <em>Match Point</em></h2></div>
  <p id="sportText">${t('Mini-Deo und Haarstick klicken zusammen. Der Parfum-Pen rastet hinten ein. Welcher der sechs Sleeves kommt an deine Tasche?', 'Mini deodorant and hair stick click together. The perfume pen snaps onto the back. Which of the six sleeves goes on your bag?')}</p>
 </div>
 <div class="court">
  <div class="court-still">${img('court',t('Caro Daur mit dem grünen Club-Sleeve an der Tennistasche','Caro Daur with the green Club sleeve on her tennis bag'))}</div>
  <div class="reel">
   <video id="sportFilm" playsinline controls preload="none" width="720" height="1280" aria-label="The Match Point · +1 Sport" aria-describedby="sportText" src="assets/match-point.mp4" hidden></video>
   <button class="reel-start" data-act="film" aria-label="${label}">
    ${img('club-cover','')}
    <span class="reel-caption"><span class="reel-play">${playIcon}</span>${t('Film ansehen','Watch film')} <span>00:24</span></span>
   </button>
   <a class="reel-fallback" hidden href="assets/match-point.mp4">${t('Film direkt öffnen','Open film directly')} ↗</a>
  </div>
  <div class="court-still">${img('midday',t('Caro nach dem Match im Schatten der Schlägersaiten','Caro after the match, a racquet casting a shadow across her face'))}<span class="credit">${credit}</span></div>
 </div></section>`;
}
function playFilm(fromCover){
 const video=$('#sportFilm'), start=$('.reel-start'), link=$('.reel-fallback');
 start.hidden=true;
 video.hidden=false;
 video.onerror=()=>{link.hidden=false};
 if(fromCover&&location.hash!=='#sport')history.replaceState(null,'','#sport');
 const bounds=video.getBoundingClientRect();
 if(fromCover||bounds.bottom>window.innerHeight||bounds.top<$('#header').offsetHeight){
   video.scrollIntoView({block:'center',behavior:'instant'});
 }
 video.focus({preventScroll:true});
 video.play().catch(()=>{if(video.error)link.hidden=false});
}
const filmVisibility=window.IntersectionObserver && new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
   if(!isIntersecting&&!document.fullscreenElement&&!target.webkitDisplayingFullscreen&&!target.paused)target.pause();
 }
});
function scene(){
 filmVisibility?.disconnect();
 $('#sportFilm')?.pause();
 $('#store').innerHTML=`<section class="cover" id="home">
 ${img('film',t('KI-Kampagne mit Caro Daur am Meer','AI campaign with Caro Daur by the sea'),'film',true)}
 <div class="covertext"><h1>${img('mark','+1','',true)}<span>by Caro Daur</span></h1>
 <p>Beauty on the run.</p><div class="cover-actions">${goBtn('goto:collection',t('Kollektion entdecken','Discover the collection'))}
 <button class="cover-play" data-act="film:hero" aria-label="${t('Sportfilm ansehen, 24 Sekunden','Watch sport film, 24 seconds')}">${playIcon}${t('Sportfilm','Sport film')}</button></div></div>
 <span class="credit">${t('KI-Kampagnenmotiv','AI campaign image')}</span></section>
 <section id="collection" class="catalog">
 <div class="sect"><h2>Beauty</h2>${goBtn('goto:sets',t('Alle Sets','All sets'))}</div>
 <div class="grid">${makeup.map(tile).join('')}</div>
 </section>
 <section id="duo" class="story duo"><div class="storyimage">${img('peptidepair',alt('peptidepair'))}</div>
 <div class="storytext"><h2>The Match</h2><p>${t('Das Plus auf die Wangen, die Eins auf die Lippen. Drei Blushtöne und vier getönte Peptid-Balms. Du entscheidest, welche beiden zusammenklicken.','A plus on your cheeks, a one on your lips. Three blushes and four tinted peptide balms. You choose which two click together.')}</p>
 <div class="pairs">${looks.map(([a,b],n)=>`<button data-act="look:${n}"><span class="chip" style="--one:${shades.cheek[a][0]};--two:${shades.lip[b][0]}"></span>${a} × ${b}${icon('right',17)}</button>`).join('')}</div>
 ${goBtn('open:match',t('Duo zusammenstellen','Build your duo')+' · '+money(55))}</div></section>
 ${sportSection()}
 <section class="clawstory" id="claw">
 <div class="clawphotos"><button data-act="clawphoto:1" aria-label="${alt('clawhair')}">${img('clawhair',alt('clawhair'))}</button><button data-act="clawphoto:2" aria-label="${alt('clawbag')}">${img('clawbag',alt('clawbag'))}</button></div>
 <div class="clawcopy"><h2>The Claw</h2><p>${t('Ein Plus aus zwei geschwungenen Acetatbändern. Heute im Haar, morgen am Taschenhenkel.','Two sculpted acetate ribbons form a plus. In your hair today, on your bag tomorrow.')}</p>${goBtn('open:claw',t('Drei Farben entdecken','Discover three colours'))}</div></section>
 <section class="catalog" id="accessories"></section>
 <section id="sets" class="sets">
 <div class="story wardrobe"><div class="storytext"><div class="kicker">${t('Das große Set','The complete set')}</div><h2>The Wardrobe</h2>
 <p>${t('Vier Beauty-Produkte in Leder und die Pocket Brush in poliertem Metall, zusammen in einer bordeauxroten Box.','Four beauty essentials wrapped in leather and the Pocket Brush in polished metal, all in one burgundy box.')} ${t('Du wählst alle Make-up-Töne und eine Lederfarbe für das ganze Set.','Choose your shades and one leather colour for the whole set.')}</p>
 ${goBtn('open:wardrobe',t('Set zusammenstellen','Build the set')+' · '+money(319))}</div>
 <button class="storyimage" data-act="open:wardrobe">${img('wardrobe','The Wardrobe · Ice')}</button></div>
 <div class="catalog"><div class="sect"><h2>${t('Weitere Sets','More sets')}</h2></div><div class="grid">${sets.slice(1).map(tile).join('')}</div></div></section>
 <section id="campaign" class="campaign"></section>`;
 accessoriesSection();campaignSection();
 filmVisibility?.observe($('#sportFilm'));
}
const categories=()=>[['all',t('Alle','All')],['match','The Match'],['pen','Lip Pen'],['wake','Wake Me Up'],['bronze','Soft Bronze'],['claw',t('Haare','Hair')]];
function accessoriesSection(){
 const ids=extras.filter(id=>filter==='all'||products[id].for===filter||id===filter);
 const prevScroll=$('#accessories .filters')?.scrollLeft||0;
 $('#accessories').innerHTML=`<div class="sect"><h2>${t('Accessoires','Accessories')}</h2>
 <nav class="filters" aria-label="${t('Passend zu','Fits')}">${categories().map(([k,v])=>`<button data-act="filter:${k}" aria-pressed="${filter===k}">${v}</button>`).join('')}</nav></div>
 <div class="grid gear ${ids.length<4?'short':''}">${ids.map(tile).join('')}</div>`;
 if(filter!=='all')$('#accessories .filters').scrollLeft=prevScroll;
}
const campaignScenes=()=>[
 ['dressing','19:08',t('Fast fertig.', 'Almost ready.'),t('Der zweite Ohrring fehlt noch. Die Lippen sind schon fertig. Rosewood für die Kontur, Satin für den Glanz.', 'One earring to go. Lips are already done. Rosewood for the line, Satin for the shine.')],
 ['taxi','20:46',t('„Bin gleich da.“','“Two minutes away.”'),t('Die erste Sprachnachricht bringt Caro zum Lachen. Die zweite verrät, wer heute ihre Begleitung ist.', 'The first voice note makes Caro laugh. The second gives away who her plus one is tonight.')],
 ['night','21:12',t('„Nur bis zehn.“','“Just until ten.”'),t('Caro nimmt Poplin für die Wangen. Welche Farbe kommt auf die Lippen? Das entscheidet ihre beste Freundin.','Caro picks Poplin for her cheeks. Her best friend gets to choose what goes on her lips.')],
 ['dance','23:36',t('Hände frei.','Hands free.'),t('Die Tasche bleibt am Tisch. Das Duo kommt mit dem separaten Clip an den Blazer ihres Tanzpartners.','The bag stays at the table. The duo clips onto her dance partner’s blazer with the optional pocket clip.')],
 ['after','01:43',t('„Noch einen Song.“','“One more song.”'),t('Satin auf den Lippen. Eine kurze Pause vor dem Spiegel, dann zurück auf die Tanzfläche.','Satin on the lips. A minute in front of the mirror, then back on the dance floor.')]
];
function campaignSection(){
 const scenes=campaignScenes(),[photoKey,tm,h,desc]=scenes[campaign];
 $('#campaign').innerHTML=`<div class="campaign-photo">${img(photoKey,alt(photoKey),'still photo-'+photoKey)}<span class="credit">${t('KI-Kampagnenmotiv','AI campaign image')}</span></div>
 <div class="storytext"><div class="clock">${scenes.map(([x,v],i)=>`<button data-act="time:${i}" aria-pressed="${campaign===i}">${v}</button>`).join('')}</div>
 <h2>${h}</h2><p>${desc}</p>
 ${photoKey==='dance'?goBtn('open:clip',t('Zum Clip','View clip')):photoKey==='dressing'?goBtn('open:lipset',t('Zum Lip Set','See the Lip Set')):goBtn('look:0',t('Zum Look','See the look'))}
 <div class="arrows">${small('story:-1','left',t('Zurück','Back'))}${small('story:1','right',t('Weiter','Next'))}</div></div>`;
}
function footer(){
 $('#footer').innerHTML=`<div class="foothead">${mark()}<p>Who’s your <em>plus one?</em></p>${small('goto:home','up',t('Nach oben','Back to top'))}</div>
 <div class="footlinks"><span>© +1 Beauty</span><button data-act="info">${t('Fragen & Antworten','FAQ')}</button><button data-act="about">${t('Über +1','About +1')}</button><button data-act="privacy">${t('Datenschutz','Privacy')}</button><a href="/konzept" data-guide>Brand Guide</a><span>${t('Designvorschau · KI-Motive','Design preview · AI images')}</span></div>`;
}
function render(){
 document.documentElement.lang=en?'en':'de';header();scene();footer();
}
const xButton=()=>small('close','close',t('Schließen','Close'),'close');
function show(type,html,label,keep=false){
 $('#sportFilm')?.pause();
 
 const scroll=drawer.scrollTop,infoScroll=$('.panel-info',drawer)?.scrollTop||0;
 mode=type;
 drawer.className=type;
 drawer.innerHTML=label?`<div class="panel-top"><h2 id="panelTitle">${label}</h2>${xButton()}</div><div class="panel-content">${html}</div>`:html;
 if(!drawer.open)drawer.showModal();
 document.documentElement.classList.add('locked');
 drawer.scrollTop=keep?scroll:0;
 if(keep&&$('.panel-info',drawer))$('.panel-info',drawer).scrollTop=infoScroll;
 if(!keep)$('.close',drawer)?.focus({preventScroll:true});
}
function exit(){if(drawer.open)drawer.close();if(!offline&&location.search.includes('product='))history.replaceState(null,'',location.pathname+location.hash)}
drawer.addEventListener('close',()=>{if(!drawer.open){mode='';document.documentElement.classList.remove('locked')}});
drawer.addEventListener('cancel',()=>{if(!offline&&location.search.includes('product='))history.replaceState(null,'',location.pathname+location.hash)});
drawer.addEventListener('click',ev=>{
 const r=drawer.getBoundingClientRect();
 if(ev.target===drawer&&(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom))exit()
});

function mobileMenu(){
 const opts=[['goto:collection','Beauty'],['goto:accessories',t('Accessoires','Accessories')],['goto:sets','Sets'],['goto:sport','+1 Sport'],['goto:campaign',t('Kampagne','Campaign')],['info',t('Fragen & Antworten','FAQ')],['language',en?'Deutsch / €':'English / €']];
 show('side menu',opts.map(([a,b])=>button(a,b,'menurow')).join('')+'<a class="menurow" data-guide href="/konzept">Brand Guide '+icon('external')+'</a>',t('Menü','Menu'));
}
function search(){
 show('side',`<input type="search" class="search" maxlength="60" placeholder="${t('Produkt oder Farbton suchen','Search by product or shade')}" aria-label="${t('Suchbegriff','Search term')}"><div id="results"></div>`,t('Suche','Search'));
 const input=$('.search');
 input.oninput=()=>{
  const q=input.value.trim().toLowerCase();
  const matches=[...makeup,...extras,...sets].filter(id=>{
   const p=products[id],palette=fields(id).flatMap(k=>p.opts[k].flatMap(v=>[v,...shades[k][v].slice(1)]));
   const tags=members(id).map(m=>products[m].name+' '+products[m].sub.join(' '));
   if(p.for)tags.push(products[p.for].name);
   if(p.opts?.finish&&id!=='claw')tags.push('sleeve hülle tasche bag');
   if(p.opts?.lip)tags.push('lippenbalsam rouge lip balm peptide stick duo');
   if(p.opts?.shade)tags.push('bronzer puder powder spiegel mirror');
   if(p.opts?.liner)tags.push('lipliner liner kontur pen');
   if(id==='claw')tags.push('haarklammer haarspange bag charm hair spange acetat bänder ribbon');
   if(members(id).includes('brush'))tags.push('pinsel kabuki kappe deckel metall metallhülle sleeve metal cap brush');
   if(members(id).includes('wake')||id==='wakesleeve')tags.push('pumpspender pumpflasche gesichtscreme pumpe bottle');
   return [p.name,...p.sub,...palette,...tags].join(' ').toLowerCase().includes(q);
  });
  $('#results').innerHTML=matches.map(id=>`<button class="result" data-act="searchpick:${id}"><span class="thumb">${photo(id,selected[id])}</span><span>${products[id].name}<small>${t(...products[id].sub)}</small></span><span>${money(products[id].price)}</span></button>`).join('')||`<p class="note">${t('Nichts gefunden. Probiere „Satin“ oder „Claw“.','Nothing found. Try “Satin” or “Claw”.')}</p>`;
 };
 input.oninput();input.focus();
}
const imageFor=k=>({cheek:'pairtones',lip:'pairtones',liner:'pencrop',shade:'depth',finish:choice.id==='wardrobe'?'kit':choice.id==='foldset'?'duosleeve':products[choice.id].image})[k];
function galleryKeys(id){
 const p=products[id];
 const frames=[p.image,...(p.photos||[])];
 if(p.parts)frames.push(...p.parts.map(m=>products[m].image));
 return [...new Set([...frames,...fields(id).map(imageFor)])];
}
function gallery(){
 const {id}=choice,keys=galleryKeys(id),key=keys[pic]||keys[0];
 const captions={
  brush:[t('Geschlossen','Closed'),t('Geöffnet','Open'),t('Im Set','In the set')],
  claw:[t('Klammer','Claw'),t('Im Haar','In the hair'),t('An der Tasche','On the bag')],
  wake:[t('Flasche','Bottle'),t('Im Sleeve','In the sleeve'),t('Im Set','In the set')]
 }[id];
 const preview=key==='kit'?t('Die vier Hüllen','The four sleeves')+' · '+choice.finish:
  key==='wardrobe'||key==='foldset'?t('Abgebildet in Ice','Shown in Ice'):
  key==='look'||key==='empty'?t('Abgebildet in Ice','Shown in Ice'):
  key==='day'?t('Abgebildet in Butter','Shown in Butter'):key==='clawhair'||key==='clawbag'?t('Abgebildet in Havana','Shown in Havana'):
  key==='depth'?choice.shade:key==='pen'?'Rosewood  /  Cocoa  /  Plum':key==='bronzetones'?'Light  /  Medium  /  Tan  /  Deep':'';
 return `<div class="gallery g-${key}${captions?' withviews':''}">
 <div class="gallery-main">${photo(id,choice,key,true)}</div>
 ${preview?`<span class="pictitle">${preview}</span>`:''}
 ${keys.length>1?`<div class="gal-arrows">${small('pic:-1','prev',t('Vorheriges Foto','Previous photo'),'round',17)}${small('pic:1','next',t('Nächstes Foto','Next photo'),'round',17)}</div>
  ${captions?`<div class="views" role="group" aria-label="${t('Produktansichten','Product views')}">${captions.map((label,i)=>`<button data-act="image:${i}" aria-pressed="${pic===i}">${label}</button>`).join('')}</div>`:`<div class="pips">${keys.map((im,i)=>`<button data-act="image:${i}" aria-pressed="${pic===i}" aria-label="${t('Foto','Photo')} ${i+1}"><i></i></button>`).join('')}</div>`}`:''}
 </div>`;
}
function colorRow(k){
 const {id}=choice,v=choice[k],label=fieldLabel(k,id);
 return `<fieldset class="colorrow"><legend>${label} <span>${v}</span></legend>
 <div>${products[id].opts[k].map(s=>`<button data-act="shade:${k}:${s}" aria-pressed="${v===s}" aria-label="${label} ${s}">${swatch(k,s)}<span>${s}</span></button>`).join('')}</div></fieldset>`;
}
function pick(id,source={},editAt=-1,focus=''){
 if(!own(products,id))return;
 choice=initial(id,source);edit=editAt;
 const key=focus&&fields(id).includes(focus)?imageFor(focus):null;
 pic=key?Math.max(0,galleryKeys(id).indexOf(key)):0;
 detail();
}
function detail(keep=false){
 const {id}=choice,p=products[id],set=!!p.parts;
 const extra=p.note?t(...p.note):p.for?t('Du erhältst die Hülle ohne Beauty-Produkt.','Sleeve only. Beauty product sold separately.'):'';
 const contents=set?`<details class="contents"><summary>${t('Im Set','In the set')} · ${p.parts.length} ${t('Produkte','products')}${icon('add',16)}</summary><ul>${p.parts.map(k=>`<li>${products[k].name} <span>${money(products[k].price)}</span></li>`).join('')}</ul></details>`:'';
 let extrasHTML='';
 if(edit<0&&(p.related||p.for)){
  const related=p.related||[p.for];
  extrasHTML=`<div class="complements"><p>${t('Passt dazu','Pairs well with')}</p>${related.map(k=>`<button data-act="companion:${k}">${products[k].name} ${icon('external',12)}</button>`).join('')}</div>`;
 }
 show('product',`${xButton()}${gallery()}<div class="panel-info">
 <div class="eyebrow">${set?'Sets':p.for||id==='claw'?t('Accessoires','Accessories'):'Beauty'}</div>
 <div class="product-title"><h2 id="panelTitle">${p.name}</h2><span>${money(p.price)}</span></div>
 <div class="subtitle">${t(...p.sub)}</div>
 <p class="copy">${t(...p.copy)}</p>
 ${set?`<p class="saving">${money(sumParts(id)-p.price)} ${t('Preisvorteil gegenüber dem Einzelkauf','less than buying separately')}</p>${contents}`:`<p class="note">${extra}</p>`}
 ${fields(id).map(colorRow).join('')}
 <div class="product-actions">
 <button class="primary" data-act="add">${edit<0?t('In die Tasche','Add to bag'):t('Auswahl übernehmen','Update selection')}<span>${money(p.price*(edit<0?1:bag[edit].quantity))}</span></button>
 </div>
 <div class="action-links">${edit>=0?`<button data-act="bag" class="underline">${t('Zurück zur Tasche','Back to bag')}</button>`:`<button data-act="share">${icon('share',15)} ${t('Teilen','Share')}</button>`}
 <small>${t('Vorschau · Noch kein Verkauf','Preview · Not yet for sale')}</small></div>
 ${extrasHTML}</div>`,null,keep);
}
function refreshBag(){local.write('bag',bag);$('.count').textContent='('+totalQty()+')'}
function add(){
 const entry=lineItem(choice,edit<0?1:bag[edit].quantity);
 const twin=bag.find((v,i)=>i!==edit&&same(v,entry));
 if(twin){twin.quantity=Math.min(99,twin.quantity+entry.quantity);if(edit>=0)bag.splice(edit,1)}
 else if(edit>=0)bag[edit]=entry;
 else bag.push(entry);
 refreshBag();cart()
}
function colors(row){
 return fields(row.id).map(k=>fieldLabel(k,row.id)+' · '+row[k]);
}
function cart(keep=false){
 const title=t('Deine Tasche','Your bag')+' ('+totalQty()+')';
 if(!bag.length) return show('side',`<div class="empty">${img('clawbag','The Claw')}<p>${t('Deine Tasche ist noch leer.','Your bag is empty.')}</p>${button('goto:collection',t('Kollektion entdecken','Discover the collection'))}</div>`,title);
 const rows=bag.map((item,k)=>{
 const p=products[item.id];
 return `<article class="order-item"><span class="thumb">${photo(item.id,item,item.id==='bronze'?'depth':item.finish!=='Ice'&&item.id==='wardrobe'?'kit':item.finish!=='Ice'&&item.id==='foldset'?'duosleeve':p.image)}</span>
  <div class="order-info"><div class="order-name"><span>${p.name}</span>${money(p.price*item.quantity)}</div>
  <p>${colors(item).join('<br>')}</p><div class="controls"><div class="stepper">
  ${small('minus:'+k,'minus',t('Menge reduzieren','Decrease quantity'),'',14)}<span>${item.quantity}</span>${small('plus:'+k,'add',t('Menge erhöhen','Increase quantity'),'',14)}</div>
  ${p.opts?`<button class="underline" data-act="change:${k}">${t('Ändern','Edit')}</button>`:''}
  <button class="underline" data-act="remove:${k}">${t('Entfernen','Remove')}</button></div></div></article>`
 }).join('');
 const options=waitlist?button('signup',t('Zum Launch vormerken','Join the waitlist')):button('download',t('Auswahl herunterladen','Download selection'));
 show('side',`<div class="orders">${rows}</div><div class="total"><div>${t('Zwischensumme','Subtotal')} <span>${money(totalPrice())}</span></div>
 <p>${t('Vorschau · Du kannst deine Auswahl speichern. Es wird keine Bestellung ausgelöst.','Preview · Save your selection. No order will be placed.')}</p>
 ${options}<button data-act="goto:collection" class="underline">${t('Weiter entdecken','Keep exploring')}</button></div>`,title,keep)
}
function download(){
 const pack=bag.map(v=>v.quantity+' × '+products[v.id].name+'    '+money(products[v.id].price*v.quantity)+'\n'+colors(v).join('\n')).join('\n\n');
 const file='+1 BEAUTY   /   DROP 01\n\n'+pack+'\n\n'+t('Gesamt','Total')+'     '+money(totalPrice())+'\n\n'+t('Persönliche Auswahl · Vorschau ohne Bestellung','Personal selection · Preview only, no order placed');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+file],{type:'text/plain;charset=utf-8'}));a.download='Plus_One_Selection.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
async function share(trigger){
 const {id,...opts}=choice;
 const text='+1 BEAUTY · '+products[id].name+' '+Object.values(opts).join(' / ');
 const link=offline?'':location.origin+'/?'+new URLSearchParams({product:id,...opts});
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
  [t('Was gehört zu The Match?','What is in The Match?'),t('Ein Creme-Blush und ein getönter Peptid-Lippenbalsam. Beide Farben wählst du frei. Die Sticks gibt es nur als Duo.','A cream blush and a tinted peptide lip balm. You choose both shades. The two sticks always come as a duo.')],
  [t('Ist der Brusttaschenclip dabei?','Is the pocket clip included?'),t('The Clip ist ein eigenes Accessoire für 16 €. Er ist in keinem Set enthalten. The Loop benötigt diesen Clip. Die Hüllen haben einen eigenen Ring.','The Clip is a separate €16 accessory. No set includes it. The Loop requires it. Each sleeve has its own ring.')],
  [t('Welche Hülle passt?','Which sleeve fits?'),t('Für The Match gibt es Fold Duo, Cuff und Tint Pocket. Die Creme passt in Fold Cream, der Lip Pen in Fold Pen und Soft Bronze in Fold Compact. Schiebe das geschlossene Produkt hinein.','The Match fits Fold Duo, Cuff and Tint Pocket. Use Fold Cream for your cream, Fold Pen for the liner and Fold Compact for your bronzer. Slip the closed product inside.')],
  [t('Kann ich die Haarklammer an der Tasche tragen?','Can I wear the claw on my bag?'),t('Ja. The Claw hat eine eigene kurze Lederlasche mit Ring. Vor dem Einsetzen ins Haar nimmst du die Lasche ab.','Yes. The Claw comes with its own short leather tab and ring. Remove the tab before putting the claw in your hair.')],
  [t('Was ist in The Wardrobe?','What comes in The Wardrobe?'),t('The Match, Wake Me Up Cream, Lip Pen, Soft Bronze, die Pocket Brush mit Kappe und Metall-Sleeve sowie vier Lederhüllen in deiner Wunschfarbe.','The Match, Wake Me Up Cream, Lip Pen, Soft Bronze, Pocket Brush with a cap and metal sleeve, and four matching leather sleeves in a single colour.')],
  [t('Kann ich bestellen?','Can I order?'),t('Du siehst eine Designvorschau. Du kannst Produkte kombinieren, die Auswahl teilen und speichern. Produkte, Rezepturen und Preise sind Entwürfe. Der Verkauf hat noch nicht begonnen.','This is a design preview. Build, share and save your selection. Products, formulas and prices are provisional. Sales have not started yet.')]];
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
 let id=p.get('product');
 if(id==='cheek'||id==='lip')id='match';
 if(!own(products,id))return;
 const src={};for(const k of fields(id))src[k]=p.get(k);
 const focus=src.finish&&src.finish!=='Ice'&&['foldset','wardrobe'].includes(id)?'finish':id==='match'&&(src.cheek||src.lip)?'cheek':id==='bronze'&&src.shade?'shade':id==='pen'&&src.liner?'liner':'';
 pick(id,src,-1,focus);
}
function changePicture(at){
 const frame=$('.gallery');if(!frame)return;
 const count=galleryKeys(choice.id).length;pic=(at+count)%count;
 frame.outerHTML=gallery();
}
function clickAction(act,trigger){
 const [a,x,y,z]=act.split(':'),k=+x;
 switch(a){
  case 'close':exit();break;
  case 'menu':mobileMenu();break;
  case 'search':search();break;
  case 'searchpick':{
    const q=$('.search').value.toLowerCase().trim(),opts={};
    for(const f of fields(x)){
     const found=products[x].opts[f].find(v=>v.toLowerCase()===q);
     if(found)opts[f]=found;
    }
    pick(x,opts,-1,Object.keys(opts)[0]);break;
  }
  case 'language':exit();en=!en;local.write('language',en?'en':'de');render();break;
  case 'goto':if(x==='accessories'){filter='all';accessoriesSection()}goTo(x);break;
  case 'filter':filter=x;accessoriesSection();break;
  case 'film':playFilm(x==='hero');break;
  case 'time':case 'story':{
   const count=campaignScenes().length;
   campaign=a==='time'?k:(campaign+k+count)%count;
   campaignSection();break;
  }
  case 'open':pick(x,selected[x]);break;
  case 'clawphoto':pick('claw',{finish:'Havana'});changePicture(k);break;
  case 'companion':pick(x,choice);break;
  case 'look':pick('match',{cheek:looks[k][0],lip:looks[k][1]},-1,'cheek');break;
  case 'swatch':{
   selected[x][y]=z;
   const box=trigger.closest('.card');
   box.outerHTML=tile(x);
   if(x==='pen')$('.tile',document.querySelector('[data-id="pen"]')).innerHTML=photo(x,selected[x],'pencrop',true)+'<span class="quick">'+icon('add',19)+'</span>';
   break;
  }
  case 'shade':{
    choice[x]=y;pic=Math.max(0,galleryKeys(choice.id).indexOf(imageFor(x)));detail(true);break;
  }
  case 'pic':changePicture(pic+k);break;
  case 'image':changePicture(k);break;
  case 'add':add();break;
  case 'bag':cart();break;
  case 'change':pick(bag[k].id,bag[k],k);break;
  case 'remove':bag.splice(k,1);refreshBag();cart(true);break;
  case 'minus':case 'plus':bag[k].quantity=Math.min(99,bag[k].quantity+(a==='plus'?1:-1));if(!bag[k].quantity)bag.splice(k,1);refreshBag();cart(true);break;
  case 'share':share(trigger);break;
  case 'download':download();break;
  case 'signup':signup();break;
  case 'erase':try{localStorage.removeItem('plusone-bag');localStorage.removeItem('plusone-language')}catch{}bag=[];en=false;exit();render();break;
  case 'info':case 'about':case 'privacy':info(a);break;
 }
 if(trigger&&!trigger.isConnected&&trigger.tagName==='BUTTON'&&['pic','shade','filter','time','story','image','swatch','plus','minus'].includes(a)){
   const newEl=$('[data-act="'+act+'"]',drawer.open?drawer:document);newEl?.focus({preventScroll:true})
 }
}
document.addEventListener('keydown',e=>{
 if(drawer.open&&mode==='product'&&['ArrowLeft','ArrowRight'].includes(e.key))clickAction('pic:'+(e.key==='ArrowRight'?'1':'-1'));
});
document.addEventListener('click',ev=>{
 const trigger=ev.target.closest('[data-act]');if(trigger)clickAction(trigger.dataset.act,trigger);
});
let touch;
document.addEventListener('touchstart',ev=>{
 const el=ev.target.closest('.gallery,.campaign-photo');
 if(el&&!ev.target.closest('button'))touch={x:ev.touches[0].clientX,y:ev.touches[0].clientY,what:el.matches('.gallery')?'pic':'story'};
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



