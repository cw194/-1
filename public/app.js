'use strict';
const $ = (query, el = document) => el.querySelector(query);
const $$ = (query, el = document) => [...el.querySelectorAll(query)];
const panel = $('#panel'), cinema = $('#cinema');
const storage = {
  read(key, fallback) { try { return JSON.parse(localStorage.getItem('plusone-' + key)) ?? fallback; } catch { return fallback; } },
  write(key, data) { try { localStorage.setItem('plusone-' + key, JSON.stringify(data)); } catch {} }
};
let en = storage.read('language','de') === 'en';
let waitlist = false;
const t = (de, english) => en ? english : de;
const tr = text => Array.isArray(text) ? t(...text) : text;
const asset = key => '/assets/' + key + '.webp';

const sets = [
  {
    id:'match', line:'Beauty', title:'The Match Trio', cover:'city-bag',
    film:'the-match', seconds:46, poster:'beauty-poster',
    synopsis:['Vom ersten Klick bis zum letzten Sleeve.','From the first click to the final sleeve.'],
    components:[
      ['Cream Blush','Cremerouge','Cream colour for cheeks'],
      ['Peptide Lip Serum','Getöntes Lippenserum','Tinted lip serum'],
      ['Sculpt Lip Pen','Konturenstift','Lip liner']
    ],
    pairing:['Blush und Serum schließen sich zu einem Oval. Der Lip Pen rastet hinten genau zwischen beiden ein.','Blush and serum click into an oval. The Lip Pen snaps into the seam along the back.'],
    location:['Bordeaux an der Ledertasche','Bordeaux on a leather bag'],
    variants:[
      ['Bordeaux','beauty-bordeaux','Leder mit rubinroten Kristallen','Leather with ruby red crystals'],
      ['Ice','beauty-ice','Eisblau mit Solitär','Ice blue with a solitaire'],
      ['Safari','beauty-safari','Leomuster und goldener Ring','Leopard print and a gold-tone ring'],
      ['Liquid Silver','beauty-silver','Skulpturales Metall','Sculpted metal'],
      ['Noir','beauty-noir','Schwarzer Lack mit Kette','Black patent with a chain'],
      ['After Hours','beauty-after-hours','Flieder mit Kristallpavé','Lilac with crystal pavé']
    ],
    signature:0
  },
  {
    id:'sport', line:'Sport', title:'The Match Point', cover:'sport-club',
    film:'match-point', seconds:24, poster:'club-cover',
    synopsis:['Alle sechs Sport-Looks, von Aero bis Chrome.','All six sport looks, from Aero to Chrome.'],
    components:[
      ['Fresh Roll','Mini-Deo-Roller','Mini roll-on deodorant'],
      ['Sleek Stick','Haarstyling-Stick','Hair styling stick'],
      ['Skin Scent','Parfumöl-Pen','Perfume oil pen']
    ],
    pairing:['Deo und Haarstick verbinden sich magnetisch. Der Parfum-Pen klickt auf der Rückseite an beide Teile.','Deodorant and styling stick join magnetically. The perfume pen clicks onto both halves at the back.'],
    location:['Club an der Sporttasche','Club on a gym bag'],
    variants:[
      ['Aero','sport-aero','Blaues Mesh mit weißer Paspel','Blue mesh with white piping'],
      ['Rally','sport-rally','Rotes Griffband','Red grip tape'],
      ['Glide','sport-glide','Geripptes Silikon in Flieder','Ribbed lilac silicone'],
      ['Club','sport-club','Grüner Rippstrick mit Doppelstreifen','Green rib knit with twin stripes'],
      ['Sorbet','sport-sorbet','Frottee in Pfirsich und Pink','Peach and pink terry'],
      ['Chrome','sport-chrome','Gebürstetes Metall in Graphit','Graphite brushed metal']
    ],
    signature:3
  }
];
const byId = id => sets.find(p => p.id === id);
const campaignFilm = {
  id:'campaign', title:'Beauty On the Run', seconds:34,
  film:'run-to-club', poster:'run-to-club',
  synopsis:['Gym, Café, Club · KI-Kampagnenfilm','Gym, café, club · AI campaign film']
};
const shortFilms = [
  {id:'club', set:byId('sport'), film:'club-sport'},
  {id:'bordeaux', set:byId('match'), film:'club-beauty'}
].map(({id,set,film})=>({
  id, title:set.title, line:set.line, film, poster:film, seconds:7,
  synopsis:['KI-Kurzfilm mit Originalmusik','AI short film with an original score']
}));
const filmById = id => [campaignFilm,...shortFilms,...sets].find(p=>p.id===id);
const runtime = p => '00:'+String(p.seconds).padStart(2,'0');
const variant = (p, finish) => p?.variants.find(v => v[0] === finish);
const selected = Object.fromEntries(sets.map(p=>[p.id, p.variants[p.signature]]));
const view = {match:'core', sport:'core'};
let bag = [];
const saved = storage.read('trios-v1',[]);
if (Array.isArray(saved)) {
  for (const item of saved) {
    if (!item) continue;
    const {id, quantity, finish} = item;
    if (variant(byId(id),finish) && Number.isInteger(quantity) && quantity>0 && quantity<=99 &&
      !bag.some(row=>row.id === id && row.finish === finish)) bag.push({id,quantity,finish});
  }
}
const count = () => bag.reduce((total,row)=>total+row.quantity,0);
const urlFor = (id,finish) => location.origin + '/?' + new URLSearchParams({product:id,finish});
const icon = (path,extra='') => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true" ${extra}><path d="${path}"/></svg>`;
const play = icon('M7.5 4.5L19 12 7.5 19.5Z','style="fill:currentColor;stroke:none"');
const close = icon('M4 4L20 20M4 20L20 4');
const bagIcon = icon('M4 7.7H20L21 21H3ZM8.5 9V6a3.5 3.5 0 1 1 7 0v3');
const shareIcon = icon('M12 15V2M7 7L12 2L17 7M7 10H4V22H20V10H17');
const logo = '<img src="/assets/mark.svg" alt="+1" width="50" height="40">';
const filmButton = p => `<button type="button" class="play" data-film="${p.id}" aria-label="${p.title} · ${t('Film abspielen','Play film')} · ${runtime(p)}">${play} Film <span>${runtime(p)}</span></button>`;
const filmLabel = (p=campaignFilm) => `${p.title} · ${t('KI-generierten Film abspielen','Play AI-generated film')} · ${runtime(p)}`;
function header() {
  $('.skip').textContent=t('Zur Kollektion','Skip to collection');
  $('#header').innerHTML=`<nav aria-label="${t('Hauptmenü','Primary')}">
    <a href="#match">Beauty</a><a href="#sport">Sport</a><a href="#boxes">${t('Boxen','Boxes')}</a>
    <a href="#campaign">${t('Kampagne','Campaign')}</a>
  </nav>
  <button class="menu" data-action="menu" aria-label="${t('Menü','Menu')}">${icon('M1 8H23M1 16H23')}</button>
  <a class="brand" href="/" aria-label="+1 by Caro Daur">${logo}<span>by Caro Daur</span></a>
  <a class="watch" href="/?film=campaign" data-film="campaign" aria-label="${filmLabel()}" aria-haspopup="dialog">
    ${play}<span class="watch-long">${campaignFilm.title}</span><span class="watch-short">Film</span>
  </a>
  <div class="tools">
    <button data-action="language" aria-label="${t('Switch to English','Auf Deutsch wechseln')}">${t('EN','DE')}</button>
    <button data-action="bag">${bagIcon}<span class="sr">${t('Tasche','Bag')}</span><span id="number">(${count()})</span></button>
  </div>`;
}
function cover(p) {
  return `<article class="hero ${p.id}">
    <img class="hero-img" src="${asset(p.cover)}" fetchpriority="high" alt="${p.title} · ${tr(p.location)}">
    <div class="hero-copy">
      <div class="eyebrow">${p.line}</div>
      <h2><a href="#${p.id}">${p.title}</a></h2>
      <div class="hero-links">
        <a class="under" href="#${p.id}">${t('Trio entdecken','Discover trio')}</a>
        ${filmButton(p)}
      </div>
    </div>
  </article>`;
}

