import {useEffect,useRef,useState} from 'react'
import {scene,advance} from './camp.js'
import {paint} from './riverArt.js'
import {SFX} from './sounds.js'

// Captions follow geography, discoveries and elapsed time, never a blocking dialog.
const chapters=[
 ['October 1779','David Rogers and his men are heading up the Ohio River, against the current.','Dayton'],
 ['New Orleans','They went south for Spanish supplies to help fight the American Revolution.','Dayton'],
 ['The Ohio Valley','Native nations already lived and hunted here. Settlers wanted land along this river.','NPS'],
 ['The sandbar','Near present-day Dayton, Kentucky, the travelers spotted canoes across the water.','Dayton'],
 ['The attack','Native warriors attacked the expedition. Rogers died. Many of his men died or became prisoners.','Dayton'],
 ['Two survivors','Robert Benham could barely move. Basil Brown had injured both arms. How could they help each other?','Dayton'],
 ['Sharing the work','A later account says Benham’s companion walked through the woods to drive wild turkeys toward camp.','Butler'],
 ['A long wait','For weeks the men depended on each other. Our run through the woods compresses that time.','Butler'],
 ['The Licking River','As their injuries healed, the men moved to the mouth of the Licking River and built a shelter.','Butler'],
 ['Late November','A boat appeared. Benham raised his hat on a stick and called to the crew.','Drake'],
 ['A hard decision','The crew feared a trick. At first, they kept going. What would convince you to turn back?','Drake'],
 ['Back on the river','A passing boat finally rescued the men. In Dayton, Benham Street still carries Robert’s name.','Dayton'],
]
const sources={
 Dayton:['Dayton heritage tour','https://daytonky.com/dayton-heritage-walking-tour/rogers-defeat-on-the-ohio-river/'],
 NPS:['National Park Service, The American Revolution in the Ohio Country','https://home.nps.gov/articles/000/american-revolution-in-the-ohio-country.htm'],
 Butler:['Mann Butler, A History of the Commonwealth of Kentucky, p. 107','https://upload.wikimedia.org/wikipedia/commons/7/79/A_history_of_the_commonwealth_of_Kentucky_%28IA_historyofcommonw00butl%29.pdf#page=125'],
 Drake:['Francis Drake, account of Benham’s rescue','https://www.heritage-history.com/site/hclass/early_america/ebooks/pdf/drake_indians.pdf#page=177']
}
function chapter(s){
 if(s.mode==='river')return Math.min(3,Math.floor(s.dist/815))
 if(s.mode==='arrival')return 4
 if(s.mode==='shore')return s.items.length===5?7:s.x>740||s.items.length>=3?6:5
 if(s.mode==='camp')return 8
 if(s.mode==='signal')return s.t<345?9:10
 if(s.mode==='rescue')return 10
 if(s.mode==='won')return 11
 return -1
}
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Space:'action'}
const btn='border border-[#92ab98] bg-[#142f32] text-[#fff0c3] hover:bg-[#286255] px-3 py-2 cursor-pointer font-bold focus-visible:outline-amber-300'
export default function RiverCamp({classic}){
 const canvas=useRef(),game=useRef(scene()),input=useRef({}),silent=useRef(false),paused=useRef(false)
 const [entry,setEntry]=useState(-1),[journal,openJournal]=useState(false),[captions,caption]=useState(true)
 const last=useRef(-1),lastTime=useRef(0),wasPaused=useRef(false)
 function readJournal(open){
  if(open){wasPaused.current=paused.current;freeze(true)}
  else {freeze(wasPaused.current);canvas.current.focus({preventScroll:true})}
  openJournal(open)
 }
 const [mode,set]=useState('title'),[mute,setMute]=useState(false),[pause,setPause]=useState(false)
 function sound(key){if(!silent.current)SFX[key]?.()}
 function press(key,value){
  const k=input.current
  if(value&&!k[key]&&(key==='action'||key==='up'&&game.current.mode==='shore'))k.tap=true
  k[key]=value
 }
 function freeze(value){paused.current=value;setPause(value);input.current={}}
 function begin(next,easy=game.current.easy){
  const old=game.current
  if(next==='shore'&&old.mode==='arrival'){const a=scene(next,easy);a.score=old.score;game.current=a}
  else game.current=scene(next,easy)
  last.current=-1;lastTime.current=0;setEntry(-1);openJournal(false);set(next);freeze(false);sound('click');canvas.current.focus({preventScroll:true})
 }
 useEffect(()=>{
  const c=canvas.current.getContext('2d')
  const key=e=>{
   if(document.getElementById('river-journal'))return
   if(e.target.tagName==='BUTTON'&&e.code==='Space')return
   if(e.code==='KeyP'&&e.type==='keydown'&&!e.repeat){freeze(!paused.current);return}
   if(!keys[e.code])return
   e.preventDefault();press(keys[e.code],e.type==='keydown')
  }
  function blur(){input.current={};if(['river','shore','camp','signal'].includes(game.current.mode))freeze(true)}
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);window.addEventListener('blur',blur)
  let id,prev=performance.now(),acc=0
  function frame(now){
   const s=game.current,was=s.mode
   acc+=Math.min(80,now-prev);prev=now
   while(acc>=1000/60){
    if(!paused.current)advance(s,input.current,sound)
    input.current.tap=false;acc-=1000/60
   }
   if(was!==s.mode)set(s.mode)
   const ch=chapter(s)
   if(ch!==last.current&&!(s.mode==='shore'&&ch<last.current)){
    last.current=ch;lastTime.current=s.t;setEntry(ch)
   }
   if(s.mode==='shore'&&s.t-lastTime.current>=420&&last.current>=5){lastTime.current=Infinity;setEntry(-1)}
   paint(c,s)
   id=requestAnimationFrame(frame)
  }
  id=requestAnimationFrame(frame)
  return ()=>{cancelAnimationFrame(id);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',blur)}
 },[])
 useEffect(()=>{
  if(!journal)return
  const modal=document.getElementById('river-journal')
  modal.showModal()
  return ()=>modal.close()
 },[journal])
 const active=['river','shore','camp','signal','rescue'].includes(mode)
 const pad=(id,name)=><button key={id} className={btn+' flex-1 touch-none select-none text-xl'} aria-label={id} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);canvas.current.focus({preventScroll:true});press(id,true)}} onLostPointerCapture={()=>press(id,false)} onPointerCancel={()=>press(id,false)} onPointerUp={()=>press(id,false)}>{name}</button>
 return <main className="h-full overflow-auto bg-[#081519] text-[#fff0c3] font-mono">
 <div className="mx-auto px-2" style={{maxWidth:'min(1160px, 152vh)'}}>
 <header className="flex justify-between items-center py-2 gap-2 text-xs sm:text-sm"><button className="text-amber-200 cursor-pointer underline" onClick={()=>readJournal(true)}>Field journal</button><div className="flex gap-2 sm:gap-4">
 <button className="cursor-pointer underline" onClick={()=>{caption(!captions);canvas.current.focus()}}>Story {captions?'on':'off'}</button>
 {active&&<button className="cursor-pointer underline" onClick={()=>{freeze(!pause);canvas.current.focus()}}>{pause?'Resume':'Pause'}</button>}
 {mode!=='title'&&<button className="cursor-pointer underline" onClick={()=>begin('title',false)}>Menu</button>}
 <button className="cursor-pointer underline" onClick={()=>{silent.current=!mute;setMute(!mute);canvas.current.focus()}}>{mute?'Sound off':'Sound on'}</button>
 </div></header>
 <div className="relative bg-black">
 <canvas width="480" height="270" ref={canvas} tabIndex={0} aria-label="Rogers’ Defeat. Steer with arrows or WASD. Space to jump and signal. P to pause." className="w-full block outline-none" style={{imageRendering:'pixelated'}}/>
 {captions&&entry>=0&&!pause&&<div aria-live="polite" className="absolute pointer-events-none text-center" style={{top:mode==='camp'||mode==='signal'?'46%':'10%',left:'3%',width:'94%',lineHeight:1.25,fontSize:'clamp(11px,min(2.65vw,3vh),23px)',background:'#091b22e8',padding:'0.35em 0.5em',fontFamily:'Georgia,serif'}}>
 <strong className="text-amber-200">{chapters[entry][0]}　</strong>{chapters[entry][1]}</div>}
 {mode==='title'&&<div className="absolute inset-0 flex flex-col items-start justify-center pl-[6%]" style={{background:'linear-gradient(90deg,#0c192ae0,transparent 76%)'}}>
 <p className="tracking-widest text-amber-200 text-xs sm:text-lg">DAYTON, KENTUCKY</p>
 <h1 className="font-serif font-black leading-[.94] mb-4" style={{fontSize:'clamp(34px,min(9vw,13vh),104px)',textShadow:'3px 4px #14211f'}}>Rogers’<br/>Defeat</h1>
 <button className={btn+' !bg-amber-300 !text-slate-950 sm:text-xl'} onClick={()=>begin('river',false)}>▶ Start voyage</button>
 </div>}
 {active&&pause&&<div className="absolute inset-0 bg-black/60 grid place-items-center"><button className={btn} onClick={()=>{freeze(false);canvas.current.focus()}}>Resume voyage</button></div>}
 </div>
 {active?<><div className="flex gap-1 mt-2">{mode==='river'&&pad('up','↑')}{mode==='river'&&pad('down','↓')}{['shore','river'].includes(mode)&&[pad('left','←'),pad('right','→')]}{mode!=='rescue'&&pad('action',mode==='river'?'Boost':mode==='shore'?'Jump':mode==='camp'?'Strike':'Wave')}</div>
 <p className="py-2 text-sm text-emerald-100">Arrows or WASD to move. Space for action. P to pause. {mode==='shore'?'Run and jump just before the water. Carry five supplies back to Benham on the left.':mode==='river'?'Steer up and down. Gold crates repair your boat.':''}</p></>:null}
 {mode==='title'&&<><div className="flex gap-2 flex-wrap mt-3 text-sm"><button className={btn} onClick={()=>begin('river',true)}>Relaxed voyage</button><button className={btn} onClick={()=>begin('shore',true)}>Practice shore</button><button className={btn} onClick={classic}>Original arcade</button></div>
 <p className="my-3">Steer with arrows or WASD. Dodge logs and collect gold crates. Hold Space to boost. Relaxed mode gives unlimited lives and a slower river.</p></>}
 {mode==='arrival'&&<div className="py-3"><button className={btn} onClick={()=>begin('shore')}>Continue as Brown</button><p className="mt-2">October 1779. Near present-day Dayton, Native warriors attacked David Rogers’s returning expedition. Rogers died. Two injured men survived together for weeks. Benham can use his hands. Brown can walk. Bring supplies back to camp.</p></div>}
 {mode==='lost'&&<div className="py-3"><button className={btn} onClick={()=>begin(game.current.retry)}>Retry this stage</button> <button className={btn} onClick={()=>begin(game.current.retry,true)}>Retry with unlimited lives</button><p className="mt-2">Your run ended. Both men survived in the historical account.</p></div>}
 {mode==='won'&&<div className="py-3"><h2 className="text-2xl text-amber-200">Rescued! {game.current.score} points</h2><p className="my-2">A boat picked up both men after weeks on shore. What did this game invent? Compare the two accounts below.</p><button className={btn} onClick={()=>begin('river')}>Play again</button></div>}
 <details className="py-3 border-t border-emerald-800 text-sm leading-relaxed" onToggle={e=>{if(e.currentTarget.open&&active)freeze(true)}}><summary className="cursor-pointer text-amber-200">History behind the game</summary>
 <p className="my-2">The Ohio Valley was home and hunting ground to Native nations long before Rogers’s expedition. Both accounts below focus on the travelers. Whose perspective is missing?</p>
 <p><a className="underline" href="https://daytonky.com/dayton-heritage-walking-tour/rogers-defeat-on-the-ohio-river/" target="_blank" rel="noreferrer">Dayton’s heritage tour</a> names Robert Benham and Basil Brown and describes leg injuries. <a className="underline" href="https://www.heritage-history.com/site/hclass/early_america/ebooks/pdf/drake_indians.pdf#page=177" target="_blank" rel="noreferrer">Drake’s account</a> describes hip injuries and a hat signal. Both tell of limited mobility. The obstacles, jumps, supplies, timing and scoring are game inventions. Brown’s injuries make the running and jumping especially speculative.</p></details>
 {journal&&<dialog id="river-journal" onCancel={e=>{e.preventDefault();readJournal(false)}} className="m-auto max-w-3xl w-[94%] max-h-[86vh] text-[#203329] bg-[#fff4d7] backdrop:bg-black/80">
 <div className="sticky top-0 bg-[#12362e] text-white p-3 flex justify-between items-center"><h2 className="font-serif text-xl">Ohio River field journal</h2><button className={btn} onClick={()=>readJournal(false)}>Close</button></div>
 <div className="p-5 font-serif text-lg leading-relaxed">
 <p>These entries retell later accounts. Neither survivor wrote this journal. The game invents the obstacles, jumps and timing.</p>
 {chapters.map(([title,body,source],i)=><section key={title} className="mt-5 border-t border-[#9b926e] pt-3">
 <h3 className="font-bold text-xl">{i+1}. {title}</h3><p>{body}</p>
 <a className="text-sm underline text-[#0c6045]" target="_blank" rel="noreferrer" href={sources[source][1]}>{sources[source][0]}</a></section>)}
 <h3 className="font-bold mt-6">Whose history are we reading?</h3>
 <p>Dayton’s account describes injuries to Benham’s legs. Drake describes his hips. What can both sources support? What would you need to hear from Native communities to understand the conflict over land?</p>
 <p className="mt-4">For your exit ticket, name one detail from an account, one invention by the game designers and one unanswered question. Cite an entry for your first claim.</p>
 <button className={btn+' mt-4'} onClick={()=>readJournal(false)}>Back to the river</button></div></dialog>}
 <footer className="text-emerald-200/80 text-xs pb-4">A game by Jon Taylor and his students at Dayton Independent Schools</footer>
 </div></main>
}
