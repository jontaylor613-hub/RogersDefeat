import {useEffect,useRef,useState} from 'react'
import {scene,advance} from './camp.js'
import {paint} from './riverArt.js'
import {SFX} from './sounds.js'

const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Space:'action'}
const btn='border border-[#92ab98] bg-[#142f32] text-[#fff0c3] hover:bg-[#286255] px-3 py-2 cursor-pointer font-bold focus-visible:outline-amber-300'
export default function RiverCamp({classic}){
 const canvas=useRef(),game=useRef(scene()),input=useRef({}),silent=useRef(false),paused=useRef(false)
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
  set(next);freeze(false);sound('click');canvas.current.focus({preventScroll:true})
 }
 useEffect(()=>{
  const c=canvas.current.getContext('2d')
  const key=e=>{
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
   paint(c,s)
   id=requestAnimationFrame(frame)
  }
  id=requestAnimationFrame(frame)
  return ()=>{cancelAnimationFrame(id);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);window.removeEventListener('blur',blur)}
 },[])
 const active=['river','shore','camp','signal','rescue'].includes(mode)
 const pad=(id,name)=><button key={id} className={btn+' flex-1 touch-none select-none text-xl'} aria-label={id} onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);canvas.current.focus({preventScroll:true});press(id,true)}} onLostPointerCapture={()=>press(id,false)} onPointerCancel={()=>press(id,false)} onPointerUp={()=>press(id,false)}>{name}</button>
 return <main className="h-full overflow-auto bg-[#081519] text-[#fff0c3] font-mono">
 <div className="mx-auto px-2" style={{maxWidth:'min(1160px, 152vh)'}}>
 <header className="flex justify-between items-center py-2 gap-2 text-sm"><span>OHIO RIVER / 1779</span><div className="flex gap-3">
 {active&&<button className="cursor-pointer underline" onClick={()=>{freeze(!pause);canvas.current.focus()}}>{pause?'Resume':'Pause'}</button>}
 {mode!=='title'&&<button className="cursor-pointer underline" onClick={()=>begin('title',false)}>Menu</button>}
 <button className="cursor-pointer underline" onClick={()=>{silent.current=!mute;setMute(!mute);canvas.current.focus()}}>{mute?'Sound off':'Sound on'}</button>
 </div></header>
 <div className="relative bg-black">
 <canvas width="480" height="270" ref={canvas} tabIndex={0} aria-label="Rogers’ Defeat. Steer with arrows or WASD. Space to jump and signal. P to pause." className="w-full block outline-none" style={{imageRendering:'pixelated'}}/>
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
 <footer className="text-emerald-200/80 text-xs pb-4">A game by Jon Taylor and his students at Dayton Independent Schools</footer>
 </div></main>
}