const tabs = () => [['core',t('Inhalt','Inside')],['click',t('Magnetklick','Magnetic click')],['look','Sleeve']];
function shot(p) {
  const key=view[p.id], v=selected[p.id];
  if (key === 'look') return [v[1],v[0]+' · '+t(v[2],v[3])];
  const label = key==='click' ? tr(p.pairing) : p.components.map(row=>row[0]).join(' · ');
  return [p.id+'-'+key,label];
}

function setSection(p) {
  const [file,label] = shot(p);
  return `<article class="edition" id="${p.id}" aria-labelledby="${p.id}-title">
    <figure class="lens">
      <button class="zoom" data-zoom="${p.id}" aria-label="${t('Bild vergrößern','Enlarge image')} · ${p.title}">
        <img class="product" src="${asset(file)}" alt="${label}" loading="lazy" width="1000" height="1250">
        <span>${icon('M4 12H20M12 4V20')}</span>
      </button>
      <figcaption class="tabs">${tabs().map(([key,text])=>`<button data-view="${key}" aria-pressed="${view[p.id]===key}">${text}</button>`).join('')}</figcaption>
    </figure>
    <div class="description">
      <div class="section-top"><span class="eyebrow">${p.line}</span>${filmButton(p)}</div>
      <h2 id="${p.id}-title">${p.title}</h2>
      <dl>${p.components.map(([name,de,english])=>`<div><dt>${name}</dt><dd>${t(de,english)}</dd></div>`).join('')}</dl>
      <p class="mechanism">${tr(p.pairing)}</p>
      <div class="picker">
        <div class="choice" aria-live="polite"></div>
        <div class="swatches" role="group" aria-label="${p.line} · ${t('Sleeve wählen','Choose sleeve')}">
          ${p.variants.map(([finish,file],i)=>`<button data-variant="${i}" aria-pressed="${selected[p.id][0]===finish}" aria-label="${finish}" title="${finish}"><img width="72" height="90" loading="lazy" src="${asset(file)}" alt=""></button>`).join('')}
        </div>
      </div>
      <div class="actions">
        <button class="primary" data-save="${p.id}">${t('Trio in die Tasche','Add trio to bag')} ${bagIcon}</button>
        <button class="share" data-share="${p.id}" aria-label="${t('Auswahl teilen','Share selection')}" title="${t('Auswahl teilen','Share selection')}">${shareIcon}</button>
      </div>
      <div class="note">${t('Inklusive einem Sleeve deiner Wahl und','Includes your choice of one sleeve and a')} <a class="under" href="#${p.id}-box">${t('Geschenkbox','gift box')}</a></div>
    </div>
  </article>`;
}
function refresh(p) {
  const el=$('#'+p.id), [file,label]=shot(p), [finish,,de,english]=selected[p.id];
  const img = $('.product',el);
  if (img.getAttribute('src')!==asset(file)) {
    img.src=asset(file);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) img.animate?.([{opacity:0.65},{opacity:1}],{duration:270});
  }
  img.alt=label;
  $('.choice',el).innerHTML=`<span>Sleeve &nbsp;·&nbsp; ${finish}</span><small>${t(de,english)}</small>`;
  $$('[data-view]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view[p.id])));
  $$('[data-variant]',el).forEach((b,i)=>b.setAttribute('aria-pressed',String(p.variants[i]===selected[p.id])));
}
function choose(p,index) {
  selected[p.id]=p.variants[index];
  view[p.id]='look';
  refresh(p);
  history.replaceState(null,'',urlFor(p.id,selected[p.id][0])+'#'+p.id);
  if (matchMedia('(max-width: 760px)').matches) {
    const viewport=$('#'+p.id+' .lens').getBoundingClientRect();
    if (viewport.bottom < 160) $('#'+p.id).scrollIntoView({block:'start'});
  }
}

