const photos=Array.from({length:8},(_,i)=>'./images/house-'+(i+1)+'.jpg');
const interiorPhotos=Array.from({length:8},(_,i)=>'./images/interior-'+(i+1)+'.jpg');

const $=id=>document.getElementById(id);
const houses=[
['Сосны',2,4200,'#ffda4b','#352711','1/1/4/2','♧','Терраса выходит в сосновый лес.'],
['Маяк',4,6200,'#123c76','#fff','1/2/3/4','◉','Дом с панорамным окном у пристани.'],
['Волна',6,8900,'#23dfda','#064842','1/4/4/6','≈','Большая гостиная у озера.'],
['Рябина',2,3900,'#ff5e59','#4a1111','1/6/3/7','✳','Тихая студия в саду.'],
['Луг',4,5400,'#b9ee58','#22370c','4/1/5/3','❋','Светлый дом у луга.'],
['Янтарь',2,4500,'#ff9e49','#542506','3/2/4/4','◒','Компактный дом на западном склоне.'],
['Закат',6,7800,'#ed72bc','#50143d','4/3/5/6','◓','Веранда с видом на закат.'],
['Сирень',4,5900,'#bba5ee','#352153','3/6/5/7','◇','Дом у цветущего сада.']
].map(([name,cap,price,bg,fg,area,icon,desc],id)=>({id,name,cap,price,bg,fg,area,icon,desc}));
const key='bereg.bookings.v1',money=n=>n.toLocaleString('ru-RU')+' ₽';
let chosen=null,bookings=[],blocked=false;
function read(){try{const raw=localStorage.getItem(key);const data=raw===null?[]:JSON.parse(raw);
if(!Array.isArray(data)||!data.every(b=>b&&Number.isInteger(b.id)&&houses[b.id]&&![3,7].includes(b.id)&&typeof b.number==='string'&&Number.isInteger(b.guests)&&b.guests>=1&&b.guests<=houses[b.id].cap&&Number.isInteger(b.nights)&&b.nights>=1&&b.nights<=30&&b.sum===houses[b.id].price*b.nights)||new Set(data.map(b=>b.id)).size!==data.length)throw Error();
bookings=data;blocked=false;$('warning').textContent='';}catch{blocked=true;$('warning').textContent='Не удалось прочитать брони. Проверьте доступ к хранилищу или сбросьте демо.'}}
function save(next){try{localStorage.setItem(key,JSON.stringify(next));bookings=next;return true}catch{$('warning').textContent='Браузер не сохранил изменения.';return false}}
const busy=id=>[3,7].includes(id)||bookings.some(b=>b.id===id);
function quote(){
  const h=houses[chosen]; if(!h)return;
  const guests=$("guests"), nights=$("nights"); guests.max=h.cap;
  $("guestError").textContent=guests.validity.valid?"":"Введите целое число гостей от 1 до "+h.cap+".";
  $("nightError").textContent=nights.validity.valid?"":"Введите целое число ночей от 1 до 30.";
  $("total").textContent=guests.validity.valid&&nights.validity.valid?money(h.price)+" × "+nights.value+" "+(nights.value==1||nights.value==21?"ночь":[2,3,4,22,23,24].includes(+nights.value)?"ночи":"ночей")+" = "+money(h.price*nights.valueAsNumber):"Итого —";
}
const interiorDescriptions = [
  'Деревянная гостиная с высоким треугольным окном и видом на сосны.',
  'Гостиная с тёмно-синим диваном, кухонной зоной и видом на причал.',
  'Гостиная и обеденная зона с панорамным видом на озеро.',
  'Спальная зона с терракотовой стеной и окном в сад.',
  'Гостиная с кухней в зелёных тонах и видом на берёзовую рощу.',
  'Гостиная в тёплых древесных тонах с отдельно стоящим камином.',
  'Гостиная и обеденная зона с большими окнами на закат.',
  'Светлая спальня с сиреневым текстилем и видом на цветущий сад.'
];
let viewedHouse;
let galleryTrigger;
let galleryView = 'inside';

function updateGallery() {
  const h = viewedHouse;
  const inside = galleryView === 'inside';
  $('showInside').setAttribute('aria-pressed', String(inside));
  $('showOutside').setAttribute('aria-pressed', String(!inside));
  $('galleryPhoto').src = inside ? interiorPhotos[h.id] : photos[h.id];
  $('galleryPhoto').alt = inside ? interiorDescriptions[h.id] : 'Фасад дома «' + h.name + '»';
  $('galleryCaption').textContent = inside ? interiorDescriptions[h.id] + ' Пример оформления интерьера.' : 'Вид дома снаружи.';
  const unavailable = busy(h.id);
  $('galleryFacts').textContent = 'До ' + h.cap + ' гостей · ' + money(h.price) + ' за ночь · ' + (unavailable ? 'Занят' : 'Свободен');
  $('galleryBook').hidden = unavailable;
}

function openGallery(h, trigger) {
  const panel = $('gallery');
  viewedHouse = h;
  galleryTrigger = trigger;
  galleryView = 'inside';
  panel.style.setProperty('--house-bg', h.bg);
  panel.style.setProperty('--house-ink', h.fg);
  $('galleryTitle').textContent = h.name;
  updateGallery();
  panel.showModal();
}

