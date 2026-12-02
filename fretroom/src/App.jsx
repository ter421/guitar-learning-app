import {useState,useMemo,useEffect} from 'react'
import {mod,roots,tuning,stringNames,scales,pc,scaleNotes,chordShapes,altShapes,chordType,chordFull,chordNotes,paths,lessons,progressions} from './theory.js'
import Practice,{Tuner} from './Practice.jsx'
import StrumBoard from './StrumBoard.jsx'

const pages=[['Home','⌂'],['Learning Paths','▤'],['Chord Library','♬'],['Scale Explorer','▥'],['Practice Tools','◷']]
const upcoming=['Jam Studio','Music Theory','My Progress']

// Each page has its own link, e.g. #/chords or #/learn/2 (the second learning path).
const slugs={'Home':'','Learning Paths':'learn','Chord Library':'chords','Scale Explorer':'scales','Practice Tools':'practice'}
function readHash(){
 const [slug='',n]=window.location.hash.replace(/^#\/?/,'').split('/')
 const page=Object.keys(slugs).find(p=>slugs[p]===slug)||'Home'
 const path=paths[n-1]?n-1:0
 return {page,path}}

let ctx
function play(m){ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.type='triangle';o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+1.3)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+1.3)}
const strum=p=>p.forEach((m,i)=>setTimeout(()=>play(m),i*40))
const strumChord=(c,alt=false)=>{const sh=alt&&altShapes[c]?altShapes[c]:chordShapes[c]
 strum(sh[0].map((f,i)=>f==null?null:tuning[i]+f).filter(v=>v!=null))}
const full=n=>chordFull(n).replace(/ seventh$/,' dominant 7th').replace(/ power$/,' power chord')

const WINDOWS={'Full fretboard':[0,15],'Frets 0–5':[0,5],'Frets 4–8':[4,8],'Frets 7–11':[7,11],'Frets 10–15':[10,15]}
const fixes={
 'Reading tablature':'Play fret 5 on the A string, then fret 7. Write each note as a number on six lines, with the highest string on top.',
 'Musical intervals':'Switch the board to Intervals. Find the root and the fifth on neighboring strings.',
 'Five pentatonic shapes':'Use the Show menu to step through the fret windows and find the nearest root in each.',
 'Three notes per string':'Play the scale with three notes on each string. Go up with alternate picking.',
 'CAGED system':'Play C, A, G, E and D major shapes. Find the same root higher on the neck for each one.',
 'Chord tones':'Pick a chord in the Chord Library and find its notes on the board above.',
 'Target chord tones':'Loop G–D–Em–C with the metronome and land on a chord tone each bar.',
 'Changing chords':'Loop two chords with the metronome. Anticipate the next chord’s third before you change.'}
const loadDone=()=>{try{return new Set(JSON.parse(localStorage.getItem('fretroom-done')||'[]'))}catch{return new Set()}}

const firstOpen=(d,p)=>{const i=lessons[p].findIndex((_,j)=>!d.has(`${p}-${j}`));return i<0?0:i}

const Btn=({on,primary,className='',...p})=><button className={`btn ${on?'btn-on':''} ${primary?'btn-primary':''} ${className}`} {...p}/>
const Select=({label,value,onChange,options})=><label className="field">{label}
 <select value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select></label>

