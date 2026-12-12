import {useState} from 'react'
import {start,play,moves,stages} from './camp.js'
import {Waves,TentTree,Undo2} from 'lucide-react'

export default function RiverCamp({classic}){
 const [history,setHistory]=useState([])
 const s=history.at(-1)
 const go=id=>setHistory(h=>[...h,play(h.at(-1),id)])
 const reset=()=>setHistory([])
 const intro=!s
 const done=s?.result
 const button='border border-emerald-400/60 text-emerald-100 hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-amber-300 px-4 py-3 cursor-pointer disabled:cursor-default disabled:border-slate-600 disabled:text-slate-400 disabled:bg-transparent'
 return <main className="h-full overflow-y-auto bg-[#081d1d] text-emerald-50 font-sans">
 <div className="max-w-5xl mx-auto p-5 sm:p-8">
 <header className="flex justify-between items-center gap-2 border-b border-emerald-300/30 pb-4 text-emerald-300 font-mono">
 <span className="flex items-center gap-3"><Waves/> OHIO RIVER / 1779</span>
 {s&&<button className="underline cursor-pointer" onClick={reset}>Main menu</button>}</header>
 {intro?<section className="max-w-3xl mx-auto py-10">
 <p className="text-amber-200 tracking-widest">DAYTON, KENTUCKY</p>
 <h1 className="font-serif text-5xl sm:text-7xl my-5">Rogers’ Defeat</h1>
 <p className="text-xl leading-relaxed">In October 1779, Native warriors attacked David Rogers’s returning supply expedition on the Ohio River near present-day Dayton. Rogers died. Two wounded survivors had to work together for weeks before a boat picked them up.</p>
 <p className="my-5 text-lg">You’re planning for both survivors. Can you keep the camp going and catch the attention of a passing crew?</p>
 <div className="flex gap-4 flex-wrap my-6"><button className={button+' bg-emerald-800 font-bold'} onClick={()=>setHistory([start()])}>Play five rounds</button>
 <button className={button} onClick={classic}>Original arcade mode</button></div>
 <p>Five rounds take about three minutes. Arcade mode includes the river journey, weather and a longer survival challenge. Both use invented rules and outcomes.</p>
 <p className="mt-6 text-emerald-300">A local history game by Jon Taylor and his students at Dayton Independent Schools</p>
 </section>:done?<section className="py-8 max-w-3xl mx-auto text-lg">
 <p className="text-amber-200">YOUR SIMULATION</p><h1 className="font-serif text-5xl my-5">{done}</h1>
 <p>{s.life===0?'Try storing water before the next round.':s.watch<2?'Take a watch in two different rounds.':!s.signal?'Keep a bundle of wood for your signal.':'You prepared a signal and kept watch while meeting the camp’s needs.'}</p>
 <h2 className="text-2xl mt-7 mb-2">What happened in 1779?</h2><p>A passing boat rescued both men after weeks on shore. The city’s account names Robert Benham and Basil Brown. Our five rounds and the two watches are game rules. Which choice would you change if you had to tell this story from the boat crew’s point of view?</p>
 <button className={button+' my-5'} onClick={()=>setHistory([start()])}>Play again</button>
 </section>:<section>
 <div aria-live="polite"><p className="mt-5 text-amber-200 font-mono">ROUND {s.turn+1} / 5　 •　 {s.time} TIME LEFT</p>
 <h1 className="font-serif text-4xl my-2">{stages[s.turn][0]}</h1>
 <p className="text-lg">{stages[s.turn][1]}</p>
 <div className="flex flex-wrap gap-x-6 gap-y-1 my-4 font-bold text-xl text-emerald-200">
 <span>Strength {s.life}/4</span><span>Meals {s.food}</span><span>Water {s.water}</span><span>Wood {s.wood}</span><span>Watch {s.watch}/2</span><span>Signal {s.signal?'ready':'needed'}</span></div>
 <p className="mb-4">Finish round five with strength, two watches and a signal. Each night costs one meal and one water. A missing meal costs one strength and missing water costs two.</p></div>
 <div className="grid sm:grid-cols-2 gap-2">{moves(s).map(m=><button key={m.id} disabled={!!m.reason} className={button+' text-left'} onClick={()=>go(m.id)}>
 <strong>{m.label} · {m.cost} time</strong>{m.reason&&' / '+m.reason}<br/>{m.hint}</button>)}</div>
 <div className="flex gap-3 items-center flex-wrap my-4"><button className={button+' bg-emerald-800 font-bold'} onClick={()=>go('night')}>End round</button>
 <button className={button+' flex items-center gap-2'} disabled={history.length<2} onClick={()=>setHistory(h=>h.slice(0,-1))}><Undo2 size={17}/>Undo</button>
 <span role="status" className="text-amber-200">{s.log.at(-1)||'Try fetching water first.'} {s.roof&&'Shelter built.'}</span></div>
 </section>}
 {s&&<details className="my-4"><summary className="cursor-pointer">Camp journal</summary>{s.log.map((l,i)=><p key={i}>{l}</p>)}</details>}
 <details open={!!done} className="border-t border-emerald-300/30 py-4 leading-relaxed"><summary className="cursor-pointer text-emerald-300"><TentTree className="inline mx-2"/>History and sources</summary>
 <p className="my-3">The Ohio Valley was home and hunting ground to Native nations long before this expedition. The Revolution here also involved control of land and river travel. These accounts center the expedition. Neither gives us a firsthand explanation from the Native participants.</p>
 <p><a className="underline text-amber-200" target="_blank" rel="noreferrer" href="https://daytonky.com/dayton-heritage-walking-tour/rogers-defeat-on-the-ohio-river/">City of Dayton heritage tour</a> names the two men and describes Benham’s leg injuries. <a className="underline text-amber-200" target="_blank" rel="noreferrer" href="https://www.heritage-history.com/site/hclass/early_america/ebooks/pdf/drake_indians.pdf#page=177">Francis Drake’s later account</a> describes hip injuries and a hat signal. Both tell of limited mobility. The game uses that shared detail. Weather, dialogue, resources and timing are simulations.</p></details>
 </div></main>
}