function boxes() {
  $('#boxes').innerHTML=`<div class="title-block">
    <span class="eyebrow">+1 &nbsp; Packaging</span>
    <h2>${t('In der Box','Inside the box')}</h2>
    <p>${t('Links das magnetische Trio. Rechts dein Sleeve. Beides in einer Schubladenbox mit gewebter Lasche.','The magnetic trio on the left. Your sleeve on the right. Together in a drawer box with a woven pull tab.')}</p>
  </div>
  <div class="pair">${sets.map(p=>`<figure id="${p.id}-box">
    <button class="zoom" data-box="${p.id}" aria-label="${p.title} · ${t('Box vergrößern','Enlarge box')}">
      <img loading="lazy" src="${asset('box-'+p.id)}" width="1000" height="1250" alt="${p.title} · ${p.variants[p.signature][0]} · ${t('geöffnete Box','open box')}">
      <span>${icon('M4 12H20M12 4V20')}</span>
    </button>
    <figcaption><a href="#${p.id}">${p.title} ↗</a><small>${t('Gezeigt mit','Shown with')} ${p.variants[p.signature][0]}</small></figcaption>
  </figure>`).join('')}</div>`;
}
const portraits = [
  ['run-portrait','07:00','Caro Daur vor dem Training in Schwarz-Weiß','Black-and-white portrait of Caro Daur before her workout'],
  ['run-club-sleeve','08:15','The Match Point im grünen Club-Sleeve an der Sporttasche','The Match Point in the green Club sleeve on a gym bag'],
  ['run-bordeaux','12:30','Caro zieht The Match Trio aus dem Bordeaux-Sleeve','Caro takes The Match Trio out of the Bordeaux sleeve'],
  ['run-night','22:45','Caro im schwarzen Blazer auf dem Weg in den Club','Caro in a black blazer on her way into the club']
];
function campaign() {
  const frames=portraits.map(([file,time,de,english],i)=>`<figure>
    <button data-portrait="${i}"><img width="720" height="1280" loading="lazy" src="${asset(file)}" alt="${t(de,english)} · ${t('KI-Motiv','AI image')}"></button>
    <figcaption>${time}</figcaption>
  </figure>`);
  $('#campaign').innerHTML=`<div class="title-block">
    <span class="eyebrow">${t('Kampagnenfilm','Campaign film')} &nbsp; / &nbsp; Caro Daur</span>
    <h2 id="campaign-title">${campaignFilm.title}</h2>
    <p>${t('Morgens im Gym. Mittags ein Espresso. Nachts auf der Tanzfläche.','Morning workout. Midday espresso. Midnight on the dance floor.')}</p>
  </div>
  <div class="portraits">
    ${frames[0]}${frames[1]}
    <a class="poster" href="/?film=campaign" data-film="campaign" aria-label="${filmLabel()}" aria-haspopup="dialog">
      <img loading="lazy" src="${asset(campaignFilm.poster)}" width="720" height="1280" alt="">
      <span class="poster-play">${play}</span>
      <span class="poster-text">${t('Film ansehen','Watch film')} &nbsp; ${runtime(campaignFilm)}</span>
    </a>
    ${frames[2]}${frames[3]}
  </div>
  <nav class="short-films" aria-label="${t('Kurzfilme','Short films')}">
    ${shortFilms.map(p=>`<a class="play" href="/?film=${p.id}" data-film="${p.id}" aria-label="${p.line} · ${filmLabel(p)}" aria-haspopup="dialog">
      ${play} ${p.line} <span>/ &nbsp;${runtime(p)}</span>
    </a>`).join('')}
  </nav>
  <p class="note">${t('KI-generierte Filme mit Originalmusik','AI-generated films with an original score')}</p>`;
}
function render() {
  document.documentElement.lang=en?'en':'de';
  header();
  $('#collection').innerHTML=sets.map(cover).join('');
  $('#editions').innerHTML=`<div class="intro"><h2>Beauty on the run.</h2><p>${t('Drei Produkte. Zwei Klicks. Ein Trio für deine Tasche.','Three products. Two clicks. One trio for your bag.')}</p></div>`+sets.map(setSection).join('');
  sets.forEach(refresh);
  boxes();
  campaign();
  $('#footer').innerHTML=`<a href="#top" aria-label="${t('Nach oben','Back to top')}">${logo}</a>
    <nav><a href="#match">Beauty</a><a href="#sport">Sport</a><a href="#boxes">${t('Boxen','Boxes')}</a><a href="#campaign">${t('Kampagne','Campaign')}</a>
      <a href="/konzept">${t('Markenbuch','Brand book')} ↗</a><button data-action="privacy">${t('Datenschutz','Privacy')}</button></nav>
    <small>${t('Designvorschau · KI-Motive und 3D-Modelle · Kein Verkauf','Design preview · AI images and 3D models · No sales')}</small>`;
}

