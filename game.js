// ═══════════════════════════════════════════════════════════
//  LakeChill  —  640×360  side-view pixel fishing
//  Styled after the Fish n' Chill gameplay screenshot
// ═══════════════════════════════════════════════════════════

const canvas = document.getElementById('c');
const ctx    = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const VW = 640, VH = 360;
let   SCALE = 4;

const buf = document.createElement('canvas');
buf.width = VW; buf.height = VH;
const B   = buf.getContext('2d');
B.imageSmoothingEnabled = false;

function resize(){
  SCALE = Math.min(Math.floor(window.innerWidth/VW), Math.floor(window.innerHeight/VH));
  SCALE = Math.max(SCALE, 1);
  canvas.width  = VW*SCALE;
  canvas.height = VH*SCALE;
  ctx.imageSmoothingEnabled = false;
}
resize();
window.addEventListener('resize', resize);

// ── pixel primitive ──
function px(x,y,w,h,c){ B.fillStyle=c; B.fillRect(~~x,~~y,w,h); }
function clamp(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
function lerp2(a,m,b,t){ return (1-t)*(1-t)*a+2*(1-t)*t*m+t*t*b; }
function shd(hex,a){ return '#'+[1,3,5].map(i=>clamp(parseInt(hex.slice(i,i+2),16)+a,0,255).toString(16).padStart(2,'0')).join(''); }

// ══════════════════════
//  PALETTE — teal lake world
// ══════════════════════
const C = {
  // Sky
  skyT:'#4a9ab0', skyM:'#3a8aa0', skyB:'#2a7a90',
  // Mountains
  mtn1:'#2a5868', mtn2:'#1e4858', mtn3:'#162e3a',
  // Trees — multiple layers of dark pine
  tr0:'#1a3828', tr1:'#223a28', tr2:'#1a3020', tr3:'#122818',
  trTop:'#2a4830', trMid:'#1e3820',
  // Ground / shore
  shore1:'#3a5838', shore2:'#2e4828', shore3:'#223820',
  // Flowers / details
  flr1:'#e06080', flr2:'#f080a0', flr3:'#c04860',
  flr4:'#e8c040', flr5:'#d8a830',
  // Rocks
  rock1:'#6a7878', rock2:'#4a5858', rock3:'#3a4848',
  // Water — rich teal
  wat0:'#2888a8', wat1:'#2070a0', wat2:'#186090', wat3:'#104870',
  watFm:'#60b8d0', watHi:'#80d0e8',
  // Boat wood
  bw1:'#b87040', bw2:'#906030', bw3:'#704820', bwDk:'#502e10',
  // Character
  skin:'#f0c880', hair:'#f0d040', // blonde
  shirt1:'#7840a8', shirt2:'#5828a0',  // purple shirt like screenshot
  pants1:'#e0e0e8', pants2:'#c0c0d0',
  // HUD
  hudBg:'#e8e0c0', hudBd:'#8a7848', hudDk:'#5a4828',
  hudTxt:'#3a2808', hudCoin:'#e09020',
  // Reeling bar
  barBg:'#f0e8d0', barBd:'#9a8858', barFill:'#c02828', barTrack:'#c04830',
  // Tension bar (right side)
  tenGrn:'#40a830', tenYel:'#d0a020', tenRed:'#c02820', tenBg:'#1a3040', tenBd:'#3a6080',
  // UI text
  white:'#f8f8f0', offwht:'#e8e0c8',
};

// ══════════════════════
//  PIXEL FONT
// ══════════════════════
const GL = {
  ' ':[[0,0,0]],'A':[[0,1,1,0],[1,0,0,1],[1,1,1,1],[1,0,0,1],[1,0,0,1]],
  'B':[[1,1,1,0],[1,0,0,1],[1,1,1,0],[1,0,0,1],[1,1,1,0]],
  'C':[[0,1,1,1],[1,0,0,0],[1,0,0,0],[1,0,0,0],[0,1,1,1]],
  'D':[[1,1,1,0],[1,0,0,1],[1,0,0,1],[1,0,0,1],[1,1,1,0]],
  'E':[[1,1,1,1],[1,0,0,0],[1,1,1,0],[1,0,0,0],[1,1,1,1]],
  'F':[[1,1,1,1],[1,0,0,0],[1,1,1,0],[1,0,0,0],[1,0,0,0]],
  'G':[[0,1,1,1],[1,0,0,0],[1,0,1,1],[1,0,0,1],[0,1,1,0]],
  'H':[[1,0,0,1],[1,0,0,1],[1,1,1,1],[1,0,0,1],[1,0,0,1]],
  'I':[[1,1,1],[0,1,0],[0,1,0],[0,1,0],[1,1,1]],
  'J':[[0,0,1,1],[0,0,0,1],[0,0,0,1],[1,0,0,1],[0,1,1,0]],
  'K':[[1,0,0,1],[1,0,1,0],[1,1,0,0],[1,0,1,0],[1,0,0,1]],
  'L':[[1,0,0,0],[1,0,0,0],[1,0,0,0],[1,0,0,0],[1,1,1,1]],
  'M':[[1,0,0,0,1],[1,1,0,1,1],[1,0,1,0,1],[1,0,0,0,1],[1,0,0,0,1]],
  'N':[[1,0,0,1],[1,1,0,1],[1,0,1,1],[1,0,0,1],[1,0,0,1]],
  'O':[[0,1,1,0],[1,0,0,1],[1,0,0,1],[1,0,0,1],[0,1,1,0]],
  'P':[[1,1,1,0],[1,0,0,1],[1,1,1,0],[1,0,0,0],[1,0,0,0]],
  'Q':[[0,1,1,0],[1,0,0,1],[1,0,1,1],[1,0,0,1],[0,1,1,1]],
  'R':[[1,1,1,0],[1,0,0,1],[1,1,1,0],[1,0,1,0],[1,0,0,1]],
  'S':[[0,1,1,1],[1,0,0,0],[0,1,1,0],[0,0,0,1],[1,1,1,0]],
  'T':[[1,1,1,1,1],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'U':[[1,0,0,1],[1,0,0,1],[1,0,0,1],[1,0,0,1],[0,1,1,0]],
  'V':[[1,0,0,0,1],[1,0,0,0,1],[0,1,0,1,0],[0,1,0,1,0],[0,0,1,0,0]],
  'W':[[1,0,0,0,1],[1,0,0,0,1],[1,0,1,0,1],[1,1,0,1,1],[1,0,0,0,1]],
  'X':[[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,1,0,1,0],[1,0,0,0,1]],
  'Y':[[1,0,0,0,1],[0,1,0,1,0],[0,0,1,0,0],[0,0,1,0,0],[0,0,1,0,0]],
  'Z':[[1,1,1,1],[0,0,0,1],[0,0,1,0],[0,1,0,0],[1,1,1,1]],
  '0':[[0,1,1,0],[1,0,0,1],[1,0,0,1],[1,0,0,1],[0,1,1,0]],
  '1':[[0,1,0],[1,1,0],[0,1,0],[0,1,0],[1,1,1]],
  '2':[[0,1,1,0],[1,0,0,1],[0,0,1,0],[0,1,0,0],[1,1,1,1]],
  '3':[[1,1,1,0],[0,0,0,1],[0,1,1,0],[0,0,0,1],[1,1,1,0]],
  '4':[[1,0,0,1],[1,0,0,1],[1,1,1,1],[0,0,0,1],[0,0,0,1]],
  '5':[[1,1,1,1],[1,0,0,0],[1,1,1,0],[0,0,0,1],[1,1,1,0]],
  '6':[[0,1,1,0],[1,0,0,0],[1,1,1,0],[1,0,0,1],[0,1,1,0]],
  '7':[[1,1,1,1],[0,0,0,1],[0,0,1,0],[0,1,0,0],[1,0,0,0]],
  '8':[[0,1,1,0],[1,0,0,1],[0,1,1,0],[1,0,0,1],[0,1,1,0]],
  '9':[[0,1,1,0],[1,0,0,1],[0,1,1,1],[0,0,0,1],[0,1,1,0]],
  '.':[[0],[0],[0],[0],[1]],':':[[0],[1],[0],[1],[0]],
  '!':[[1],[1],[1],[0],[1]],'/':[[0,0,1],[0,1,0],[0,1,0],[1,0,0],[1,0,0]],
  '-':[[0,0,0],[1,1,1],[0,0,0],[0,0,0],[0,0,0]],
  '+':[[0,1,0],[1,1,1],[0,1,0],[0,0,0],[0,0,0]],
  '$':[[0,1,1,1],[1,1,0,0],[0,1,1,0],[0,0,1,1],[1,1,1,0]],
  '~':[[0,1,0,1],[1,0,1,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],
  '>':[[1,0,0],[0,1,0],[0,0,1],[0,1,0],[1,0,0]],
  '<':[[0,0,1],[0,1,0],[1,0,0],[0,1,0],[0,0,1]],
  '%':[[1,0,0,1],[0,0,1,0],[0,1,0,0],[1,0,0,1],[0,0,0,0]],
  '(':[[0,1,1],[1,0,0],[1,0,0],[1,0,0],[0,1,1]],
  ')':[[1,1,0],[0,0,1],[0,0,1],[0,0,1],[1,1,0]],
  'K':[[1,0,0,1],[1,0,1,0],[1,1,0,0],[1,0,1,0],[1,0,0,1]],
};
function gw(c){ const g=GL[c.toUpperCase()]||GL[' ']; return g[0].length; }
function tw(s,sc=1){ let w=0; for(const c of s) w+=(gw(c)+1)*sc; return w-sc; }
function txt(s,x,y,col='#f8f8f0',sc=1){
  let cx=~~x;
  for(const ch of s){
    const g=GL[ch.toUpperCase()]||GL[' '];
    for(let r=0;r<g.length;r++) for(let cc=0;cc<g[r].length;cc++) if(g[r][cc]) px(cx+cc*sc,y+r*sc,sc,sc,col);
    cx+=(g[0].length+1)*sc;
  }
}
function txtC(s,cx,y,col,sc=1){ txt(s,cx-~~(tw(s,sc)/2),y,col,sc); }
function txtR(s,rx,y,col,sc=1){ txt(s,rx-tw(s,sc),y,col,sc); }

// ══════════════════════════════════════════════
//  FISH DATA
// ══════════════════════════════════════════════
const FISH = [
  { id:0, name:'PERCH',     label:'TINY PERCH',  rarity:'COMMON',   value:5,   rod:1, pull:.38,
    b:'#c84820',bel:'#e8c080',fn:'#a83010',ey:'#1a1008',sh:'#f8d090' },
  { id:1, name:'BASS',      label:'LAKE BASS',   rarity:'UNCOMMON', value:20,  rod:1, pull:.65,
    b:'#386830',bel:'#b8d890',fn:'#284820',ey:'#1a1008',sh:'#d0f0a0' },
  { id:2, name:'CARP',      label:'GOLDEN CARP', rarity:'RARE',     value:60,  rod:2, pull:.88,
    b:'#c89820',bel:'#f8e890',fn:'#a07010',ey:'#1a1008',sh:'#fff0a0' },
  { id:3, name:'PIKE',      label:'SHADOW PIKE', rarity:'RARE',     value:120, rod:3, pull:1.3,
    b:'#304878',bel:'#a0b8d8',fn:'#182840',ey:'#f8a000',sh:'#c0d8f8' },
  { id:4, name:'LEVIATHAN', label:'LEVIATHAN',   rarity:'LEGEND',   value:400, rod:4, pull:1.82,
    b:'#780a98',bel:'#d090f8',fn:'#500870',ey:'#f8e000',sh:'#f8c0ff' },
];
const RAR = { COMMON:{t:'#a09080',bg:'#706858'},UNCOMMON:{t:'#a07828',bg:'#806020'},RARE:{t:'#4888d0',bg:'#285890'},LEGEND:{t:'#d09020',bg:'#805808'} };

// ══════════════════════════════════════════════
//  ZONES
// ══════════════════════════════════════════════
const ZONES = [
  { name:'DOCK AREA',   fish:['PERCH','PERCH','BASS'],             biteMin:2000,biteMax:5000,  x:0,    w:.26 },
  { name:'REEDS',       fish:['PERCH','BASS','BASS','CARP'],       biteMin:1500,biteMax:4200,  x:.26,  w:.20 },
  { name:'OPEN LAKE',   fish:['BASS','CARP','CARP','PIKE'],        biteMin:3000,biteMax:7000,  x:.46,  w:.28 },
  { name:'DEEP TRENCH', fish:['PIKE','PIKE','LEVIATHAN'],          biteMin:5000,biteMax:12000, x:.74,  w:.26 },
];

// ══════════════════════════════════════════════
//  SHOP
// ══════════════════════════════════════════════
const SHOP = {
  rods:[
    {level:1,name:'STARTER ROD',  bonus:0,  price:0,  note:'+0 TENSION'},
    {level:2,name:'ANGLER ROD',   bonus:10, price:100,note:'+10 TENSION'},
    {level:3,name:'PRO ROD',      bonus:20, price:250,note:'+20 TENSION'},
    {level:4,name:'LEGEND ROD',   bonus:35, price:500,note:'+35 TENSION'},
  ],
  lines:[
    {strength:1,name:'THIN LINE', maxT:100,price:0,  note:'100 MAX'},
    {strength:2,name:'BRAID LINE',maxT:125,price:120,note:'125 MAX'},
    {strength:3,name:'TITAN WIRE',maxT:150,price:300,note:'150 MAX'},
  ],
  lures:[
    {type:'Basic',    name:'BASIC FLOAT',price:0,  note:'UNIVERSAL'},
    {type:'Worm',     name:'WORM LURE',  price:40, note:'BASS+'},
    {type:'Shiny',    name:'SHINY SPOON',price:80, note:'CARP+'},
    {type:'Deep',     name:'DEEP JIG',   price:150,note:'DEEP FISH'},
    {type:'Legendary',name:'MYTHIC BAIT',price:300,note:'LEGEND+'},
  ],
  storage:[
    {slots:10,name:'SMALL COOLER',price:0,  note:'10 FISH'},
    {slots:20,name:'MED COOLER',  price:150,note:'20 FISH'},
    {slots:30,name:'LARGE COOLER',price:300,note:'30 FISH'},
  ],
};

// ══════════════════════════════════════════════
//  PLAYER
// ══════════════════════════════════════════════
const PL = { x:130,y:0,spd:1.4,money:0,inventory:[],rod:1,line:1,lure:'Basic',ownedLures:['Basic'],slots:10,totalCaught:0 };
const catchLog = {};

// ══════════════════════════════════════════════
//  FISHING STATE
// ══════════════════════════════════════════════
const FS = {IDLE:'IDLE',CAST:'CAST',WAIT:'WAIT',BITE:'BITE',REEL:'REEL',CAUGHT:'CAUGHT',BREAK:'BREAK'};
const F = { state:FS.IDLE, bobX:0,bobY:0,castT:0,tgtX:0,tgtY:0, biteT:0,tension:0, fish:null, fX:0,fY:0,fDX:0,fDY:0,fPull:0,fPhase:0, breakT:0,lineT:0, ripples:[], splashParts:[] };

// Fish position on REEL bar (0..1, where 0=player side, 1=far)
let fishBarPos = 0.85;   // starts far, reel it left
let fishBarVel = 0;
let fishBarTarget = 0.85;

// ══════════════════════════════════════════════
//  PARTICLES
// ══════════════════════════════════════════════
const PARTS = [];
function spawnPx(x,y,n,col,spd=1.5){
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2;
    PARTS.push({x,y,vx:Math.cos(a)*spd*Math.random(),vy:Math.sin(a)*spd*Math.random()-.6,life:1,decay:.04+Math.random()*.04,col,r:1+Math.random()*2});
  }
}

// ══════════════════════════════════════════════
//  IDLE + INPUT
// ══════════════════════════════════════════════
const IDLE = {on:false,t:0,interval:7000};
const KEYS = {};
window.addEventListener('keydown',e=>{ KEYS[e.code]=true; if(e.code==='Space') e.preventDefault(); onKey(e.code); });
window.addEventListener('keyup',  e=>{ KEYS[e.code]=false; });

const UI = { panel:null,shopTab:'rods',msg:'',msgT:0,popup:null,popT:0 };
function setMsg(m){ UI.msg=m; UI.msgT=260; }

function onKey(code){
  if(code==='KeyI')   UI.panel = UI.panel==='inv'  ? null : 'inv';
  if(code==='KeyS')   tryShop();
  if(code==='KeyL')   UI.panel = UI.panel==='log'  ? null : 'log';
  if(code==='KeyT')   toggleIdle();
  if(code==='Escape') UI.panel=null;
  if(code==='Space'){
    if(UI.panel){UI.panel=null;return;}
    if(F.state===FS.IDLE) doCast();
  }
  if(UI.panel==='shop'){
    const tabs=['rods','lines','lures','storage'];
    if(code==='Tab'){ const i=tabs.indexOf(UI.shopTab); UI.shopTab=tabs[(i+1)%tabs.length]; }
    const n=parseInt(code.replace('Digit','').replace('Numpad',''));
    if(n>=1&&n<=5) tryBuy(SHOP[UI.shopTab]?.[n-1]);
    if(code==='KeyB') doSellAll();
  }
  if(UI.panel==='inv'&&(code==='KeyS'||code==='Enter')) doSellAll();
}

// ══════════════════════════════════════════════
//  WORLD HELPERS
// ══════════════════════════════════════════════
// Side-scroll: water is a horizontal band in the middle-lower area
const WY  = ()=> ~~(VH * 0.56);  // waterline y
const BOT = ()=> VH;
function getZone(){ const p=PL.x/VW; for(const z of ZONES) if(p>=z.x&&p<z.x+z.w) return z; return ZONES[0]; }

// ══════════════════════════════════════════════
//  FISHING LOGIC
// ══════════════════════════════════════════════
function doCast(){
  if(PL.inventory.length>=PL.slots){setMsg('BOAT FULL — SELL FISH AT DOCK');return;}
  F.state=FS.CAST; F.castT=0;
  // Cast direction: to the right of player, into the water
  F.tgtX=clamp(PL.x+80+Math.random()*120, PL.x+60, VW-20);
  F.tgtY=WY()+8+Math.random()*20;
  setMsg('');
}

function updateCast(dt){
  F.castT+=dt*.003;
  const t=Math.min(F.castT,1);
  const sx=PL.x+14, sy=WY()-30;
  F.bobX=lerp2(sx,(sx+F.tgtX)/2,F.tgtX,t);
  F.bobY=lerp2(sy,sy-60,F.tgtY,t);
  if(t>=1){
    F.bobX=F.tgtX; F.bobY=F.tgtY;
    F.ripples.push({x:F.bobX,y:F.bobY,r:2,life:1});
    spawnPx(F.bobX,F.bobY,8,C.watFm,1.5);
    F.state=FS.WAIT;
    const z=getZone();
    F.biteT=z.biteMin+Math.random()*(z.biteMax-z.biteMin);
    setMsg('WAITING FOR A BITE...');
  }
}

function updateWait(dt){
  F.biteT-=dt;
  if(F.biteT<=0){
    const z=getZone();
    const nm=z.fish[~~(Math.random()*z.fish.length)];
    let fd=FISH.find(f=>f.name===nm&&f.rod<=PL.rod)||FISH.filter(f=>f.rod<=PL.rod)[0]||FISH[0];
    F.fish=fd; F.tension=0;
    F.fX=F.bobX+12; F.fY=F.bobY;
    F.fPull=fd.pull; F.fPhase=0; F.lineT=0;
    fishBarPos=0.82+Math.random()*.12;
    fishBarVel=0;
    F.ripples.push({x:F.bobX,y:F.bobY,r:3,life:1.4});
    spawnPx(F.bobX,F.bobY,12,C.watHi,2);
    F.state=FS.BITE;
    setMsg('FISH ON!  HOLD SPACE TO REEL!');
  }
}

function updateBite(dt){ F.lineT+=dt; if(F.lineT>350){F.lineT=0;F.state=FS.REEL;} }

function updateReel(dt){
  const maxT=100+(PL.line-1)*25+(PL.rod-1)*10;
  const rod=1.3+PL.rod*.28;
  const holding=KEYS['Space']||KEYS['KeyZ'];

  // Fish bar pos: 0=caught, 1=escaped far
  // Player reels when holding → fish moves left (pos decreases)
  // Fish fights → tries to go right
  F.fPhase+=dt;
  if(F.fPhase>500+Math.random()*900){
    F.fPhase=0;
    F.fPull=F.fish.pull*(0.5+Math.random()*1.0);
    fishBarTarget=clamp(fishBarTarget+(Math.random()-.3)*.25, 0.05, 0.95);
  }

  const fishFightSpeed=F.fPull*.0008*dt;
  const reelSpeed=rod*.0012*dt;

  if(holding){
    fishBarPos-=reelSpeed;
    F.tension+=F.fPull*.035*dt*.04;
  } else {
    fishBarPos+=fishFightSpeed*.7;
    F.tension=Math.max(0,F.tension-.7*dt*.04);
  }
  fishBarPos+=fishFightSpeed*.4;
  fishBarPos=clamp(fishBarPos,0,1.02);

  // Tension update
  F.tension=clamp(F.tension,0,maxT+5);

  // Fish escaped
  if(fishBarPos>=1.0){doBreak();return;}

  // Caught!
  if(fishBarPos<=0.0){doCatch();return;}

  // Break from tension
  if(F.tension>=maxT){doBreak();return;}

  // World fish position follows bar
  F.fX=clamp(F.bobX+fishBarPos*180, F.bobX+10, VW-10);
  F.fY=F.bobY+(Math.sin(TICK*.04)*3);
}

function doBreak(){
  F.state=FS.BREAK; F.breakT=160;
  spawnPx(F.bobX,F.bobY,18,'#e05040',2.2);
  setMsg('LINE BROKE — FISH ESCAPED!');
}

function doCatch(){
  const fd=F.fish; F.state=FS.CAUGHT;
  PL.inventory.push({...fd,ts:Date.now()}); PL.money+=fd.value; PL.totalCaught++;
  if(!catchLog[fd.id]) catchLog[fd.id]={count:0};
  catchLog[fd.id].count++;
  spawnPx(F.fX,F.fY,24,C.hudCoin,2.5);
  UI.popup=fd; UI.popT=160;
  setMsg('');
  setTimeout(()=>{F.state=FS.IDLE;setMsg('PRESS SPACE TO CAST!');},2400);
}

function toggleIdle(){ IDLE.on=!IDLE.on; IDLE.t=IDLE.interval; setMsg(IDLE.on?'IDLE MODE ON':'IDLE MODE OFF'); }
function tryShop(){ if(getZone().name!=='DOCK AREA'){setMsg('SHOP IS AT THE DOCK!');return;} UI.panel=UI.panel==='shop'?null:'shop'; }
function doSellAll(){ const t=PL.inventory.reduce((s,f)=>s+f.value,0); PL.money+=t; PL.inventory=[]; setMsg('SOLD ALL FOR $'+t+'!'); UI.panel=null; }
function isOwned(i){ if('level' in i) return PL.rod>=i.level; if('strength' in i) return PL.line>=i.strength; if('type' in i) return PL.ownedLures.includes(i.type); if('slots' in i) return PL.slots>=i.slots; return false; }
function tryBuy(item){ if(!item||isOwned(item)){setMsg('ALREADY OWNED!');return;} if(PL.money<item.price){setMsg('NOT ENOUGH COINS!');return;} PL.money-=item.price; applyItem(item); }
function applyItem(i){ if('level' in i){PL.rod=i.level;setMsg('BOUGHT '+i.name+'!');} if('strength' in i){PL.line=i.strength;setMsg('BOUGHT '+i.name+'!');} if('type' in i){PL.ownedLures.push(i.type);PL.lure=i.type;setMsg('EQUIPPED '+i.name+'!');} if('slots' in i){PL.slots=i.slots;setMsg('UPGRADED STORAGE!');} }

// ══════════════════════════════════════════════
//  UPDATE
// ══════════════════════════════════════════════
function update(dt){
  if(!UI.panel){
    if(KEYS['ArrowLeft']||KEYS['KeyA'])  PL.x-=PL.spd*(dt/16);
    if(KEYS['ArrowRight']||KEYS['KeyD']) PL.x+=PL.spd*(dt/16);
  }
  PL.x=clamp(PL.x,10,VW-40);
  PL.y=WY()-28;

  switch(F.state){
    case FS.CAST:  updateCast(dt);  break;
    case FS.WAIT:  updateWait(dt);  break;
    case FS.BITE:  updateBite(dt);  break;
    case FS.REEL:  updateReel(dt);  break;
    case FS.BREAK: F.breakT-=dt*.06; if(F.breakT<=0){F.state=FS.IDLE;setMsg('PRESS SPACE TO CAST!');} break;
  }

  // Idle auto-fish
  if(IDLE.on&&F.state===FS.IDLE&&PL.inventory.length<PL.slots){
    IDLE.t-=dt;
    if(IDLE.t<=0){
      IDLE.t=IDLE.interval+Math.random()*3000;
      if(Math.random()<.65){
        const z=getZone(),nm=z.fish[~~(Math.random()*z.fish.length)];
        const fd=FISH.find(f=>f.name===nm&&f.rod<=PL.rod)||FISH[0];
        PL.inventory.push({...fd,ts:Date.now()}); PL.money+=~~(fd.value*.6); PL.totalCaught++;
        if(!catchLog[fd.id]) catchLog[fd.id]={count:0}; catchLog[fd.id].count++;
        spawnPx(PL.x+14,WY()-20,8,C.hudCoin,1.5);
        setMsg('IDLE: CAUGHT '+fd.label+'!');
      }
    }
  }

  // Ripples
  for(let i=F.ripples.length-1;i>=0;i--){ const r=F.ripples[i]; r.r+=.1; r.life-=.018; if(r.life<=0) F.ripples.splice(i,1); }
  // Particles
  for(let i=PARTS.length-1;i>=0;i--){ const p=PARTS[i]; p.x+=p.vx; p.y+=p.vy; p.vy+=.05; p.life-=p.decay; if(p.life<=0) PARTS.splice(i,1); }
  if(UI.msgT>0) UI.msgT-=dt*.06;
  if(UI.popT>0) UI.popT-=dt*.06; else UI.popup=null;
  if(UI.panel==='shop'&&getZone().name!=='DOCK AREA') UI.panel=null;
}

// ═══════════════════════════════════════════════════════
//  DRAW
// ═══════════════════════════════════════════════════════
let TICK=0;

function drawAll(){
  TICK++;
  B.fillStyle='#000'; B.fillRect(0,0,VW,VH);
  drawSky();
  drawMountains();
  drawTreeLayers();
  drawShoreDecor();
  drawWater();
  drawWaterDepth();
  drawRipples();
  drawFishLine();
  drawBobber();
  drawReelFish();
  drawBoat();
  drawParticles();
  drawHUD();
  if(F.state===FS.REEL||F.state===FS.BITE) drawReelUI();
  if(UI.panel==='inv')  drawInvPanel();
  if(UI.panel==='shop') drawShopPanel();
  if(UI.panel==='log')  drawLogPanel();
  drawStatusMsg();
  if(UI.popup) drawCatchPopup();
  if(IDLE.on)  drawIdlePill();
}

// ── Sky ──
function drawSky(){
  const wy=WY();
  // Multi-band sky — teal gradient
  const bands=Math.ceil(wy/4);
  for(let i=0;i<bands;i++){
    const t=i/bands;
    const r=~~(74*(1-t)+30*t), g=~~(154*(1-t)+90*t), bl=~~(176*(1-t)+120*t);
    px(0,i*4,VW,4,'#'+[r,g,bl].map(v=>v.toString(16).padStart(2,'0')).join(''));
  }
}

// ── Mountains ──
function drawMountains(){
  const wy=WY();
  // Far blue-grey ridgeline
  for(let x=0;x<VW;x++){
    const h=~~(32+Math.sin(x*.03+.5)*16+Math.sin(x*.011+1)*22);
    px(x,wy-h-60,1,h+6,C.mtn2);
  }
  // Closer dark range
  for(let x=0;x<VW;x++){
    const h=~~(20+Math.sin(x*.05+2)*12+Math.sin(x*.02+.5)*18);
    px(x,wy-h-30,1,h+4,C.mtn3);
  }
}

// ── Pine tree silhouettes — the signature look from the screenshot ──
function drawTreeLayers(){
  const wy=WY();
  // We draw 3 layers of pine trees from back to front
  const layers=[
    {col:C.tr1, baseY:wy-20, hMult:1.0, xOff:0,  spacing:28, count:28},
    {col:C.tr2, baseY:wy-10, hMult:0.8, xOff:14, spacing:22, count:35},
    {col:C.tr3, baseY:wy-2,  hMult:0.65,xOff:7,  spacing:18, count:42},
  ];
  for(const L of layers){
    for(let i=0;i<L.count;i++){
      const tx=(i*L.spacing+L.xOff)%(VW+30)-10;
      const seedX=~~(tx+L.xOff*2.3);
      const h=~~(L.baseY*.28*L.hMult*(0.75+((seedX*7+13)%100)*.003));
      drawPineTree(tx, L.baseY, h, L.col);
    }
  }
}

function drawPineTree(cx, base, h, col){
  // Layered triangle pine tree — like in the screenshot
  const segments=Math.max(2,~~(h/10));
  for(let s=0;s<segments;s++){
    const t=s/segments;
    const segY=base-h*t-h/segments;
    const segH=~~(h/segments)+2;
    const width=~~((1-t*.7)*(h*.5))+2;
    // Triangle segment
    for(let row=0;row<segH;row++){
      const rowT=row/segH;
      const w=~~(width*(1-rowT*.5));
      px(cx-w,segY+row,w*2+1,1,col);
    }
  }
  // Trunk
  px(cx-1,base-4,3,6,C.bw3);
}

// ── Shore decorations — flowers, rocks, grass tufts ──
function drawShoreDecor(){
  const wy=WY();
  // Randomised but deterministic by x position
  for(let x=0;x<VW;x+=6){
    const seed=(x*7+31)%100;
    if(seed<15){
      // Rock
      px(x,wy-4,5,4,C.rock2);
      px(x+1,wy-5,3,2,C.rock1);
      px(x,wy-4,1,4,C.rock3);
    } else if(seed<30){
      // Flower
      const fc=[C.flr1,C.flr2,C.flr3,C.flr4][~~(seed/7)%4];
      px(x+1,wy-8,2,5,C.shore2);  // stem
      px(x,  wy-9,4,3,fc);         // bloom
      px(x+1,wy-10,2,2,shd(fc,20));
    } else if(seed<50){
      // Grass tuft
      px(x,  wy-6,1,5,C.shore1);
      px(x+2,wy-8,1,7,C.shore2);
      px(x+4,wy-5,1,4,C.shore1);
    }
  }
  // Shore ground strip
  for(let x=0;x<VW;x+=1){
    px(x,wy-2,1,4,x%4<2?C.shore2:C.shore3);
  }
  px(0,wy+2,VW,2,shd(C.shore3,-15));
}

// ── Water ──
function drawWater(){
  const wy=WY(), bot=BOT();
  // Zone water colours
  for(const z of ZONES){
    const x1=~~(z.x*VW), x2=~~((z.x+z.w)*VW);
    px(x1,wy,x2-x1,3,C.watFm);
    px(x1,wy+3,x2-x1,12,C.wat0);
    px(x1,wy+15,x2-x1,20,C.wat1);
    px(x1,wy+35,x2-x1,bot-wy-35,C.wat2);
  }
  // Shimmer rows
  for(let row=0;row<10;row++){
    const sy=wy+5+row*16;
    const off=(TICK*1+row*11)%32;
    for(let sx=off;sx<VW;sx+=32) px(sx,sy,9,1,C.watHi+'55');
  }
  // Foam line
  for(let x=0;x<VW;x+=3) px(x+(TICK%3),wy+1,2,1,C.watFm+'aa');
}

// ── Water depth dots under boat ──
function drawWaterDepth(){
  const bx=~~PL.x, wy=WY();
  // Dark ripple dots in water — signature look from screenshot
  B.globalAlpha=0.35;
  for(let row=0;row<5;row++){
    for(let col=0;col<8;col++){
      const dotX=bx-16+col*10+(row%2)*5;
      const dotY=wy+12+row*8;
      const t=(TICK*.015+row*.4+col*.2)%1;
      if(t<0.6) px(dotX,dotY,3,2,C.wat3);
    }
  }
  B.globalAlpha=1;
}

// ── Ripples ──
function drawRipples(){
  for(const r of F.ripples){
    B.save(); B.globalAlpha=r.life*.5;
    B.strokeStyle=C.watFm; B.lineWidth=1;
    B.beginPath(); B.ellipse(r.x,r.y,r.r*2,r.r*.7,0,0,Math.PI*2); B.stroke();
    B.restore();
  }
}

// ── Fishing line ──
function drawFishLine(){
  if(F.state===FS.IDLE||F.state===FS.BREAK||F.state===FS.CAUGHT) return;
  // Rod tip: above player, angled right
  const rx=~~PL.x+16, ry=~~PL.y-12;
  const bx=~~F.bobX, by=~~F.bobY;
  // White fishing line like in screenshot
  let x0=rx,y0=ry,x1=bx,y1=by;
  const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;
  let err=dx+dy, steps=0;
  while(steps++<500){
    px(x0,y0,1,1,'#f8f8f0');
    if(x0===x1&&y0===y1) break;
    const e2=2*err;
    if(e2>=dy){err+=dy;x0+=sx;}
    if(e2<=dx){err+=dx;y0+=sy;}
  }
}

// ── Bobber ──
function drawBobber(){
  if(F.state===FS.IDLE||F.state===FS.BREAK||F.state===FS.CAUGHT) return;
  const bob=(F.state===FS.REEL||F.state===FS.BITE)?(TICK%14<7?0:1):0;
  const bx=~~F.bobX, by=~~F.bobY+bob;
  px(bx,   by-6,1,4,'#707070');
  px(bx-2, by-2,6,3,'#f0f0e8');
  px(bx-1, by-3,4,2,'#f0f0e8');
  px(bx-2, by+1,6,4,'#c03028');
  px(bx-1, by+4,4,2,'#902018');
  px(bx-1, by-2,1,2,'#fff');
  // Bite indicator flash
  if(F.state===FS.BITE&&TICK%10<5){
    for(const [ox,oy] of [[-5,0],[5,0],[0,-5],[0,5],[-4,-3],[4,-3]])
      px(bx+ox,by+oy,2,2,C.hudCoin);
  }
}

// ── Hooked fish in water ──
function drawReelFish(){
  if(F.state!==FS.REEL) return;
  const fd=F.fish; if(!fd) return;
  const fx=~~F.fX, fy=~~F.fY;
  const w=TICK%4<2?0:1;
  drawFishPx(fd,fx,fy,18,w);
  // Splash sparkles around fish
  if(TICK%6<3){
    for(const [ox,oy] of [[-8,-4],[8,-4],[0,-8],[-6,-6],[6,-6]])
      px(fx+ox,fy+oy,2,2,C.watHi);
  }
}

// ── Fish pixel sprite ──
function drawFishPx(fd,x,y,w=18,wb=0){
  const U=~~(w/18);
  const c=fd.b,bel=fd.bel,fn=fd.fn,ey=fd.ey,sh=fd.sh;
  px(x+3*U, y+2+wb, 9*U,6*U, c);
  px(x,     y+4+wb,13*U,4*U, c);
  px(x+2*U, y+6+wb, 7*U,2*U, bel);
  // Tail
  px(x+13*U,y+1+wb,2*U,1*U,fn); px(x+14*U,y+2+wb,3*U,2*U,fn);
  px(x+15*U,y+3+wb,4*U,3*U,fn); px(x+14*U,y+6+wb,3*U,2*U,fn);
  px(x+13*U,y+8+wb,2*U,1*U,fn);
  // Dorsal
  px(x+4*U, y+wb,   5*U,2*U,fn); px(x+3*U,y+1+wb,7*U,2*U,fn);
  // Eye
  px(x+3*U, y+4+wb, 2*U,2*U,ey); px(x+3*U,y+4+wb,1*U,1*U,sh);
  // Gill
  px(x+7*U, y+3+wb, 1*U,5*U,shd(c,-22));
  // Scales
  px(x+9*U, y+3+wb, 1*U,1*U,shd(c,18)); px(x+11*U,y+5+wb,1*U,1*U,shd(c,14));
}

// ── Boat ── (matching screenshot: wide brown wooden rowboat)
function drawBoat(){
  const bx=~~PL.x, by=~~PL.y;
  const wy=WY();
  // Shadow under boat in water
  B.globalAlpha=.25;
  px(bx-2,wy+2,42,6,C.wat3);
  B.globalAlpha=1;

  // Hull — wide flat-bottomed rowboat
  px(bx,    by+12, 38,2, C.bw1);  // top rail
  px(bx-2,  by+14, 42,8, C.bw1);  // upper hull
  px(bx-4,  by+18, 46,6, C.bw2);  // mid hull
  px(bx-4,  by+22, 46,4, C.bw3);  // lower hull
  px(bx-3,  by+25, 44,2, C.bwDk); // keel
  // Rail highlight
  px(bx,    by+12, 38,1, shd(C.bw1,25));
  // Inner hull
  px(bx+2,  by+14, 34,5, shd(C.bw2,-10));
  // Plank lines
  for(let pi=0;pi<4;pi++) px(bx-4+pi*12,by+14,1,12,C.bwDk+'90');

  // Oar left side
  px(bx-6, by+18, 2,16, C.bw3);
  px(bx-8, by+32, 6,3,  C.bw2);

  // Character (blonde, purple shirt — matches screenshot)
  drawCharacter(bx+12, by);
}

// ── Character sprite ──
function drawCharacter(x,y){
  // Blonde hair
  px(x+1, y,    10,1, C.hair);
  px(x,   y+1,  12,4, C.hair);
  px(x+2, y+2,  8, 3, shd(C.hair,-20));
  // Head face
  px(x+2, y+5,  8, 7, C.skin);
  px(x+3, y+7,  2, 2, '#2a1808'); // eyes
  px(x+7, y+7,  2, 2, '#2a1808');
  px(x+3, y+10, 6, 1, '#3a2010'); // mouth
  // Purple shirt (matches screenshot)
  px(x+1, y+12, 10,8, C.shirt1);
  px(x+1, y+12, 10,1, C.shirt2);
  px(x+2, y+13, 8, 1, shd(C.shirt1,20));
  // Arms
  px(x-1, y+13, 2, 5, C.skin);
  px(x+11,y+12, 2, 5, C.skin);
  // Rod in right arm — angled diagonally right-up
  const rx=x+12, ry=y+11;
  for(let i=0;i<20;i++) px(rx+~~(i*.9),ry-~~(i*.5),1,1,C.bw2);
  // White pants
  px(x+2, y+20, 4, 7, C.pants1);
  px(x+6, y+20, 4, 7, C.pants1);
  px(x+5, y+20, 2, 7, C.pants2);
  // Boots
  px(x+1, y+27, 5, 3, '#2a1808');
  px(x+6, y+27, 5, 3, '#2a1808');
}

// ── Particles ──
function drawParticles(){
  for(const p of PARTS){
    B.globalAlpha=p.life;
    px(~~p.x,~~p.y,~~p.r,~~p.r,p.col);
    B.globalAlpha=1;
  }
}

// ═══════════════════════════════════════════════════════
//  HUD  — matches screenshot style
// ═══════════════════════════════════════════════════════
function drawHUD(){
  // ── Coin box top-left (parchment rectangle + coin icon) ──
  const moneyStr='$'+PL.money;
  const bw=tw(moneyStr,1)+28, bh=18;
  // Panel
  px(6,6,bw,bh,C.hudBg);
  px(6,6,bw,1,C.hudDk); px(6,6+bh-1,bw,1,C.hudDk);
  px(6,6,1,bh,C.hudDk); px(6+bw-1,6,1,bh,C.hudDk);
  px(7,7,bw-2,bh-2,shd(C.hudBg,10));
  // Coin icon (small pixel circle)
  px(10,10,9,9,C.hudCoin);
  px(11,9,7,1,shd(C.hudCoin,20)); px(10,10,1,7,shd(C.hudCoin,20));
  px(11,10,3,3,'#f8e060');
  // Money text
  txt(moneyStr, 22, 11, C.hudTxt, 1);

  // ── Zone pill ──
  const zn=getZone().name, znw=tw(zn,1);
  px(~~(VW/2-znw/2)-5,6,znw+10,11,C.hudBg);
  px(~~(VW/2-znw/2)-5,6,znw+10,1,C.hudDk);
  px(~~(VW/2-znw/2)-5,16,znw+10,1,C.hudDk);
  txt(zn, ~~(VW/2-znw/2), 8, C.hudTxt, 1);

  // ── Controls strip (bottom) ──
  px(0,VH-11,VW,11,C.wat2+'cc');
  px(0,VH-11,VW,1,C.wat3);
  txt('WASD:MOVE  SPACE:CAST/REEL  I:INV  S:SHOP  L:LOG  T:IDLE', 3, VH-9, C.watFm+'aa', 1);
}

// ═══════════════════════════════════════════════════════
//  REEL UI — the two bars from the screenshot
//  1) Wide horizontal bar: fish position indicator
//  2) Thin red danger bar below
//  3) Vertical tension gauge on right edge
// ═══════════════════════════════════════════════════════
function drawReelUI(){
  const maxT=100+(PL.line-1)*25+(PL.rod-1)*10;
  const tenPct=clamp(F.tension/maxT,0,1);

  // ── 1. Fish position bar (wide parchment bar, centered bottom) ──
  const BW=280, BH=20, BX=~~(VW/2-BW/2)-20, BY=VH-56;
  // Outer border
  px(BX-2,   BY-2,  BW+4,BH+4,C.hudDk);
  // Main parchment background
  px(BX,     BY,    BW,  BH,   C.barBg);
  px(BX,     BY,    BW,  1,    shd(C.barBg,15));
  px(BX,     BY,    1,   BH,   shd(C.barBg,10));
  // Fish zone indicator block (red box = where fish is)
  const fishBlockW=32, fishBlockX=BX+~~(fishBarPos*(BW-fishBlockW));
  px(fishBlockX,    BY+2, fishBlockW,BH-4, C.barFill);
  px(fishBlockX,    BY+2, fishBlockW,2,    shd(C.barFill,30));
  px(fishBlockX,    BY+2, 2,         BH-4, shd(C.barFill,20));
  // Label
  txt('REEL', BX+2, BY+7, C.hudDk, 1);
  if(F.fish) txtR(F.fish.label, BX+BW-2, BY+7, C.hudDk, 1);

  // ── 2. Tension danger bar (thin red bar below main bar) ──
  const DB=BW, DX=BX, DY=BY+BH+4;
  px(DX-2,DY-1,DB+4,7,C.hudDk);
  px(DX,DY,DB,5,'#3a1010');
  const dangerW=~~(DB*tenPct);
  if(dangerW>0){
    const col=tenPct<.5?'#a02020':tenPct<.8?'#c83020':'#ff3020';
    px(DX,DY,dangerW,5,col);
    if(tenPct>.75&&TICK%8<4) px(DX,DY,dangerW,5,'#ff602060');
  }
  px(DX,DY,DB,1,'#60101080');

  // ── 3. Vertical tension gauge — right edge (matches screenshot) ──
  const GX=VW-18, GY2=~~(VH*.18), GH=~~(VH*.6), GW=14;
  // Background
  px(GX-2,GY2-2,GW+4,GH+4,C.hudDk);
  px(GX,GY2,GW,GH,C.tenBg);
  // Segmented fill from bottom: green → yellow → red
  const fillH=~~(GH*tenPct);
  const fillY=GY2+GH-fillH;
  for(let fy2=0;fy2<fillH;fy2++){
    const t=(GH-fy2)/GH; // t=1 at top
    let col;
    if(t<0.33)       col=C.tenGrn;
    else if(t<0.66)  col=C.tenYel;
    else              col=C.tenRed;
    px(GX,fillY+fy2,GW,1,col);
  }
  // Segment dividers
  for(let seg=1;seg<5;seg++) px(GX,GY2+~~(GH*seg/5),GW,1,C.tenBd);
  // Border shine
  px(GX,GY2,1,GH,shd(C.tenBd,20));
  // Fish icon at bottom of gauge
  if(F.fish){
    px(GX+1,GY2+GH+3,12,9,C.hudBg);
    px(GX+1,GY2+GH+3,12,1,C.hudDk);
    px(GX+1,GY2+GH+11,12,1,C.hudDk);
    drawFishPx(F.fish,GX+1,GY2+GH+3,10,0);
  }
}

// ── Status message ──
function drawStatusMsg(){
  if(!UI.msg||UI.msgT<=0) return;
  const tw2=tw(UI.msg,1), sx=~~(VW/2-tw2/2-5), sy=VH-70;
  px(sx,sy,tw2+10,11,C.hudBg+'ee');
  px(sx,sy,tw2+10,1,C.hudDk); px(sx,sy+10,tw2+10,1,C.hudDk);
  txt(UI.msg,sx+5,sy+3,C.hudTxt,1);
}

// ── Catch popup ──
function drawCatchPopup(){
  if(!UI.popup) return;
  const fd=UI.popup, pw=150,ph=60,ppx=~~(VW/2-pw/2),ppy=~~(VH/2-ph/2);
  drawParchPanel(ppx,ppy,pw,ph);
  drawFishPx(fd,ppx+6,ppy+20,26);
  txtC('FISH CAUGHT!',ppx+pw/2,ppy+6,C.hudCoin,1);
  txt(fd.label,ppx+48,ppy+22,C.hudTxt,1);
  const rr=RAR[fd.rarity]||RAR.COMMON;
  px(ppx+48,ppy+31,tw(fd.rarity,1)+4,9,rr.bg);
  txt(fd.rarity,ppx+50,ppy+33,rr.t,1);
  txt('+$'+fd.value,ppx+48,ppy+44,C.hudCoin,1);
}

// ── Idle pill ──
function drawIdlePill(){
  txt('IDLE',VW-32,VH-30,C.watHi,1);
}

// ═══════════════════════════════════════════════════════
//  PANELS
// ═══════════════════════════════════════════════════════
function drawParchPanel(x,y,w,h,title){
  px(x+3,y+3,w,h,'#00000035');
  px(x,y,w,h,C.hudBg);
  px(x+1,y+1,w-2,h-2,shd(C.hudBg,8));
  px(x+2,y+2,w-4,h-4,C.hudBg);
  px(x,y,w,1,C.hudDk); px(x,y+h-1,w,1,C.hudDk);
  px(x,y,1,h,C.hudDk); px(x+w-1,y,1,h,C.hudDk);
  px(x+1,y+1,w-2,1,shd(C.hudBg,20)); px(x+1,y+h-2,w-2,1,C.hudBd);
  if(title){
    const tw2=tw(title,1);
    px(~~(x+w/2-tw2/2)-4,y+5,tw2+8,9,shd(C.hudBg,-8));
    txtC(title,x+w/2,y+7,C.hudCoin,1);
  }
}

// ── Inventory ──
function drawInvPanel(){
  const pw=320,ph=230,ppx=~~(VW/2-pw/2),ppy=~~(VH/2-ph/2);
  drawParchPanel(ppx,ppy,pw,ph,'YOUR CATCH');
  if(!PL.inventory.length){
    txtC('NO FISH YET',ppx+pw/2,ppy+ph/2-4,C.hudBd,1);
  } else {
    const g={};
    PL.inventory.forEach(f=>{ if(!g[f.name]) g[f.name]={f,n:0}; g[f.name].n++; });
    let ry=ppy+22,col=0;
    for(const {f,n} of Object.values(g)){
      const ex=ppx+8+col*152;
      px(ex,ry,148,38,shd(C.hudBg,-8));
      px(ex,ry,148,1,C.hudBd);
      drawFishPx(f,ex+4,ry+10,16);
      txt(f.label,ex+26,ry+4,C.hudTxt,1);
      txt('x'+n,ex+26,ry+13,C.hudBd,1);
      const rr=RAR[f.rarity]||RAR.COMMON;
      px(ex+26,ry+22,tw(f.rarity,1)+4,8,rr.bg);
      txt(f.rarity,ex+28,ry+24,rr.t,1);
      txtR('$'+f.value*n,ex+146,ry+24,C.hudCoin,1);
      col++; if(col>=2){col=0;ry+=44;}
      if(ry>ppy+ph-46) break;
    }
    const tot=PL.inventory.reduce((s,f)=>s+f.value,0);
    px(ppx+4,ppy+ph-22,pw-8,1,C.hudBd);
    txt('TOTAL: $'+tot,ppx+8,ppy+ph-18,C.hudCoin,1);
    txt(PL.inventory.length+'/'+PL.slots,ppx+pw-tw(PL.inventory.length+'/'+PL.slots,1)-8,ppy+ph-18,C.hudBd,1);
  }
  txt('[I]CLOSE  [S/ENTER]SELL ALL',ppx+8,ppy+ph-9,C.hudBd,1);
}

// ── Shop ──
function drawShopPanel(){
  const pw=330,ph=240,ppx=~~(VW/2-pw/2),ppy=~~(VH/2-ph/2);
  drawParchPanel(ppx,ppy,pw,ph,'DOCK SHOP');
  txt('COINS: $'+PL.money,ppx+pw-tw('COINS: $'+PL.money,1)-8,ppy+6,C.hudCoin,1);
  const TABS=['rods','lines','lures','storage'],TL=['RODS','LINES','LURES','STORE'];
  for(let ti=0;ti<TABS.length;ti++){
    const tx=ppx+6+ti*80,ty=ppy+18,act=TABS[ti]===UI.shopTab;
    px(tx,ty,78,11,act?shd(C.hudBg,-12):shd(C.hudBg,-4));
    px(tx,ty,78,1,act?C.hudDk:C.hudBd); if(!act) px(tx,ty+10,78,1,C.hudDk);
    txtC(TL[ti],tx+39,ty+3,act?C.hudCoin:C.hudBd,1);
  }
  px(ppx+6,ppy+30,pw-12,1,C.hudDk);
  const items=SHOP[UI.shopTab]||[];
  for(let i=0;i<items.length;i++){
    const item=items[i],iy=ppy+36+i*38; if(iy+36>ppy+ph-16) break;
    const own=isOwned(item);
    px(ppx+6,iy,pw-12,36,own?'#d8f0d0':shd(C.hudBg,-6));
    px(ppx+6,iy,pw-12,1,own?'#60a040':C.hudBd);
    txt(''+(i+1)+'.',ppx+8,iy+5,C.hudBd,1);
    txt(item.name,ppx+22,iy+5,own?'#408020':C.hudTxt,1);
    txt(item.note||'',ppx+22,iy+16,C.hudBd,1);
    if(own) txtR('OWNED',ppx+pw-10,iy+5,'#408020',1);
    else { const can=PL.money>=item.price; txtR('$'+item.price,ppx+pw-10,iy+5,can?C.hudCoin:C.barFill,1); }
  }
  txt('[S]CLOSE [TAB]SWITCH [1-5]BUY [B]SELL',ppx+8,ppy+ph-9,C.hudBd,1);
}

// ── Fish Log ──
function drawLogPanel(){
  const pw=340,ph=240,ppx=~~(VW/2-pw/2),ppy=~~(VH/2-ph/2);
  drawParchPanel(ppx,ppy,pw,ph,'FISH LOG');
  txt('CAUGHT: '+PL.totalCaught,ppx+pw-tw('CAUGHT: '+PL.totalCaught,1)-8,ppy+6,C.hudTxt,1);
  for(let fi=0;fi<FISH.length;fi++){
    const fd=FISH[fi],col2=fi%2,row=~~(fi/2);
    const ex=ppx+6+col2*162,ey=ppy+20+row*62;
    const log=catchLog[fd.id],caught=log?.count||0;
    px(ex,ey,158,58,caught?shd(C.hudBg,-4):shd(C.hudBg,-14));
    px(ex,ey,158,1,C.hudBd); px(ex,ey+57,158,1,C.hudBd);
    px(ex,ey,1,58,C.hudBd); px(ex+157,ey,1,58,C.hudBd);
    if(caught){
      drawFishPx(fd,ex+4,ey+18,22);
      txt(fd.label,ex+48,ey+6,C.hudTxt,1);
      const rr=RAR[fd.rarity]||RAR.COMMON;
      px(ex+48,ey+16,tw(fd.rarity,1)+4,8,rr.bg); txt(fd.rarity,ex+50,ey+18,rr.t,1);
      txt('x'+caught,ex+48,ey+28,C.hudBd,1);
      txt('$'+fd.value,ex+48,ey+38,C.hudCoin,1);
    } else {
      B.globalAlpha=.3; drawFishPx(fd,ex+4,ey+18,22); B.globalAlpha=1;
      txt('???',ex+48,ey+6,C.hudBd,1);
      txt('NOT FOUND',ex+48,ey+16,C.hudBd,1);
      txt('ROD LV.'+fd.rod,ex+48,ey+30,C.hudBd,1);
    }
  }
  txt('[L]CLOSE',ppx+pw-tw('[L]CLOSE',1)-8,ppy+ph-9,C.hudBd,1);
}

// ═══════════════════════════════════════════════════════
//  MAIN LOOP
// ═══════════════════════════════════════════════════════
let lastT=0;
function loop(ts){
  const dt=Math.min(ts-lastT,80); lastT=ts;
  update(dt); drawAll();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(buf,0,0,VW*SCALE,VH*SCALE);
  requestAnimationFrame(loop);
}

document.getElementById('startBtn').addEventListener('click',()=>{
  document.getElementById('title').classList.add('hidden');
  document.getElementById('game').classList.remove('hidden');
  PL.y=WY()-28;
  F.bobX=PL.x+80; F.bobY=WY()+10;
  setMsg('PRESS SPACE OR CLICK TO CAST!');
  requestAnimationFrame(loop);
});