$('showInside').onclick = () => { galleryView = 'inside'; updateGallery(); };
$('showOutside').onclick = () => { galleryView = 'outside'; updateGallery(); };
$('closeGallery').onclick = () => $('gallery').close();
$('gallery').onclose = () => {
  if (galleryTrigger?.isConnected) galleryTrigger.focus({preventScroll:true});
};
$('galleryBook').onclick = () => {
  if (busy(viewedHouse.id)) { updateGallery(); return; }
  $('gallery').close();
  chooseHouse(viewedHouse);
};

function chooseHouse(h) {
  chosen = h.id;
  $('showOrders').hidden = true;
  $('guests').value = $('capacity').value;
  $('msg').textContent = '';
  render();
  $('guests').focus();
}

function tileFor(h, status, taken, selected) {
  const card = document.createElement('article');
  card.className = selected ? 'house-card selected' : 'house-card';
  card.style.setProperty('--house-bg', h.bg);
  card.style.setProperty('--house-ink', h.fg);
  card.style.setProperty('--photo-ratio', [2.45, 2.45, 2, 2, 2.8, 2.8, 2.2, 2.2][h.id]);

  const name = document.createElement('h3');
  name.textContent = h.name;
  const preview = document.createElement('button');
  preview.type = 'button';
  preview.className = 'house-preview';
  preview.setAttribute('aria-label', 'Посмотреть дом «' + h.name + '»');
  const img = document.createElement('img');
  img.src = photos[h.id];
  img.alt = '';
  const viewLabel = document.createElement('span');
  viewLabel.textContent = 'Посмотреть дом ↗';
  preview.append(img, viewLabel);
  preview.onclick = () => openGallery(h, preview);

  const footer = document.createElement('footer');
  const price = document.createElement('small');
  price.textContent = money(h.price) + ' / ночь · ' + status;
  footer.append(price);
  if (!taken) {
    const select = document.createElement('button');
    select.type = 'button';
    select.textContent = selected ? 'Выбран' : 'Выбрать';
    select.setAttribute('aria-pressed', String(selected));
    select.onclick = () => chooseHouse(h);
    footer.append(select);
  }
  card.append(name, preview, footer);
  return card;
}

function render(){
  const visible = houses.filter(h => h.cap >= +$('capacity').value && h.price <= +$('limit').value);
  if (chosen !== null && (!visible.some(h => h.id === chosen) || busy(chosen))) {
    chosen = null;
    $('msg').textContent = 'Выбранный дом скрыт фильтрами или уже занят. Выберите другой дом.';
  }
  $('plan').replaceChildren();
  $('list').replaceChildren();
  $('empty').hidden = visible.length > 0;
  for (const h of visible) {
    const selected = chosen === h.id;
    const taken = busy(h.id);
    const status = taken ? '× Занят' : selected ? '✓ Выбран' : '○ Свободен';
    $('plan').append(tileFor(h, status, taken, selected));

    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'row';
    row.disabled = taken;
    row.setAttribute('aria-pressed', String(selected));
    row.textContent = h.name + ' · до ' + h.cap + ' гостей · ' + money(h.price) + ' · ' + status;
    row.onclick = () => chooseHouse(h);
    $('list').append(row);
  }
  if ($('gallery').open) updateGallery();
  const h=houses[chosen];document.querySelector('aside').hidden=!h;if(h){const panel=document.querySelector('aside');panel.style.setProperty('--accent',h.bg);panel.style.setProperty('--tint','color-mix(in srgb,'+h.bg+' 18%,white)');$('photo').src=photos[h.id];$('photo').alt=h.desc} $('title').textContent=h?.name??'Выберите дом';$('detail').textContent=h?h.desc+' До '+h.cap+' гостей · '+money(h.price)+' за ночь.':'Выберите свободный дом на схеме или в списке.';quote();
$('orders').replaceChildren();if(!bookings.length)$('orders').textContent=blocked?'Список броней недоступен.':'Пока нет броней.';
for(const b of bookings){const p=document.createElement('p');p.className='booking';p.style.setProperty('--accent',houses[b.id].bg);p.textContent='№ '+b.number+' · '+houses[b.id].name+' · гостей: '+b.guests+' · ночей: '+b.nights+' · '+money(b.sum);const cancel=document.createElement('button');cancel.className='plain';cancel.textContent='Отменить';cancel.onclick=()=>{read();if(!blocked&&save(bookings.filter(x=>x.number!==b.number)))$('msg').textContent='Бронь отменена.';render()};p.append(cancel);$('orders').append(p)}}
$('form').oninput=quote;$('form').onsubmit=e=>{e.preventDefault();read();if(blocked)return;const h=houses[chosen];if(!h||busy(h.id)){render();$('msg').textContent='Выберите свободный дом.';return}const guests=$('guests').valueAsNumber,nights=$('nights').valueAsNumber;quote();if(!$('form').reportValidity())return;
const number=Date.now().toString(36).toUpperCase();if(save([...bookings,{id:h.id,name:h.name,number,guests,nights,sum:h.price*nights}])){chosen=null;render();$('msg').textContent='Бронь № '+number+' оформлена.';$('showOrders').hidden=false;$('showOrders').focus()}};
$('capacity').onchange=$('limit').onchange=render;$('clear').onclick=()=>{$('capacity').selectedIndex=$('limit').selectedIndex=0;render()};$('reset').onclick=()=>{if(confirm('Удалить все ваши учебные брони?')&&save([])){read();chosen=null;render();$('msg').textContent='Демо сброшено.'}};window.addEventListener('storage',()=>{read();render()});read();render();
