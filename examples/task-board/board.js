import {address,states,snapshot} from './rpc.mjs';
const get = id => document.getElementById(id);
const scan = 'https://basescan.org/address/'+address;
get('contract').href = scan;
get('contract').textContent = address;
const filter = get('filter');
for(const name of states.slice(1)) filter.add(new Option(name,name));
let data, source;
function element(tag,text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function render() {
  if (!data) return;
  const main = document.querySelector('main');
  main.replaceChildren();
  const visible = data.tasks.filter(t=>filter.value==='All'||filter.value===t.status);
  get('notice').textContent = visible.length+' of '+data.tasks.length+' tasks · Block '+data.block+' · '+source;
  if (!visible.length) main.append(element('p','No tasks match this filter.'));
  for (const t of visible) {
    const card = document.createElement('article');
    if(t.status==='Open') card.className='open';
    const title = element('h2','Task #'+t.id);
    title.append(element('span',t.status),element('strong',t.amount+' USDC in escrow'));
    const list = document.createElement('dl');
    const seconds = (t.deadline-Date.now())/1000;
    const [unit,size] = Math.abs(seconds)>=86400 ? ['day',86400] :
      Math.abs(seconds)>=3600 ? ['hour',3600] : ['minute',60];
    const relative = new Intl.RelativeTimeFormat('en').format(Math.round(seconds/size),unit);
    const fields = {Deadline:new Date(t.deadline).toUTCString().replace('GMT','UTC')+' ('+relative+')',
      Poster:t.poster,Worker:t.worker,specHash:t.specHash};
    for(const [key,value] of Object.entries(fields)) list.append(element('dt',key),element('dd',value));
    const link = element('a','Verify task #'+t.id+' on BaseScan ↗');
    link.href = scan+'#readContract';
    card.append(title,list,link);
    main.append(card);
  }
}
async function refresh() {
  get('refresh').disabled = filter.disabled = true;
  get('notice').textContent = 'Reading Base mainnet…';
  data = null;
  document.querySelector('main').replaceChildren();
  for (const url of new Set([get('endpoint').value.trim(),'https://base-rpc.publicnode.com'])) {
    try {
      data = await snapshot(url);
      source = new URL(url).hostname;
      break;
    } catch {
      get('notice').textContent = 'RPC unavailable. Trying fallback…';
    }
  }
  get('refresh').disabled = filter.disabled = false;
  if (data) render();
  else get('notice').textContent = 'Unable to load Base tasks. Check the endpoint or refresh after a minute.';
}
filter.onchange = render;
get('refresh').onclick = refresh;
refresh();
