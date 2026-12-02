import {useState,useEffect,useRef} from 'react'
import {tuning,stringNames,roots,mod} from './theory.js'

let ctx
const ac=()=>{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume();return ctx}
function tone(freq,dur,vol,type='square'){const a=ac(),o=a.createOscillator(),g=a.createGain(),t=a.currentTime
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur)
 o.connect(g).connect(a.destination);o.start(t);o.stop(t+dur)}
const Btn=({on,primary,className='',...p})=><button className={`btn ${on?'btn-on':''} ${primary?'btn-primary':''} ${className}`} {...p}/>
const Slider=({label,value,set,min,max,unit=''})=><label className="field">{label}: <span className="text-ink">{value}{unit}</span>
 <input type="range" min={min} max={max} value={value} onChange={e=>set(+e.target.value)} className="w-full accent-accent"/></label>

function Metronome(){
 const [bpm,setBpm]=useState(80),[sig,setSig]=useState(4),[vol,setVol]=useState(60),[run,setRun]=useState(false),[beat,setBeat]=useState(-1)
 const live=useRef({}); live.current={bpm,sig,vol}
 useEffect(()=>{
  if(!run){setBeat(-1);return}
    let n=0,id,next=performance.now()
  const tick=()=>{const {bpm,sig,vol}=live.current,b=n%sig
   tone(b===0?1500:1000,.05,vol/100*.4);setBeat(b);n++
   next+=60000/bpm;id=setTimeout(tick,Math.max(0,next-performance.now()))}
  tick();return()=>clearTimeout(id)},[run])
 return <div className="panel grid gap-4"><h3 className="text-lg font-bold">Metronome</h3>
  <div className="text-[44px] font-extrabold leading-none tracking-tighter text-accent">{bpm}<span className="ml-2 text-base font-medium text-muted">BPM</span></div>
  <div className="flex flex-wrap gap-2">{[...Array(sig).keys()].map(i=>
   <span key={i} className={`grid h-[27px] w-[27px] place-items-center rounded-md border border-line text-[11px] ${beat===i?'border-accent bg-accent text-[#202715]':'bg-[#252a23] text-[#bdc5b7]'}`}>{i+1}</span>)}</div>
  <Slider label="Tempo" value={bpm} set={setBpm} min={30} max={240}/>
  <Slider label="Volume" value={vol} set={setVol} min={0} max={100} unit="%"/>
  <div className="flex flex-wrap items-center gap-2"><Btn primary className="min-w-[110px]" onClick={()=>setRun(!run)}>{run?'■ Stop':'▶ Start'}</Btn>
   {[2,3,4,5,6,7].map(s=><Btn key={s} on={s===sig} className="min-w-11" onClick={()=>setSig(s)}>{s}/4</Btn>)}</div></div>}

function Timer(){
 const [mins,setMins]=useState(15),[secs,setSecs]=useState(0),[run,setRun]=useState(false)
 useEffect(()=>{if(!run)return;const id=setInterval(()=>setSecs(s=>s+1),1000);return()=>clearInterval(id)},[run])
 const left=Math.max(0,mins*60-secs),fmt=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
 useEffect(()=>{if(run&&left===0){setRun(false);tone(880,.6,.3,'triangle')}},[left,run])
 return <div className="panel grid gap-4"><h3 className="text-lg font-bold">Practice timer</h3>
  <div className="text-[44px] font-extrabold leading-none tracking-tighter text-accent tabular-nums">{fmt(left)}</div>
  <div className="h-[7px] overflow-hidden rounded bg-[#34323b]"><i className="block h-full rounded bg-accent transition-all" style={{width:`${Math.min(100,secs/(mins*60)*100)}%`}}/></div>
  <Slider label="Session length" value={mins} set={m=>{setMins(m);setSecs(0)}} min={5} max={60} unit=" min"/>
  <div className="flex gap-2"><Btn primary className="min-w-[110px]" onClick={()=>setRun(!run)}>{run?'Pause':'▶ Start'}</Btn><Btn onClick={()=>{setRun(false);setSecs(0)}}>Reset</Btn></div></div>}

export function Tuner(){
 const [on,setOn]=useState(null)
 const play=i=>{const m=tuning[i];tone(440*2**((m-69)/12),2.2,.25,'triangle');setOn(i);setTimeout(()=>setOn(null),600)}
 return <div className="panel grid gap-4 lg:col-span-2"><div><h3 className="text-lg font-bold">Reference tones</h3>
  <p className="text-muted">Play each open string, then tune yours to match. Start with the thickest string.</p></div>
  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{tuning.map((m,i)=>
   <Btn key={i} on={on===i} className="grid gap-0.5 py-3" onClick={()=>play(i)} aria-label={`Play string ${6-i}`}>
    <strong className="text-xl">{roots[mod(m)]}<sub className="text-xs font-normal">{Math.floor(m/12)-1}</sub></strong>
    <small className="text-[11px] text-muted">String {6-i} · {stringNames[i]}</small></Btn>)}</div></div>}

export default function Practice(){
 return <div className="grid gap-5">
  <header className="mb-1"><div className="eyebrow">Build good habits</div>
   <h1 className="my-1.5 text-[clamp(32px,5vw,56px)] font-extrabold leading-[1.06] tracking-tighter">Practice Tools</h1>
   <p className="text-muted">Keep time, track your session and tune up.</p></header>
  <div className="grid gap-4 lg:grid-cols-2"><Metronome/><Timer/><Tuner/></div></div>}