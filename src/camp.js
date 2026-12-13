// Simulation runs at a fixed 60 Hz. Everything here uses world pixels.
export const gaps=[[317,353],[567,610],[889,934],[1196,1243]]
export const supplies=[[236,'wood'],[432,'water'],[704,'wood'],[1050,'water'],[1334,'wood']]
export const floor=x=>gaps.some(([a,b])=>x>a&&x<b)?310:218
export function scene(mode='title',easy=false){
 return {mode,easy,t:0,x:125,y:218,vx:0,vy:0,face:1,ground:6,jump:0,life:4,cam:0,
  dist:0,boatY:176,inv:0,score:0,items:[],saved:0,mark:0,cue:'',ttl:0,checkpoint:125,
  debris:Array.from({length:22},(_,i)=>({x:520+i*125,y:135+((i*53+19)%91),bonus:i%3===1,used:false})),
  birds:[],shake:0,sparks:[],wins:0}
}
export const dial=t=>240+107*Math.sin(t*.049)
export const target=n=>[206,291,221][n]
function say(s,txt){s.cue=txt;s.ttl=105}
function burst(s,x,y,col){
 for(let i=0;i<15;i++)s.sparks.push({x,y,vx:Math.random()*4-2,vy:-Math.random()*3,col,life:28})
}
export function advance(s,k,sound){
 s.t++;s.ttl--;s.inv--;s.shake=Math.max(0,s.shake-1)
 s.sparks=s.sparks.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.15;return --p.life>0})
 const horiz=Number(!!k.right)-Number(!!k.left)
 const vert=Number(!!k.down)-Number(!!k.up)
 function hurt(msg){
  if(s.inv>0)return
  if(!s.easy)s.life--
  s.shake=7;s.inv=65;sound('endDay');say(s,msg)
  if(s.life<=0){s.retry=s.mode;s.mode='lost';sound('death')}
 }
 if(s.mode==='river'){
  s.dist+=(s.easy?1.05:1.62)+(k.action?.85:0)
  s.boatY=Math.max(129,Math.min(229,s.boatY+vert*2.1))
  s.x=Math.max(54,Math.min(215,s.x+horiz*1.8))
  for(const d of s.debris){
   if(d.used||Math.abs(d.x-s.dist-s.x)>(d.bonus?27:32)||Math.abs(d.y-s.boatY)>12)continue
   d.used=true
   if(d.bonus){s.score+=100;s.life=Math.min(4,s.life+1);burst(s,s.x,s.boatY,'#ffdf77');sound('eat');say(s,'Supplies aboard! +100')}
   else {burst(s,s.x,s.boatY,'#b0edf0');hurt('Driftwood! Steer up or down.')}
  }
  if(s.dist>=3260&&s.mode==='river'){s.mode='arrival';s.t=0;s.ttl=0;sound('endDay')}
 }else if(s.mode==='shore'){
  s.vx=s.vx*.68+horiz*.76
  if(horiz)s.face=horiz
  if(k.tap)s.jump=7
  if(s.jump>0&&s.ground>0){s.vy=-6.5;s.jump=0;s.ground=0;sound('click')}
  s.jump--;s.ground--
  s.x=Math.max(24,Math.min(1430,s.x+s.vx))
  s.vy+=.34;s.y+=s.vy
  if(s.y>=218&&s.y-s.vy<=218.01&&floor(s.x)===218){
   s.y=218;s.vy=0;s.ground=6
   if(!gaps.some(([a,b])=>s.x>a-20&&s.x<b+20))s.checkpoint=s.x
  }
  s.cam=Math.max(0,Math.min(980,s.x-210))
  if(s.y>256){s.x=s.checkpoint;s.y=218;s.vy=0;s.vx=0;s.ground=6;hurt('Cold water! Jump just before the edge.');return}
  supplies.forEach(([x,type],i)=>{
   if(Math.abs(x-s.x)<15&&s.y>191&&!s.items.includes(i)){
    s.items.push(i);s.score+=50;sound('gather');burst(s,x-s.cam,208,'#ffe69b')
    say(s,s.items.length===5?'Back to Benham! Head left.':(type==='wood'?'Wood':'Water')+' collected. '+s.items.length+' / 5')
   }
  })
  if(s.items.length===5&&s.x<148){s.mode='camp';s.t=0;s.ttl=0;sound('fire')}
 }else if(s.mode==='camp'||s.mode==='signal'){
  if(k.tap){
   if(Math.abs(dial(s.t)-target(s.mark))<=(s.easy?39:23)){
    s.score+=100;s.mark++;sound('fire');burst(s,240,159,'#ffb650');say(s,'Good timing!')
    if(s.mark===3){s.mode=s.mode==='camp'?'signal':'rescue';s.mark=0;s.t=0;s.ttl=0;sound(s.mode==='rescue'?'victory':'alert')}
   }else{say(s,'Wait for the gold band.');sound('click')}
  }
 }else if(s.mode==='rescue'&&s.t>=215){s.mode='won';s.t=0}
}