const dismiss = () => `<button class="close" aria-label="${t('Schließen','Close')}" data-action="close">${close}</button>`;
function drawer(title, content) {
  panel.innerHTML=`<div class="panel-top"><h2 id="panelTitle">${title}</h2>${dismiss()}</div>${content}`;
  if (!panel.open) panel.showModal();
}
function menu() {
  drawer(t('Menü','Menu'),`<nav class="menu-items">
    ${sets.map(p=>`<a href="#${p.id}"><span>${p.title}</span><small>${p.line}</small></a>`).join('')}
    <a href="#boxes">${t('Die Boxen','The boxes')}</a>
    <a href="#campaign">${t('Kampagne','Campaign')}</a>
    <a href="/konzept">${t('Markenbuch','Brand book')} ↗</a></nav>`);
}
function showFilm(p, fromClick=true) {
  const title=p.title+' · '+runtime(p);
  cinema.className='movie';
  cinema.innerHTML=`<div class="screen">
    <div class="cinema-head"><h2 id="filmTitle">${title}</h2>${dismiss()}</div>
    <video src="/assets/${p.film}.mp4" playsinline controls poster="${asset(p.poster)}" aria-label="${title}" width="720" height="1280"></video>
    <div class="cinema-bottom"><span>${tr(p.synopsis)}</span><a class="under" href="/assets/${p.film}.mp4?download=1" download aria-label="${t(p.title+' als MP4 herunterladen','Download '+p.title+' as MP4')}">MP4 ↓</a></div>
  </div>`;
  cinema.showModal();
  // Only an explicit play action should start the soundtrack.
  if(fromClick) $('video',cinema).play().catch(()=>{});
}
function showImage(file,text) {
  cinema.className='picture';
  cinema.innerHTML=`<div class="screen">
    <div class="cinema-head"><h2 id="filmTitle">${text}</h2>${dismiss()}</div>
    <img src="${asset(file)}" alt="${text}">
  </div>`;
  cinema.showModal();
}
function stopFilm() {
  const video=$('video',cinema);
  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
    const url=new URL(location.href);
    if(url.searchParams.has('film')) {
      url.searchParams.delete('film');
      history.replaceState(null,'',url);
    }
  }
  cinema.replaceChildren();
}
cinema.addEventListener('close',stopFilm);
document.addEventListener('visibilitychange',()=>{ if (document.hidden) $('video',cinema)?.pause(); });
window.addEventListener('pagehide',()=> $('video',cinema)?.pause());

