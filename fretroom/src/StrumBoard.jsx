import {useState,useRef} from 'react'
import {tuning,stringNames,roots,mod,pc,chordNotes} from './theory.js'

const X0=56,FW=96,FRETS=5,SY=i=>30+(5-i)*32,W=X0+FW*FRETS+46,H=216

export default function StrumBoard({shape,onPlay,chord}){
 const [fr,fing]=shape
 const [hits,setHits]=useState({}),[showNotes,setShowNotes]=useState(false),last=useRef(0),down=useRef(false)
 const used=fr.filter(f=>f>0),base=Math.max(...fr.filter(f=>f!=null))>4?Math.min(...used):1
 const cx=f=>X0+(f-base+.5)*FW
 const bar=fr.map((f,i)=>f>0&&fing[i]===1?i:-1).filter(i=>i>=0)
 // Use the chord's own spelling (G# in E major, not Ab).
 const tones=chord?chordNotes(chord):[],spell={}
 tones.forEach(n=>{spell[pc(n)]=n})
 const noteAt=i=>{const p=mod(tuning[i]+fr[i]);return spell[p]??roots[p]}

 const pluck=i=>{
  if(fr[i]!=null)onPlay(tuning[i]+fr[i])
  setHits(h=>({...h,[i]:(h[i]||0)+1}))}
 const sweep=order=>order.forEach((i,k)=>setTimeout(()=>pluck(i),k*45))
 const yOf=e=>{const r=e.currentTarget.getBoundingClientRect();return (e.clientY-r.top)/r.height*H}

 const onDown=e=>{e.currentTarget.setPointerCapture(e.pointerId);down.current=true;last.current=yOf(e)
  for(let i=0;i<6;i++)if(Math.abs(last.current-SY(i))<9)pluck(i)}
 const onMove=e=>{if(!down.current)return
  const y=yOf(e),a=last.current
  const crossed=[0,1,2,3,4,5].filter(i=>(a-SY(i))*(y-SY(i))<0).sort((p,q)=>y>a?SY(p)-SY(q):SY(q)-SY(p))
  crossed.forEach((i,k)=>setTimeout(()=>pluck(i),k*18))
  last.current=y}
 const onUp=()=>{down.current=false}

 return <div className="grid gap-3">
  <svg viewBox={`0 0 ${W} ${H}`} className="w-full touch-none select-none cursor-pointer rounded-xl border border-[#343a2f] bg-[#111411]"
   role="img" aria-label="Interactive guitar strings. Drag across the strings to strum."
   onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
   <rect x={X0} y="22" width={FW*FRETS} height="176" rx="6" fill="#2b2118"/>
   {[...Array(FRETS+1).keys()].map(k=>{const nut=k===0&&base===1
    return <line key={k} x1={X0+k*FW} x2={X0+k*FW} y1="22" y2="198" stroke={nut?'#e6dcc3':'#9b8b73'} strokeWidth={nut?7:2.5}/>})}
   {[...Array(FRETS).keys()].map(k=><text key={k} x={X0+(k+.5)*FW} y="212" textAnchor="middle" fontSize="12" fill="#a9ada1">{base+k}</text>)}
   {bar.length>1&&<rect x={cx(fr[bar[0]])-13} y={SY(Math.max(...bar))-13} width="26" height={SY(Math.min(...bar))-SY(Math.max(...bar))+26} rx="13" fill="#d8ee82" opacity=".9"/>}
   {fr.map((f,i)=><g key={`${i}-${hits[i]||0}`} className={hits[i]?'buzz':''}>
    <line x1={X0-14} x2={W-36} y1={SY(i)} y2={SY(i)} stroke={f==null?'#5a5d54':'#d9d3c3'} strokeWidth={1+(5-i)*.35} strokeDasharray={f==null?'5 5':undefined}/>
    <text x="28" y={SY(i)+5} textAnchor="middle" fontSize="15" fill={f==null?'#a9ada1':'#f4b66b'}>{f==null?'×':f===0?'○':''}</text></g>)}
   {fr.map((f,i)=>f>0&&<g key={'d'+i} pointerEvents="none"><circle cx={cx(f)} cy={SY(i)} r="13" fill="#d8ee82"/>
    <text x={cx(f)} y={SY(i)+4} textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1b2311">{fing[i]}</text></g>)}
   {showNotes&&fr.map((f,i)=>f!=null&&<text key={'n'+i} x={W-18} y={SY(i)+5} textAnchor="middle" fontSize="14" fontWeight="bold" pointerEvents="none"
    fill={noteAt(i)===tones[0]?'#f4b66b':'#c8dd83'}>{noteAt(i)}</text>)}
   {stringNames.map((n,i)=><text key={'s'+i} x="8" y={SY(i)+4} fontSize="10" fill="#6f7466" pointerEvents="none">{n}</text>)}
  </svg>
  <div className="flex flex-wrap items-center gap-2">
   <button className="btn" onClick={()=>sweep([0,1,2,3,4,5])}>↓ Downstrum</button>
   <button className="btn" onClick={()=>sweep([5,4,3,2,1,0])}>↑ Upstrum</button>
   <button className={`btn ${showNotes?'btn-on':''}`} aria-pressed={showNotes} onClick={()=>setShowNotes(!showNotes)}>Show notes</button>
   <span className="text-xs text-muted">Drag across the strings to strum, or tap one string.</span></div></div>}