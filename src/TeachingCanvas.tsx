import React from 'react'
import {ArrowDown,ArrowUp,Check,Lightbulb} from 'lucide-react'
import {motion,useReducedMotion} from 'framer-motion'
import {LessonStep,Pointer,MathLine,Change} from './teaching'
import {trade} from './input'
function AnimatedPointer({pointer:p,count}:{pointer:Pointer,count:number}){
 const reduce=useReducedMotion(),up=p.color==='purple'
 const position=(p.index+.5)/count*100
 return <div className={'markerLayer '+p.color+(up?' under':'')}>
 <motion.span className="tag" initial={false} animate={{left:'clamp(64px, '+position+'%, calc(100% - 64px))'}} transition={{duration:reduce?0:.32}}>{p.label} [{p.index}] · {p.value}</motion.span>
 <motion.span className="tip" initial={false} animate={{left:position+'%'}} transition={{duration:reduce?0:.32}}>{up?<ArrowUp/>:<ArrowDown/>}</motion.span>
 </div>
}
function Prices({f}:{f:LessonStep}){
 const markers=f.notes.pointers
 return <div className="prices">
 {markers.map(p=><AnimatedPointer key={p.label} pointer={p} count={f.a.length}/>)}
 {f.a.map((price,i)=><div key={i} className={markers.find(p=>p.index===i)?.color}><b>{price}</b><small>{i}</small></div>)}
 </div>
}
function VariableTransition({value:v,advanced}:{value:Change,advanced:boolean}){
 return <div className={'metric '+(v.color??'')}><span>{v.label}</span><strong key={String(v.current)} className={v.changed?'changed':''}>{!advanced&&v.changed&&<small>{v.previous} → </small>}{v.current}</strong></div>
}
function LiveCalculation({line}:{line:MathLine}){
 return <div className="equation"><span>{line.label}</span><code>{line.expression}{line.result!==undefined&&<> = <b>{line.result}</b></>}{line.truth!==undefined&&<strong className={line.truth?'green':'yellow'}> → {line.truth?'TRUE':'FALSE'}</strong>}</code></div>
}
export function TeachingCanvas({id,f,advanced,explain,children}:{id:string,f:LessonStep,advanced:boolean,explain:boolean,children?:React.ReactNode}){
 const n=f.notes
 return <section className={'teach '+(advanced?'compact':'detailed')} aria-label="Teaching canvas">
 <div className="lessonHead"><strong>{n.operation}</strong>{f.result!==undefined&&<Check className="green"/>}</div>
 {n.changes.length>0&&<div className="metrics">{n.changes.map(v=><VariableTransition key={v.label} value={v} advanced={advanced}/>)}</div>}
 {trade(id)?<Prices f={f}/>:children}
 <div className="logic" key={f.sourceIndex}>{n.math.map((line,i)=><LiveCalculation key={i} line={line}/>)}</div>
 {explain&&<div className="verdict" aria-live="polite"><Lightbulb/><span>{advanced&&n.short?n.short:n.reason}</span></div>}
 </section>
}