let timer;
function toast(message) {
  clearTimeout(timer);
  $('#toast').textContent=message;
  timer=setTimeout(()=>$('#toast').textContent='',2900);
}
async function share(p) {
  const title=p.title+' · '+selected[p.id][0];
  const url=urlFor(p.id,selected[p.id][0]);
  try {
    if (navigator.share) { await navigator.share({title,url}); return; }
    await navigator.clipboard.writeText(url);
    toast(t('Link kopiert','Link copied'));
  } catch(e) {
    if(e.name!=='AbortError') drawer(title,`<label>${t('Link kopieren','Copy link')}<input type="text" readonly value="${url.replaceAll('&','&amp;')}"></label>`);
  }
}
function persist() {
  storage.write('trios-v1',bag);
  $('#number').textContent='('+count()+')';
}
function add(p) {
  const id=p.id, finish=selected[id][0];
  const current=bag.find(row=>row.id===id&&row.finish===finish);
  if(current) current.quantity=Math.min(current.quantity+1,99);
  else bag.push({id,quantity:1,finish});
  persist();
  showBag();
}
function download() {
  const body=bag.map(row=>`${row.quantity} × ${byId(row.id).title} — ${row.finish}\n${urlFor(row.id,row.finish)}`);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['+1 by Caro Daur\n\n'+body.join('\n\n')],{type:'text/plain;charset=utf-8'}));
  a.download='plus-one.txt';
  panel.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function form() {
  return `<form id="signup">
    <h3>${t('Zum Launch Bescheid bekommen','Hear about the launch')}</h3>
    <label>E-Mail <input type="email" name="email" autocomplete="email" maxlength="254" required></label>
    <label class="optin"><input type="checkbox" name="consent" required>
    ${t('Ich möchte eine einmalige E-Mail zum Launch und stimme zu, dass meine Adresse und erste Auswahl dafür gespeichert werden.','I agree to the storage of my address and first selection for a single launch email.')}</label>
    <button type="submit" class="primary">${t('Anmelden','Sign up')}</button><p role="status"></p></form>`;
}
function showBag() {
  const rows=bag.map(({id,quantity,finish},i)=>{
    const p=byId(id), v=variant(p,finish);
    return `<div class="row"><a href="${urlFor(id,finish)}"><img src="${asset(v[1])}" alt="${p.title} · ${finish}" width="96" height="120"></a>
      <div><h3>${p.title}</h3><span>${finish} · Sleeve &amp; Box</span>
      <div class="qty"><button data-index="${i}" data-change="-1" aria-label="${t('Weniger','Decrease')}" ${quantity===1?'disabled':''}>−</button>
      ${quantity}<button data-index="${i}" data-change="1" aria-label="${t('Mehr','Increase')}" ${quantity===99?'disabled':''}>+</button>
      <button class="under" data-index="${i}" data-change="0">${t('Entfernen','Remove')}</button></div></div></div>`;
  }).join('');
  drawer(t('Deine Tasche','Your bag')+' ('+count()+')',
    (rows || `<p>${t('Deine Tasche ist noch leer.','Your bag is empty.')}</p>`)
    +`<p class="bag-note">${t('Deine Auswahl bleibt in diesem Browser gespeichert. In der Vorschau sind keine Bestellungen möglich.','Your selection is saved in this browser. Orders are unavailable in this preview.')}</p>
      ${bag.length?`<button class="primary" data-action="download">${t('Auswahl herunterladen','Download selection')} ↓</button>`:''}
      <nav class="bag-nav"><a class="under" href="#match">The Match Trio</a><a class="under" href="#sport">The Match Point</a></nav>${waitlist?form():''}`);
}
function privacy() {
  drawer(t('Datenschutz','Privacy'),`<p>${t('Die Vorschau speichert Sprache und Tasche im lokalen Speicher deines Browsers. Filme werden direkt von dieser Website geladen, sobald du sie öffnest.','This preview saves language and bag selections in local browser storage. Films are loaded from this website when opened.')}</p>
    ${waitlist?`<p>${t('Bei einer freiwilligen Anmeldung werden deine E-Mail-Adresse und die erste Auswahl auf dem Server gespeichert. Das Löschen der Browserdaten betrifft diese Anmeldung nicht.','If you sign up, the server stores your email and first selection. Clearing browser data does not delete your registration.')}</p>`:''}
    <button class="primary" data-action="erase">${t('Lokale Auswahl und Sprache löschen','Clear local selection and language')}</button>`);
}
document.addEventListener('submit',async e=>{
  if(e.target.id!=='signup') return;
  e.preventDefault();
  const el=e.target, button=$('[type=submit]',el), status=$('[role=status]',el);
  button.disabled=true;
  try {
    const response=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({email:el.elements.email.value,consent:el.elements.consent.checked,items:bag})});
    if(!response.ok) throw Error();
    el.replaceChildren(status);
    status.textContent=t('Du stehst auf der Liste.','You’re on the list.');
  } catch {
    status.textContent=t('Anmeldung fehlgeschlagen. Versuche es später erneut.','Sign-up failed. Please try again later.');
    button.disabled=false;
  }
});

