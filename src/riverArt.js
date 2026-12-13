import {gaps,supplies,dial,target} from './camp.js'
const ink='#101d25',cream='#fff0c3',gold='#ffc056',fern='#21483d'
const rand=i=>Math.abs(Math.sin(i*31.7+9)*913.13)%1
export function paint(c,s){
 const {t,mode:m,cam}=s,night=['signal','rescue','won'].includes(m)
 const river=['river','title','arrival'].includes(m)||m==='lost'&&s.retry==='river'
 const scroll=river?s.dist+(m==='title'?t*.44:0):cam
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
 const oval=(x,y,w,h,f)=>{for(let i=-h;i<=h;i+=2){let b=w*Math.sqrt(1-i*i/(h*h));rect(x-b,y+i,b*2,2,f)}}
 const line=(x,y,u,v,f,w=1)=>{let n=Math.max(Math.abs(u-x),Math.abs(v-y),1);for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,f)}
 const label=(str,x,y,size=10,f=cream,align='center')=>{c.font='bold '+size+'px monospace';c.textAlign=align;c.fillStyle=ink;c.fillText(str,x+1,y+1);c.fillStyle=f;c.fillText(str,x,y)}
 function tree(x,y,h,seed,dark){
  let a=dark?ink:night?'#152931':rand(seed)>.5?'#85462f':fern,b=dark?'#162e2a':night?'#204044':a===fern?'#4e703e':'#c76c32'
  rect(x-3,y-h,6,h,'#392c28');rect(x+2,y-h,2,h,'#785034')
  for(let i=0;i<12;i++){
   let u=x+(rand(seed+i)-.5)*h*.65,v=y-h+rand(i+seed*9)*h*.48
   line(x,y-h*.3,u,v,'#392c28',2)
   oval(u,v,h*.17,Math.ceil(h*.17),a);oval(u-3,v-5,h*.14,Math.ceil(h*.11),b)
   if(!dark&&!night)rect(u-7,v-h*.1,10,3,a===fern?'#acaa45':'#eea43d')
  }
 }
 function man(x,y,coat,face,walking,seated=false){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1)
  let stride=walking?Math.round(4*Math.sin(t*.28)):0
  if(seated)c.translate(0,6)
  rect(-5,-12,4,10,'#452d29');rect(1,-11,4,9,'#735043')
  rect(-5+stride,-4,6,4,ink);rect(1-stride,-4,6,4,ink)
  rect(-6,-23,12,14,coat);rect(-6,-13,12,2,'#4d332c');rect(1,-22,2,9,cream)
  rect(-4,-31,10,9,'#f2af71');rect(-5,-31,4,11,'#512b1c');rect(4,-28,2,2,ink)
  rect(-8,-32,18,3,ink);rect(-5,-36,10,5,'#45332b');rect(-5,-33,10,1,gold)
  line(-4,-20,5,-15,'#e4d5a9',3)
  c.restore()
 }
 function boat(x,y){
  y+=Math.sin(t*.075)*1.6
  for(let j=0;j<8;j++)rect(x-28-((t*2+j*17)%35),y+rand(j)*7-3,12,1,'#ffe6af')
  rect(x-29,y-9,58,10,ink);rect(x-33,y-11,66,6,'#713e29');rect(x-33,y-12,66,2,gold)
  rect(x-26,y-5,53,2,'#ae6633')
  rect(x-22,y-27,28,15,'#99633e');rect(x-24,y-29,32,4,'#f6cb83')
  for(let i=0;i<4;i++)rect(x-21+i*7,y-25,2,13,'#653725')
  man(x+17,y-11,'#9f4229',1,false,true)
  line(x+12,y-34,x+25+Math.sin(t*.081)*12,y+3,'#392723',2)
 }
 c.save()
 if(s.shake)c.translate(Math.sin(t*10)*s.shake*.5,0)
 let sky=c.createLinearGradient(0,0,0,126);sky.addColorStop(0,night?'#101935':'#568d98');sky.addColorStop(1,night?'#93545c':'#ffd58e');rect(0,0,480,270,sky)
 if(night)for(let i=0;i<90;i++)rect(rand(i)*480,rand(i+91)*89,1,1,cream)
 oval(348,62,27,27,night?'#f6e9bb':'#fff2ae')
 for(let i=0;i<15;i++)rect((rand(i)*530+540-(t*.08)%540)%540-55,33+rand(i+56)*44,15+rand(i)*42,2,night?'#60445c':'#f7cf9c')
 for(let j=0;j<3;j++)for(let x=0;x<480;x+=3){
  let p=x+scroll*(.1+j*.1),y=78+j*18+Math.sin(p*.019+j)*12+Math.sin(p*.041+2)*5-rand(Math.floor(p/3))*6
  rect(x,y,3,132-y,(night?['#534361','#342f49','#192739']:['#729284','#3c7066','#214d43'])[j])
 }
 for(let i=0;i<5;i++){let x=460-(t*.39+i*23)%530,y=48+Math.sin(i)*9;line(x,y,x-4,y+Math.sin(t*.15+i)*3,ink);line(x,y,x+4,y+Math.sin(t*.15+i)*3,ink)}
 let water=c.createLinearGradient(0,125,0,270);water.addColorStop(0,night?'#493959':'#67a49c');water.addColorStop(1,night?ink:'#174958');rect(0,124,480,150,water)
 for(let i=0;i<280;i++){
  let x=(rand(i)*520+520-((scroll*.58+t*.19)%520))%520-24,y=126+rand(i+310)*146
  rect(x,y,3+rand(i+44)*17,1,Math.abs(x-345)<10+rand(i)*30?'#ffd589':night?'#886476':i%2?'#7db3a4':'#275a59')
 }
 if(river){
  for(let d of s.debris){
   let x=d.x-s.dist,y=d.y+Math.sin(t*.05+d.x)*2
   if(x< -30||x>510||d.used||m!=='river')continue
   if(d.bonus){rect(x-8,y-14,16,16,ink);rect(x-6,y-12,12,12,gold);line(x-5,y-11,x+4,y-2,'#85462f',2);label('+',x,y-17,12,gold)}
   else{rect(x-15,y-6,31,9,ink);rect(x-14,y-5,28,5,'#824330');rect(x-14,y-6,26,2,'#dd8550');line(x,y-4,x+6,y-13,'#60372b',3);rect(x+12,y-4,3,5,'#f5b566')}
  }
  boat(m==='title'?315:s.x,m==='title'?197:s.boatY)
  for(let i=0;i<40;i++){let x=i*16-((scroll*1.2)%160)-8;oval(x,264,25,10+Math.floor(rand(i)*9),ink);rect(x,246+rand(i)*7,2,16,fern)}
 }else{
  if(['signal','rescue','won'].includes(m))boat(m==='signal'?360+Math.sin(t*.012)*60:Math.max(188,360-(m==='won'?220:t)*.86),163)
  for(let i=0;i<22;i++){let x=i*81-cam-30;if(!gaps.some(([a,b])=>x+cam>a-8&&x+cam<b+8)&&x>-65&&x<540&&!(x>110&&x<425&&m!=='shore'))tree(x,220,65+Math.floor(rand(i)*66),i,false)}
  for(let x=0;x<480;x++){
   let w=Math.floor(x+cam)
   if(gaps.some(([a,b])=>w>a&&w<b))continue
   rect(x,218,1,54,'#332b26');rect(x,218,1,4,'#d8a451');rect(x,222,1,6+rand(w)*6,'#79502f');rect(x,214+rand(w)*4,1,4,'#ada542')
   if(w%6===0)rect(x,232+rand(w)*38,4,3,'#5b4030')
  }
  if(cam<190){
   line(28-cam,217,57-cam,173,'#d39e58',5);line(57-cam,173,79-cam,217,'#755333',5)
   for(let j=0;j<21;j++)line(57-cam-j,176,28-cam-j,216,j%3?'#876537':'#ad8040',2)
   rect(78-cam,209,19,10,"#714125");man(85-cam,207,'#366472',1,false,true)
   if(m==='shore')label('BENHAM',83-cam,175,9)
   if(m!=='shore')for(let j=0;j<16;j++)rect(104+rand(j)*12,211-rand(j+Math.floor(t/4))*16,4,8,j%2?gold:'#f26327')
   if(m==='signal'||m==='rescue'){line(96,206,118,154+Math.sin(t*.12)*6,cream,2);rect(108,151+Math.sin(t*.12)*6,21,4,ink);rect(113,146+Math.sin(t*.12)*6,11,7,ink)}
  }
  supplies.forEach(([x,type],i)=>{
   if(s.items.includes(i))return
   x-=cam;const y=205+Math.sin(t*.08)*3
   label(type.toUpperCase(),x,y-21,9,gold)
   if(type==='water'){oval(x,y,6,7,'#8dedf5');rect(x-1,y-10,3,6,'#cbffff')}
   else{line(x-8,y+4,x+8,y-4,'#f9ab51',5);line(x-8,y-5,x+8,y+3,'#ab582d',4)}
  })
  if(s.inv<=0||t%8<4)man(s.x-cam,s.y,'#bd4934',s.face,Math.abs(s.vx)>.4&&s.ground>0)
 }
 for(const p of s.sparks)rect(p.x,p.y,2,2,p.col)
 c.restore()
 if(m==='title'||m==='lost'||m==='arrival'||m==='won')return
 rect(0,0,480,25,ink)
 label(m==='river'?'I   UPRIVER':m==='shore'?'II   THE BANK':m==='camp'?'III   AT CAMP':'IV   THE BOAT',9,16,11,gold,'left')
 label((s.easy?'RELAXED':'♥'.repeat(s.life))+'   '+s.score+' PTS',469,16,11,cream,'right')
 if(m==='river'){rect(159,10,154,5,'#47505a');rect(159,10,154*s.dist/3260,5,gold)}
 if(m==='shore')label(s.items.length<5?'SUPPLIES '+s.items.length+'/5   >':'<   RETURN TO CAMP',240,16,10)
 if(m==='camp'||m==='signal'){
  rect(113,74,254,48,ink);label((m==='camp'?'BUILD THE FIRE':'WAVE THE HAT')+'   '+s.mark+'/3',240,90,11)
  rect(126,101,228,7,fern);let w=s.easy?39:23;rect(target(s.mark)-w,101,2*w,7,gold);rect(dial(t)-2,97,4,16,'white')
 }
 const hint={river:'Steer around logs. Collect gold crates. Hold action to speed up.',shore:'Move to collect supplies. Jump over creeks.',camp:'Press action inside the gold band.',signal:'Weeks later... Signal the boat inside the gold band.',rescue:'They saw you! The crew is coming ashore.'}
 rect(0,245,480,25,ink);label(s.ttl>0?s.cue:hint[m],240,261,10,s.ttl>0?gold:cream)
}

