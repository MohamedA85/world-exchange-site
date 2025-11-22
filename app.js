// World Exchange app.js - Dark Modern
const REFRESH_SECONDS = 20;
const capitals = [
  {city:"Washington", tz:"America/New_York"},
  {city:"London", tz:"Europe/London"},
  {city:"Paris", tz:"Europe/Paris"},
  {city:"Tokyo", tz:"Asia/Tokyo"},
  {city:"Beijing", tz:"Asia/Shanghai"},
  {city:"Algiers", tz:"Africa/Algiers"},
  {city:"Dubai", tz:"Asia/Dubai"},
  {city:"Sydney", tz:"Australia/Sydney"}
];

const tickerSymbols = [
  {label:"S&P 500", symbol:"^GSPC"},
  {label:"NASDAQ", symbol:"^IXIC"},
  {label:"DOW J", symbol:"^DJI"},
  {label:"EUR/USD", symbol:"EURUSD"},
  {label:"GOLD", symbol:"XAUUSD"},
  {label:"BTC", symbol:"bitcoin"}
];

function fmtTimeForTZ(tz){
  try{
    return new Intl.DateTimeFormat('en-GB', {
      hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false, timeZone:tz
    }).format(new Date());
  }catch(e){
    return '—';
  }
}

function renderWorldClock(){
  const el = document.getElementById('world-clock');
  if(!el) return;
  el.innerHTML = capitals.map(c=>`<div class="wc-item"><strong style="color:var(--title)">${c.city}</strong> <div>${fmtTimeForTZ(c.tz)}</div></div>`).join('');
}
setInterval(renderWorldClock,1000);
renderWorldClock();

let counter = REFRESH_SECONDS;
function tickCounter(){
  const el = document.getElementById('refreshCounter');
  if(el) el.textContent = counter;
  if(counter<=0){
    fetchAllData();
    counter = REFRESH_SECONDS;
  } else counter--;
}
setInterval(tickCounter,1000);
tickCounter();

async function fetchAllData(){
  fetchTickerPreview();
  fetchForex();
  fetchCrypto();
  fetchCommodities();
  fetchNewsPreview();
}

// ticker preview (demo)
function fetchTickerPreview(){
  const el = document.getElementById('globalTicker');
  if(!el) return;
  const html = tickerSymbols.map(t=>{
    const change = (Math.random()*2-1).toFixed(2);
    const cls = change>=0 ? 'up' : 'down';
    return `<div class="tick-item"><div><strong>${t.label}</strong></div><div class="${cls}">${change}%</div></div>`;
  }).join('');
  el.innerHTML = html;
}

// forex using exchangerate.host
async function fetchForex(){
  const el = document.getElementById('forexPreview');
  if(!el) return;
  try{
    const res = await fetch('https://api.exchangerate.host/latest?base=USD');
    const data = await res.json();
    const rows = ['EUR','GBP','JPY','DZD','CNY'].map(cur=>{
      const rate = (data.rates[cur]||0).toFixed(4);
      return `<div class="kv"><div><strong>${cur}/USD</strong></div><div>${rate}</div></div>`;
    }).join('');
    el.innerHTML = rows;
  }catch(e){
    el.innerHTML = 'Forex data unavailable.';
  }
}

// crypto using CoinGecko
async function fetchCrypto(){
  const el = document.getElementById('cryptoPreview');
  if(!el) return;
  try{
    const coins = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,cardano,tether,binancecoin&vs_currencies=usd&include_24hr_change=true').then(r=>r.json());
    const preview = Object.keys(coins).map(k=>{
      const p = coins[k];
      const ch = (p.usd_24h_change||0).toFixed(2);
      const cls = ch>=0 ? 'up':'down';
      return `<div class="kv"><div><strong>${k.toUpperCase()}</strong></div><div>$${p.usd} <span class="${cls}">${ch}%</span></div></div>`;
    }).join('');
    el.innerHTML = preview;
  }catch(e){
    el.innerHTML = 'Crypto API unavailable.';
  }
}

// commodities (demo values)
async function fetchCommodities(){
  const el = document.getElementById('commoditiesPreview');
  if(!el) return;
  const sample = [
    {name:'Gold (XAU)', price:'1,980.50', change: +0.12},
    {name:'Silver (XAG)', price:'23.14', change: -0.40},
    {name:'Brent Oil', price:'82.30', change: +1.05},
    {name:'WTI Oil', price:'77.90', change: -0.55}
  ];
  el.innerHTML = sample.map(s=>`<div class="kv"><div><strong>${s.name}</strong></div><div>$${s.price} <span class="${s.change>=0?'up':'down'}">${s.change}%</span></div></div>`).join('');
}

// news preview (demo)
function fetchNewsPreview(){
  const el = document.getElementById('latestNews');
  if(!el) return;
  const demo = [
    {t:'Global markets edge higher after central bank signals', s:'Markets react to comments from major central banks...'},
    {t:'Oil steadies amid supply concerns', s:'Brent and WTI show mixed moves as inventories shift...'},
    {t:'USD slips against major peers', s:'Currency markets adjust to new macro data...'}
  ];
  el.innerHTML = demo.map(n=>`<article><strong>${n.t}</strong><p>${n.s}</p></article>`).join('');
}

fetchAllData();
setInterval(fetchAllData, REFRESH_SECONDS * 1000);

document.getElementById('year').textContent = new Date().getFullYear();