function Fretboard({root,scale,frets=15,labels='notes',win=[0,15]}){
 const ints=scales[scale][0],r=pc(root),fs=[...Array(frets+1).keys()],dots=[3,5,7,9,12,15]
 const degs=scales[scale][2].split(' '),names={}
 scaleNotes(root,scale).forEach((n,i)=>{names[mod(r+ints[i])]=n})
 return <div className="overflow-x-auto rounded-xl border border-[#343a2f] bg-[#111411] p-3">
  <div className="grid min-w-max items-center" style={{gridTemplateColumns:`28px repeat(${frets+1},53px)`}}>
   <div/>{fs.map(f=><div key={f} className="h-6 text-center text-[11px] font-semibold tabular-nums text-muted">{f}</div>)}
   {[5,4,3,2,1,0].map(s=>[<div key={'n'+s} className="text-center text-[11px] text-muted">{stringNames[s]}</div>,
    ...fs.map(f=>{const m=tuning[s]+f,d=mod(m-r),inScale=ints.includes(d),out=f<win[0]||f>win[1]
     return <div key={s+'-'+f} className={`relative grid h-[47px] place-items-center border-r-2 ${f?'border-[#9b8b73] bg-[#45352a]':'border-[#d8c8a4] border-r-4 bg-[#272821]'}`}>
      <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-[#d9c7a0]/80" style={{height:`${1+(5-s)*.4}px`}}/>
      {inScale&&<button onClick={()=>play(m)} aria-label={`Play ${names[mod(m)]}`}
       className={`relative z-10 grid h-[31px] w-[31px] place-items-center rounded-full text-xs font-extrabold text-[#1d2414] shadow-md shadow-black/40 transition hover:scale-110 ${out?'opacity-25':''} ${d===0?'bg-[#ffc77d]':'bg-[#c8dd83]'}`}>{labels==='notes'?names[mod(m)]:degs[ints.indexOf(d)]}</button>}
     </div>})])}
   <div/>{fs.map(f=><div key={'d'+f} className="flex h-5 items-center justify-center gap-1">
    {dots.includes(f)&&<i className="h-2 w-2 rounded-full bg-[#5b6050]"/>}{f===12&&<i className="h-2 w-2 rounded-full bg-[#5b6050]"/>}</div>)}
  </div></div>}

function Board({root,scale}){
 const [labels,setLabels]=useState('notes'),[w,setW]=useState('Full fretboard')
 return <div className="grid gap-3">
  <div className="flex flex-wrap items-end gap-3"><Select label="Show" value={w} onChange={setW} options={Object.keys(WINDOWS)}/>
   <div className="flex gap-2"><Btn on={labels==='notes'} onClick={()=>setLabels('notes')}>Notes</Btn><Btn on={labels==='degrees'} onClick={()=>setLabels('degrees')}>Intervals</Btn></div></div>
  <Fretboard root={root} scale={scale} labels={labels} win={WINDOWS[w]}/></div>}

function Diagram({name,alt}){
 const shape=alt&&altShapes[name]?altShapes[name]:chordShapes[name],[fs,fing]=shape
 const used=fs.filter(x=>x>0),base=Math.max(...fs.filter(x=>x!==null))>4?Math.min(...used):1
 return <svg viewBox="0 0 220 215" className="mx-auto block w-full max-w-[270px]" role="img" aria-label={`${name} chord diagram`}>
  <text x="10" y="60" fill="#a9ada1" fontSize="11">{base}fr</text>
  {[0,1,2,3,4].map(i=><line key={i} x1="35" x2="180" y1={40+i*35} y2={40+i*35} stroke="#bcb4c4" strokeWidth={i===0&&base===1?5:1.5}/>)}
  {fs.map((f,i)=>{const x=35+i*29,y=40+((f??0)-base+.5)*35
   return <g key={i}><line x1={x} x2={x} y1="40" y2="180" stroke="#a6a0ac" strokeWidth={1+(5-i)*.26}/>
    {f==null||f===0?<text x={x} y="30" textAnchor="middle" fontSize="15" fill={f==null?'#a9ada1':'#f4b66b'}>{f==null?'×':'○'}</text>
     :<><circle cx={x} cy={y} r="11" fill="#d8ee82"/><text x={x} y={y+4} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1b2311">{fing[i]}</text></>}
    <text x={x} y="200" textAnchor="middle" fontSize="11" fill="#a9ada1">{stringNames[i]}</text></g>})}
 </svg>}

function Title({eyebrow,title,sub}){return <header className="mb-5"><div className="eyebrow">{eyebrow}</div>
 <h1 className="my-1.5 text-[clamp(32px,5vw,56px)] font-extrabold leading-[1.06] tracking-tighter">{title}</h1><p className="text-muted">{sub}</p></header>}

function Home({go}){
 const tones=['border-t-[#788450]','border-t-[#bd955c]','border-t-[#8b8ca8]'],done=loadDone()
 return <div className="grid gap-5">
  <section className="relative flex min-h-[320px] items-center overflow-hidden rounded-[22px] border border-[#444b38] bg-[radial-gradient(ellipse_at_80%_50%,#6e4c2b70,transparent_58%),linear-gradient(120deg,#242a1b,#151714_72%)] p-6 sm:p-9">
   <div className="relative z-10 max-w-xl"><div className="eyebrow">Your personal guitar studio / 01</div>
    <h1 className="mt-2 text-[clamp(36px,5vw,59px)] font-extrabold leading-[1.06] tracking-tighter">Find your sound.<br/><span className="text-accent">Play your way.</span></h1>
    <p className="my-4 max-w-md text-muted">From your first open chord to a confident solo. Explore the fretboard, hear the notes and practice with guided lessons.</p>
    <Btn primary onClick={()=>go('Learning Paths')}>Start learning →</Btn></div></section>
  <div className="grid gap-3.5 md:grid-cols-3">{paths.map((p,i)=>{
   const total=lessons[i].length,n=lessons[i].filter((_,j)=>done.has(`${i}-${j}`)).length
   return <article key={p.name} className={`panel flex min-h-[245px] flex-col gap-3 border-t-[3px] transition hover:-translate-y-0.5 hover:!border-t-accent ${tones[i]}`}>
    <div className="text-[44px] font-extrabold leading-none tracking-tighter text-[#b9c690]">0{i+1}</div>
    <div className="flex flex-wrap gap-2"><span className="tag">{p.level}</span><span className="tag text-gold">{p.time}</span><span className="tag">{total} lessons</span></div>
    <h3 className="text-lg font-bold">{p.name}</h3><p className="text-muted">{p.desc}</p><p className="text-xs text-muted">{p.topics.join(' · ')}</p>
    <div className="mt-auto grid gap-1.5">
     <div className="h-[6px] overflow-hidden rounded bg-[#34323b]"><i className="block h-full rounded bg-accent transition-all" style={{width:`${n/total*100}%`}}/></div>
     <small className="text-xs text-muted">{n} of {total} done</small></div>
    <Btn className="self-start" onClick={()=>go('Learning Paths',i)}>{n===0?'Open path':n===total?'Review path':'Continue'}</Btn></article>})}</div></div>}

function Learn({pi,onPath,onPractice}){
 // The selected lesson belongs to one path, so changing paths (including with Back) starts at lesson 1.
  const [pos,setPos]=useState(()=>({pi,li:firstOpen(loadDone(),pi)})),[done,setDone]=useState(loadDone)
 if(pos.pi!==pi)setPos({pi,li:firstOpen(done,pi)})
 const li=pos.pi===pi?pos.li:0,setLi=i=>setPos({pi,li:i})
 const list=lessons[pi],[title,text,ex,tool]=list[li],exercise=fixes[title]??ex,[kind,arg]=tool.split(':')
 const prog=title==='Chord transitions'?[progressions[0]]:title==='Common progressions'?[progressions[1],progressions[2]]:[]
 const key=`${pi}-${li}`,count=list.filter((_,i)=>done.has(`${pi}-${i}`)).length
  const toggle=()=>{const was=done.has(key)
  setDone(d=>{const n=new Set(d);n.has(key)?n.delete(key):n.add(key)
   try{localStorage.setItem('fretroom-done',JSON.stringify([...n]))}catch{}
   return n})
  if(!was&&li<list.length-1)setLi(li+1)}
 return <div className="grid gap-5"><Title eyebrow="Structured curriculum" title="Learning Paths" sub="Pick a path, work through each lesson and try the example."/>
  <div className="flex flex-wrap gap-2">{paths.map((p,i)=><Btn key={p.name} on={i===pi} onClick={()=>onPath(i)}>{p.name}</Btn>)}</div>
  <div className="grid items-start gap-4 md:grid-cols-[255px_minmax(0,1fr)]">
   <div className="panel grid gap-1.5">
    <div className="mb-1 h-[7px] overflow-hidden rounded bg-[#34323b]"><i className="block h-full rounded bg-accent transition-all" style={{width:`${count/list.length*100}%`}}/></div>
    <small className="mb-1 text-xs text-muted">{count} of {list.length} complete</small>
    <div className="grid max-h-[560px] gap-1.5 overflow-auto">{list.map((l,i)=>
     <Btn key={l[0]} on={i===li} className="flex items-center gap-2 text-left" onClick={()=>setLi(i)}>
      <span>{i+1}. {l[0]}</span>{done.has(`${pi}-${i}`)&&<span className="ml-auto text-mint">✓</span>}</Btn>)}</div></div>
   <div className="panel grid gap-4">
    <div><span className="eyebrow">Lesson {li+1}</span><h2 className="text-2xl font-bold tracking-tight">{title}</h2></div>
    <p className="text-ink/90">{text}</p>
    <div className="rounded-r border-l-[3px] border-accent bg-[#2a2f23] p-3 text-[#dce7c0]"><b>Try this:</b> {exercise}</div>
    {kind==='scale'&&<Example scale={arg}/>}
        {kind==='chord'&&<StrumBoard shape={chordShapes[arg]} onPlay={play} chord={arg}/>}
    {kind==='tool'&&<Tuner/>}
    {(kind==='practice'||kind==='tech')&&<Btn className="self-start" onClick={onPractice}>Open metronome →</Btn>}
    {prog.map(p=><div key={p.join()} className="flex flex-wrap gap-2">{p.map(c=><Btn key={c} onClick={()=>strumChord(c)}>▶ {c}</Btn>)}</div>)}
    <div className="flex gap-2"><Btn primary onClick={toggle}>{done.has(key)?'Mark incomplete':'Mark complete'}</Btn>
     <Btn disabled={li===list.length-1} onClick={()=>setLi(li+1)}>Next →</Btn></div></div></div></div>}
const Example=({scale})=>{const [r,setR]=useState('A');return <div className="grid gap-2"><Select label="Key" value={r} onChange={setR} options={roots}/><Board root={r} scale={scale}/></div>}

function Chords(){
 const [q,setQ]=useState(''),[c,setC]=useState('C'),[alt,setAlt]=useState(false)
 const names=Object.keys(chordShapes).filter(n=>`${n} ${full(n)}`.toLowerCase().includes(q.toLowerCase()))
 const shape=alt&&altShapes[c]?altShapes[c]:chordShapes[c]
 return <div className="grid gap-5"><Title eyebrow="Learn your shapes" title="Chord Library" sub="Explore playable diagrams, then strum the strings yourself."/>
  <div className="panel grid gap-4">
   <input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search chords…" aria-label="Search chords" className="btn text-ink"/>
   <div className="flex flex-wrap gap-2">{names.map(n=><Btn key={n} on={n===c} className="min-w-14" onClick={()=>{setC(n);setAlt(false)}}>{n}</Btn>)}{!names.length&&<p className="text-muted">No matching chord.</p>}</div>
   <div className="grid gap-4 md:grid-cols-2">
    <div className="panel"><div className="mb-2 flex items-center justify-between"><h2 className="text-2xl font-bold">{full(c)}</h2><span className="tag">{['F','Bm','B','B7'].includes(c)?'Intermediate':'Beginner'}</span></div>
     <Diagram name={c} alt={alt}/>
     <div className="mt-3 flex flex-wrap justify-center gap-2">{shape[0].map((f,i)=><Btn key={i} disabled={f==null} onClick={()=>play(tuning[i]+f)}>{stringNames[i]} {f==null?'×':f}</Btn>)}</div></div>
    <div className="grid content-start gap-4">
     <div><span className="eyebrow">Chord notes</span><div className="mt-1 flex flex-wrap gap-2">{chordNotes(c).map(n=><div key={n} className="rounded-lg border border-line bg-panel2 px-3 py-2 text-lg font-bold first:border-[#9a744a] first:text-gold">{n}</div>)}</div></div>
     {altShapes[c]&&<div className="flex flex-wrap gap-2"><Btn on={!alt} onClick={()=>setAlt(false)}>Main shape</Btn><Btn on={alt} onClick={()=>setAlt(true)}>Alternative</Btn></div>}
     <p className="text-muted"><b>Fingering:</b> 1 index, 2 middle, 3 ring, 4 pinky. ○ = open, × = muted. Type: {chordType(c)}.</p></div></div>
   <div className="panel"><span className="eyebrow">Strum it</span><div className="mt-2"><StrumBoard shape={shape} onPlay={play} chord={c}/></div></div></div></div>}

function Scales(){
 const [key,setKey]=useState('A'),[scale,setScale]=useState('Minor Pentatonic'),s=scales[scale]
 const notes=useMemo(()=>scaleNotes(key,scale),[key,scale])
 return <div className="grid gap-5"><Title eyebrow="Map the neck" title="Scale Explorer" sub="Choose any root and scale. Tap a note to hear it."/>
  <div className="panel grid gap-4"><div className="flex flex-wrap gap-3"><Select label="Root" value={key} onChange={setKey} options={roots}/><Select label="Scale" value={scale} onChange={setScale} options={Object.keys(scales)}/></div>
   <Board root={key} scale={scale}/>
   <div className="flex flex-wrap gap-4 text-xs text-muted"><span><b className="mr-1.5 inline-block h-3 w-3 rounded-full bg-gold align-middle"/>Root</span><span><b className="mr-1.5 inline-block h-3 w-3 rounded-full bg-[#c8dd83] align-middle"/>Scale tone</span></div>
   <div className="flex flex-wrap gap-2">{notes.map((n,i)=><div key={n+i} className="grid min-w-[43px] gap-0.5 rounded-lg border border-line bg-panel2 px-2.5 py-2 text-center first:border-[#9a744a] first:text-gold"><strong className="text-[17px]">{n}</strong><small className="text-[10px] text-muted">{s[2].split(' ')[i]}</small></div>)}</div>
   <p className="text-muted">{s[3]}</p></div></div>}

export default function App(){
 const [{page,path},setRoute]=useState(readHash),[open,setOpen]=useState(false)
 const go=(p,i=0)=>{setOpen(false)
  const hash=`#/${slugs[p]}${p==='Learning Paths'?`/${i+1}`:''}`
  if(window.location.hash!==hash)window.location.hash=hash}
 // Runs for in-app navigation and for the browser's Back and Forward buttons.
 useEffect(()=>{const sync=()=>{setRoute(readHash());setOpen(false)}
  window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
 useEffect(()=>{window.scrollTo(0,0)},[page])
 useEffect(()=>{document.title=page==='Home'?'Fretroom':`${page} · Fretroom`},[page])
 useEffect(()=>{if(!open)return
  const onKey=e=>e.key==='Escape'&&setOpen(false)
  window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[open])
 return <div className="min-h-screen md:grid md:grid-cols-[238px_minmax(0,1fr)]">
  {open&&<div className="fixed inset-0 z-10 bg-black/60 md:hidden" aria-hidden="true" onClick={()=>setOpen(false)}/>}
  <aside className={`fixed inset-y-0 left-0 z-20 flex w-[250px] flex-col border-r border-line bg-[#151714] p-4 pt-6 transition-transform md:sticky md:top-0 md:h-screen md:w-auto md:translate-x-0 ${open?'translate-x-0':'-translate-x-full'}`}>
   <div className="mx-2 mb-8 flex items-center gap-2.5 text-[27px] font-black tracking-[-.065em]">
    <span className="grid h-[35px] w-[35px] -rotate-[10deg] place-items-center rounded-[50%_50%_50%_20%] bg-accent text-2xl text-[#1b2110]">♩</span>fretroom<span className="text-accent">.</span></div>
   <nav className="grid gap-1.5">{pages.map(([p,i])=><Btn key={p} on={page===p} aria-current={page===p?'page':undefined} onClick={()=>go(p)}
     className={`flex items-center gap-3 !rounded-lg !border-transparent !bg-transparent text-left font-semibold text-muted ${page===p?'!bg-[#303929] !text-[#e5f5ad] shadow-[inset_3px_0_#d8ee82]':''}`}><span className="w-[22px] text-center text-[17px]">{i}</span>{p}</Btn>)}
    {upcoming.map(p=><button key={p} disabled className="btn flex !border-transparent !bg-transparent text-left text-muted">{p}<span className="tag ml-auto">soon</span></button>)}</nav>
   <div className="mt-auto border-t border-line px-2 pt-4 text-xs text-muted"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-mint"/><strong className="text-mint">Local studio</strong><br/>No account. Free access.</div></aside>
  <main className="mx-auto w-full min-w-0 max-w-[1500px] px-3.5 pb-16 pt-4 md:px-9 md:pt-7">
   <div className="mb-7 flex items-center justify-between gap-3 border-b border-[#30352c] pb-3.5">
    <div className="flex items-center gap-2.5"><Btn className="md:hidden" aria-label="Open navigation" onClick={()=>setOpen(!open)}>☰</Btn><span className="eyebrow">{page==='Home'?'Your practice space':page}</span></div>
    <div className="text-xs text-muted"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-mint"/>Free access · No sign-up</div></div>
   {page==='Home'&&<Home go={go}/>}{page==='Learning Paths'&&<Learn pi={path} onPath={i=>go('Learning Paths',i)} onPractice={()=>go('Practice Tools')}/>}{page==='Chord Library'&&<Chords/>}{page==='Scale Explorer'&&<Scales/>}{page==='Practice Tools'&&<Practice/>}
   <footer className="mt-8 text-xs text-muted">Fretroom / Learn · Visualize · Practice.</footer></main></div>}