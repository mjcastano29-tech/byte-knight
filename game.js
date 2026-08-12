/* Byte Knight: Packet Loss — canvas art built on a strict 18px grid */
const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height, CELL = 36, COLS = W / CELL, ROWS = H / CELL;
const ui = { score:document.querySelector('#score'), lives:document.querySelector('#lives'), bar:document.querySelector('#sslBar'), ssl:document.querySelector('#sslTime'), overlay:document.querySelector('#overlay'), text:document.querySelector('#overlayText'), start:document.querySelector('#startButton'), pause:document.querySelector('#pauseButton') };
const colors = { cream:'#e7d4a4', dark:'#18241d', cyan:'#00e6d0', green:'#a8ff35', orange:'#f45a3e', yellow:'#ffce36', lane:'#b8d187', deep:'#789a70' };
let player, lanes, score, lives, running = false, paused = false, last = 0, elapsed = 0, lagUntil = 0, sslUntil = 0, feedbackText = '', feedbackColor = colors.cyan, feedbackUntil = 0;

function makeLane(y) {
  const type = Math.random() < .28 ? 'bus' : 'fiber';
  const speed = (Math.random() < .5 ? 1 : -1) * (type === 'bus' ? 46 + Math.random()*40 : 30 + Math.random()*55);
  const kindRoll = Math.random(); const kind = kindRoll < .18 ? 'firewall' : kindRoll < .38 ? 'popup' : kindRoll < .56 ? 'scanner' : kindRoll < .74 ? 'spike' : null;
  const items = [];
  if (Math.random() < .42) items.push({ x:1+Math.floor(Math.random()*18), type:Math.random()<.15?'ssl':'data', taken:false });
  return { y, type, speed, kind, offset:Math.random()*W, items };
}
function reset() {
  player = { x:Math.floor(COLS/2), y:ROWS-3, flash:0 }; score=0; lives=3; elapsed=0; lagUntil=0; sslUntil=0; feedbackText=''; feedbackColor=colors.cyan; feedbackUntil=0;
  lanes = Array.from({length:31}, (_,i) => makeLane(i-6));
  ui.score.textContent='00000'; updateHUD();
}
function updateHUD(){ ui.lives.textContent='♥'.repeat(lives)+'♡'.repeat(3-lives); const left=Math.max(0,sslUntil-elapsed); ui.bar.style.width=`${left/3000*100}%`; ui.ssl.textContent=left?`${(left/1000).toFixed(1)}S`:'OFF'; }
function obstacleX(lane, index) { return ((lane.offset + index * 234) % (W+140)) - 70; }
function gameY(worldY){ return (worldY - player.y) * CELL + H - 108; }
function drawPixelRect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function drawLane(lane) {
  const y=gameY(lane.y); if(y<-50||y>H+50)return;
  drawPixelRect(0,y,W,CELL,lane.type==='fiber'?colors.lane:'#8ac4a4');
  ctx.strokeStyle=lane.type==='fiber'?colors.green:colors.cyan;ctx.lineWidth=2;ctx.setLineDash([8,5]);ctx.beginPath();ctx.moveTo(0,y+CELL/2);ctx.lineTo(W,y+CELL/2);ctx.stroke();ctx.setLineDash([]);
  if(lane.kind){for(let i=0;i<3;i++) drawObstacle(lane,obstacleX(lane,i),y);}
  lane.items.forEach(item=>{if(!item.taken){const x=item.x*CELL+CELL/2; if(item.type==='ssl'){ drawPixelRect(x-6,y+11,12,14,colors.yellow);drawPixelRect(x-3,y+8,6,4,colors.yellow);drawPixelRect(x-3,y+15,6,4,colors.dark); }else {drawPixelRect(x-4,y+14,8,8,colors.cyan);drawPixelRect(x-2,y+12,4,12,'#dffff2');}}});
}
function drawObstacle(lane,x,y){
  const k=lane.kind; if(k==='firewall'){drawPixelRect(x,y+4,72,28,colors.orange);for(let q=0;q<6;q++)drawPixelRect(x+q*12+2,y+(q%2?0:8),7,10,colors.yellow);drawPixelRect(x+2,y+26,68,6,colors.dark);}
  if(k==='popup'){drawPixelRect(x,y+3,58,30,'#f5e7bc');drawPixelRect(x,y+3,58,8,colors.cyan);drawPixelRect(x+4,y+6,3,3,colors.dark);drawPixelRect(x+11,y+16,34,4,colors.orange);drawPixelRect(x+11,y+23,22,3,colors.deep);}
  if(k==='scanner'){drawPixelRect(x,y+8,50,20,colors.dark);drawPixelRect(x+4,y+11,42,14,colors.cyan);drawPixelRect(x+12,y+14,25,8,colors.cream);}
  if(k==='spike'){ctx.fillStyle=colors.orange;for(let q=0;q<4;q++){ctx.beginPath();ctx.moveTo(x+q*13,y+31);ctx.lineTo(x+q*13+6,y+4);ctx.lineTo(x+q*13+12,y+31);ctx.fill();}}
}
function showFeedback(text,color,ms=900){feedbackText=text;feedbackColor=color;feedbackUntil=elapsed+ms;}
function drawFeedback(){if(!feedbackText||elapsed>=feedbackUntil)return; const progress=Math.max(0,1-(feedbackUntil-elapsed)/700); ctx.save(); ctx.font='bold 18px monospace'; ctx.textAlign='center'; ctx.fillStyle=feedbackColor; ctx.globalAlpha=Math.max(0.2,1-progress); ctx.fillText(feedbackText, W/2, 64+Math.max(0,14*progress)); ctx.restore();}
function drawPlayer(){const x=player.x*CELL+CELL/2, y=H-108+CELL/2, shield=sslUntil>elapsed, hurt=elapsed<player.flash; if(shield){ctx.strokeStyle=colors.yellow;ctx.lineWidth=3;ctx.strokeRect(x-15,y-15,30,30)} if(hurt){ctx.strokeStyle=colors.orange;ctx.lineWidth=4;ctx.strokeRect(x-18,y-18,36,36)} drawPixelRect(x-10,y-10,20,20,shield?colors.yellow:hurt?colors.orange:colors.cyan);drawPixelRect(x-6,y-6,12,12,'#dfffee');drawPixelRect(x-3,y-3,6,6,colors.dark);drawPixelRect(x-13,y-4,3,8,colors.dark);drawPixelRect(x+10,y-4,3,8,colors.dark);}
function drawServer(){if(player.y<4){const sy=gameY(-2);drawPixelRect(W/2-68,sy,136,70,colors.dark);drawPixelRect(W/2-62,sy+6,124,58,colors.green);for(let i=0;i<4;i++){drawPixelRect(W/2-47+i*29,sy+15,17,12,colors.dark);drawPixelRect(W/2-43+i*29,sy+19,8,4,colors.cyan)}}}
function draw(){ctx.fillStyle=colors.cream;ctx.fillRect(0,0,W,H); lanes.forEach(drawLane); drawServer(); drawPlayer(); drawFeedback();}
function collideAndCollect(){
  const current=lanes.find(l=>l.y===player.y); if(!current)return;
  current.items.forEach(item=>{if(!item.taken&&item.x===player.x){item.taken=true;if(item.type==='ssl'){sslUntil=elapsed+3000;score+=50;showFeedback('Escudo activo', colors.yellow, 900)}else {score+=10;showFeedback('Paquete +10', colors.green, 800)};ui.score.textContent=String(score).padStart(5,'0');}});
  if(!current.kind)return;
  for(let i=0;i<3;i++){const x=obstacleX(current,i), cx=player.x*CELL+CELL/2;const hit=cx>x-4&&cx<x+(current.kind==='firewall'?76:58);if(hit){if(current.kind==='spike'){lagUntil=elapsed+1200;showFeedback('Pico', colors.orange, 700);continue;} if(elapsed<sslUntil){showFeedback('Escudo absorbió', colors.yellow, 700);continue;} lives--; player.flash=elapsed+600; showFeedback(lives>0?'-1 vida':'Última vida', colors.orange, 1000); updateHUD(); if(lives<=0)return end(false); player.x=Math.floor(COLS/2);player.y+=2; return;}}
}
function move(dx,dy){if(!running||paused)return; const slowed=elapsed<lagUntil; if(slowed && Math.random()<.58)return; player.x=Math.max(0,Math.min(COLS-1,player.x+dx)); if(dy){player.y+=dy;score+=dy<0?5:0;ui.score.textContent=String(Math.max(score,0)).padStart(5,'0');} if(player.y<-3)end(true); collideAndCollect();}
function loop(t){if(!running)return;const dt=Math.min(45,t-last||16);last=t; if(!paused){elapsed+=dt;lanes.forEach(l=>l.offset+=l.speed*dt/1000);updateHUD();draw();}requestAnimationFrame(loop)}
function showOverlay(title, button, text){ui.overlay.classList.remove('hidden');document.querySelector('.modal h1').innerHTML=title;ui.start.textContent=button;ui.text.innerHTML=text;}
function begin(){reset();running=true;paused=false;ui.overlay.classList.add('hidden');last=performance.now();requestAnimationFrame(loop)}
function end(win){running=false;showOverlay(win?'CONNECTION<br><span>SECURED!</span>':'PACKET<br><span>LOST</span>',win?'TRANSMIT AGAIN':'RETRY CONNECTION',win?'MAINFRAME REACHED. YOUR BYTE ARRIVED INTACT.':`SCORE: ${String(score).padStart(5,'0')}<br>THE NETWORK ATE YOUR LAST PACKET.`)}
function togglePause(){if(!running)return;paused=!paused; if(paused)showOverlay('TRANSMISSION<br><span>PAUSED</span>','RESUME','THE BYTE IS WAITING IN THE BUFFER.');else{ui.overlay.classList.add('hidden');last=performance.now();}}
document.addEventListener('keydown',e=>{const map={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};if(map[e.key]){e.preventDefault();move(...map[e.key])}if(e.key.toLowerCase()==='p'||e.key==='Escape')togglePause()});
let touchStart;canvas.addEventListener('touchstart',e=>touchStart=e.changedTouches[0],{passive:true});canvas.addEventListener('touchend',e=>{if(!touchStart)return;const p=e.changedTouches[0],dx=p.clientX-touchStart.clientX,dy=p.clientY-touchStart.clientY;if(Math.max(Math.abs(dx),Math.abs(dy))>20)move(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):0,Math.abs(dy)>Math.abs(dx)?Math.sign(dy):0)},{passive:true});
ui.start.addEventListener('click',()=>paused?togglePause():begin());ui.pause.addEventListener('click',togglePause);reset();draw();