document.addEventListener('click',e=>{
  if (e.target===panel || e.target===cinema) {
    const rect=e.target.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom) e.target.close();
    return;
  }
  const link=e.target.closest('a');
  if (link) {
    if(link.dataset.film && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button===0) {
      e.preventDefault();
      const url=new URL(location.href);
      url.searchParams.set('film',link.dataset.film);
      history.replaceState(null,'',url);
      return showFilm(filmById(link.dataset.film));
    }
    if(panel.open) panel.close();
    if (link.getAttribute('href').startsWith('#') && location.search) history.replaceState(null,'','/'+location.hash);
    return;
  }
  const b=e.target.closest('button');
  if(!b) return;
  const d=b.dataset;
  if (d.film) return showFilm(filmById(d.film));
  if (d.save) return add(byId(d.save));
  if (d.share) return share(byId(d.share));
  if (d.zoom) return showImage(...shot(byId(d.zoom)));
  if (d.box) {
    const p=byId(d.box);
    return showImage('box-'+d.box,p.title+' · '+p.variants[p.signature][0]);
  }
  if (d.portrait!==undefined) {
    const [file,,de,english]=portraits[d.portrait];
    return showImage(file,t(de,english)+' · '+t('KI-Motiv','AI image'));
  }
  if (d.variant!==undefined || d.view) {
    const p=byId(b.closest('.edition').id);
    if (d.view) {view[p.id]=d.view;refresh(p);}
    else choose(p,Number(d.variant));
    return;
  }
  if (d.change!==undefined) {
    const i=Number(d.index), delta=Number(d.change);
    if (delta) bag[i].quantity=Math.min(99,Math.max(1,bag[i].quantity+delta));
    else bag.splice(i,1);
    persist();
    showBag();
    ($('[data-index="'+i+'"][data-change="'+delta+'"]:not(:disabled)',panel)||$('.close',panel)).focus({preventScroll:true});
    return;
  }
  switch(d.action) {
    case 'language': en=!en;storage.write('language',en?'en':'de');render();break;
    case 'menu': menu();break;
    case 'bag': showBag();break;
    case 'download': download();break;
    case 'privacy': privacy();break;
    case 'erase':
      try { for(const key of ['bag','language','trios-v1'])localStorage.removeItem('plusone-'+key); } catch {}
      en=false;bag=[];panel.close();
      for(const p of sets){selected[p.id]=p.variants[p.signature];view[p.id]='core';}
      history.replaceState(null,'','/');
      render();break;
    case 'close': b.closest('dialog').close();break;
  }
});
function start() {
  const params=new URLSearchParams(location.search);
  const p=byId(params.get('product')) || (params.has('product')?sets[0]:null);
  const v=variant(p,params.get('finish'));
  if(v){selected[p.id]=v;view[p.id]='look';}
  render();
  const redirect=new Map([['#sets','boxes'],['#accessories','match'],['#accessoires','match'],['#beauty','match'],['#shop','collection'],['#sport-film','sport']]);
  const id=redirect.get(location.hash) || location.hash.slice(1) || p?.id;
  if(id) requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({behavior:'instant'}));
  const screening=filmById(params.get('film'));
  if(screening) showFilm(screening,false);
  fetch('/api/config').then(r=>r.json()).then(data=>{
    waitlist=data.waitlistEnabled===true;
    if (waitlist && panel.open && $('.bag-nav',panel) && !$('#signup',panel)) {
      panel.insertAdjacentHTML('beforeend',form());
    }
  }).catch(()=>{});
}
start();
