// Each turn stands for part of the weeks on shore, never a literal day.
export const stages = [
  ['The riverbank','Brown can walk. Benham can work with his hands. How will you share the work?',0],
  ['A cold rain','A roof will keep the stores dry. Without one, lose an extra meal tonight.',1],
  ['A break in the clouds','A good chance to stock up. A watch takes time away from gathering.',0],
  ['A hard frost','Without a shelter, cold costs one extra point of strength tonight.',2],
  ['Voices downstream','The boat will pass after this turn. You need two watches and a signal.',0],
]
export const start = () => ({turn:0,time:4,food:1,water:0,wood:0,life:4,watch:0,roof:false,signal:false,log:[],result:''})
export function moves(s) {
  return [
    ['water','Fetch water','Brown brings water for two rounds.',1,s.water>=3?'Water full':''],
    ['food','Find food','Both work together for two meals.',2,s.food>=3?'Food full':''],
    ['wood','Collect wood','Brown gathers two bundles.',1,s.wood>=4?'Wood full':''],
    ['roof','Build shelter','Benham uses two bundles. Protects against rain and frost.',2,s.roof?'Built':s.wood<2?'Need 2 wood':''],
    ['watch','Watch the river','Brown finds a better lookout. Take two watches in all.',1,s.watch>=2?'Lookout ready':s.last===s.turn?'Once per round':''],
    ['signal','Prepare a signal','Benham fixes a hat to a pole. Costs one wood.',1,s.signal?'Ready':!s.wood?'Need 1 wood':''],
    ['rest','Rest together','Recover one strength, up to four.',2,s.life>=4?'At full strength':''],
  ].map(([id,label,hint,cost,reason])=>({id,label,hint,cost,reason:reason||(s.time<cost?'Too late':'')}))
}
export function play(prev,id) {
  if(prev.result) return prev
  const s={...prev}
  if(id==='night'){
    const [title,,weather]=stages[s.turn]
    const meals=1+Number(!s.roof&&weather===1)
    const loss=Math.max(0,meals-s.food)+Number(!s.water)*2+Number(!s.roof&&weather===2)
    s.food=Math.max(0,s.food-meals)
    s.water=Math.max(0,s.water-1)
    s.life=Math.max(0,s.life-loss)
    s.log=[...s.log,title+' • '+(loss?'Lost '+loss+' strength.':'Both made it through safely.')]
    if(!s.life) s.result='The camp ran out of strength'
    else if(s.turn===stages.length-1) s.result=s.signal&&s.watch===2?'A boat turns toward shore':'The boat passes by'
    else {s.turn++;s.time=4}
    return s
  }
  const m=moves(s).find(a=>a.id===id)
  if(!m||m.reason) return prev
  s.time-=m.cost
  if(id==='wood'||id==='food'||id==='water') s[id]+=2
  if(id==='roof'){s.wood-=2;s.roof=true}
  if(id==='signal'){s.wood--;s.signal=true}
  if(id==='watch'){s.watch++;s.last=s.turn}
  if(id==='rest') s.life++
  s.log=[...s.log,m.label+' ('+m.cost+' time)']
  return s
}
