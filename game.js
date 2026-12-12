const canvas=document.getElementById('board'),ctx=canvas.getContext('2d'),nextCanvas=document.getElementById('next'),nctx=nextCanvas.getContext('2d');
const COLS=10,ROWS=20,S=30;
const COLORS=['#42e8ff','#9b6cff','#ffcf5a','#57e69b','#ff648f','#6d8cff','#ff914d'];
const SHAPES=[
 [[1,1,1,1]],
 [[1,0,0],[1,1,1]],
 [[0,0,1],[1,1,1]],
 [[1,1],[1,1]],
 [[0,1,1],[1,1,0]],
 [[0,1,0],[1,1,1]],
 [[1,1,0],[0,1,1]]
];
let board,player,nextType,score,lines,level,dropCounter,lastTime=0,dropInterval=850,running=false,paused=false,gameOver=false;
const $=id=>document.getElementById(id);
let best=Number(localStorage.getItem('tetris2027-best')||0);$('best').textContent=String(best).padStart(6,'0');
function randomType(){return Math.floor(Math.random()*SHAPES.length)}
function matrix(type){return SHAPES[type].map(row=>row.slice())}
function newPiece(){const type=nextType;nextType=randomType();player={matrix:matrix(type),pos:{x:3,y:0},color:COLORS[type]};drawNext();if(collide())endGame()}
function collide(){for(let y=0;y<player.matrix.length;y++)for(let x=0;x<player.matrix[y].length;x++)if(player.matrix[y][x]){let px=x+player.pos.x,py=y+player.pos.y;if(px<0||px>=COLS||py>=ROWS||(py>=0&&board[py][px]))return true}return false}
function merge(){player.matrix.forEach((row,y)=>row.forEach((v,x)=>{if(v&&y+player.pos.y>=0)board[y+player.pos.y][x+player.pos.x]=player.color}))}
function rotate(m){return m[0].map((_,i)=>m.map(row=>row[i]).reverse())}
function rotatePlayer(){const old=player.matrix;player.matrix=rotate(player.matrix);let offset=1;while(collide()){player.pos.x+=offset;offset=-(offset+(offset>0?1:-1));if(Math.abs(offset)>player.matrix[0].length+1){player.matrix=old;player.pos.x-=offset;return}}}
function sweep(){let count=0;outer:for(let y=ROWS-1;y>=0;y--){for(let x=0;x<COLS;x++)if(!board[y][x])continue outer;board.splice(y,1);board.unshift(Array(COLS).fill(0));count++;y++}if(count){const points=[0,100,300,500,800];score+=points[count]*level;lines+=count;level=Math.floor(lines/10)+1;dropInterval=Math.max(100,850-(level-1)*65);$('score').textContent=String(score).padStart(6,'0');$('level').textContent=String(level).padStart(2,'0');if(score>best){best=score;localStorage.setItem('tetris2027-best',best);$('best').textContent=String(best).padStart(6,'0')}}}
function lock(){merge();sweep();newPiece()}
function move(dir){if(!running||paused)return;player.pos.x+=dir;if(collide())player.pos.x-=dir}
function softDrop(){if(!running||paused)return;player.pos.y++;if(collide()){player.pos.y--;lock()}dropCounter=0}
function hardDrop(){if(!running||paused)return;while(!collide())player.pos.y++;player.pos.y--;lock();dropCounter=0}
function drawCell(context,x,y,color,size){context.fillStyle=color;context.fillRect(x*size+1,y*size+1,size-2,size-2);context.fillStyle='#ffffff24';context.fillRect(x*size+3,y*size+3,size-6,3);context.strokeStyle='#ffffff35';context.strokeRect(x*size+1.5,y*size+1.5,size-3,size-3)}
function draw(){ctx.fillStyle='#080e1d';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle='#ffffff0b';ctx.lineWidth=1;for(let x=0;x<=COLS;x++){ctx.beginPath();ctx.moveTo(x*S,0);ctx.lineTo(x*S,canvas.height);ctx.stroke()}for(let y=0;y<=ROWS;y++){ctx.beginPath();ctx.moveTo(0,y*S);ctx.lineTo(canvas.width,y*S);ctx.stroke()}board.forEach((row,y)=>row.forEach((v,x)=>{if(v)drawCell(ctx,x,y,v,S)}));if(player){player.matrix.forEach((row,y)=>row.forEach((v,x)=>{if(v&&y+player.pos.y>=0)drawCell(ctx,x+player.pos.x,y+player.pos.y,player.color,S)}))}}
function drawNext(){nctx.clearRect(0,0,nextCanvas.width,nextCanvas.height);const m=matrix(nextType),size=22,w=m[0].length*size,h=m.length*size,ox=(120-w)/2,oy=(100-h)/2;m.forEach((row,y)=>row.forEach((v,x)=>{if(v){nctx.fillStyle=COLORS[nextType];nctx.fillRect(ox+x*size+1,oy+y*size+1,size-2,size-2);nctx.strokeStyle='#ffffff55';nctx.strokeRect(ox+x*size+1,oy+y*size+1,size-2,size-2)}}))}
function update(time=0){const delta=time-lastTime;lastTime=time;if(running&&!paused){dropCounter+=delta;if(dropCounter>dropInterval)softDrop()}draw();requestAnimationFrame(update)}
function startGame(){board=Array.from({length:ROWS},()=>Array(COLS).fill(0));score=0;lines=0;level=1;dropInterval=850;dropCounter=0;nextType=randomType();running=true;paused=false;gameOver=false;$('score').textContent='000000';$('level').textContent='01';$('state').textContent='O‘YINDA';$('overlay').classList.add('hidden');newPiece()}
function endGame(){running=false;gameOver=true;$('state').textContent='TUGADI';$('overlay-title').textContent='O‘YIN TUGADI';$('overlay-text').textContent='Natija: '+score+' ball. Yana urinib ko‘r!';$('start').textContent='QAYTA O‘YNASH';$('overlay').classList.remove('hidden')}
function togglePause(){if(!running)return;paused=!paused;$('state').textContent=paused?'PAUZA':'O‘YINDA';$('overlay-title').textContent='PAUZA';$('overlay-text').textContent='Davom etishga tayyor bo‘lsang, tugmani bos.';$('start').textContent='DAVOM ETISH';$('overlay').classList.toggle('hidden',!paused)}
$('start').addEventListener('click',()=>{if(paused){paused=false;$('overlay').classList.add('hidden');$('state').textContent='O‘YINDA'}else startGame()});
document.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp',' '].includes(e.key))e.preventDefault();if(e.key==='Enter'&&!running)startGame();if(e.key==='p'||e.key==='P')togglePause();if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);if(e.key==='ArrowDown')softDrop();if(e.key==='ArrowUp')rotatePlayer();if(e.key===' ')hardDrop()});
document.querySelectorAll('[data-action]').forEach(btn=>btn.addEventListener('click',()=>{const a=btn.dataset.action;if(a==='left')move(-1);if(a==='right')move(1);if(a==='rotate')rotatePlayer();if(a==='down')softDrop();if(a==='drop')hardDrop()}));
board=Array.from({length:ROWS},()=>Array(COLS).fill(0));nextType=randomType();drawNext();draw();requestAnimationFrame(update);
