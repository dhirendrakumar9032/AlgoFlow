import {trace,type Frame} from './engine'
import {trade} from './input'
export type Scalar=string|number
export type Pointer={index:number,label:string,color:'blue'|'purple'|'yellow',value?:Scalar}
export type Change={label:string,current:Scalar,previous?:Scalar,changed:boolean,color?:string}
export type MathLine={label:string,expression:string,result?:Scalar,truth?:boolean}
export type LessonStep=Frame & {sourceIndex:number,notes:Notes}
export type Notes={pointers:Pointer[],changes:Change[],math:MathLine[],reason:string,short:string,operation:string}
export function note(f:Frame):Notes{return {pointers:[],changes:[],math:[],operation:f.title,reason:f.why,short:''}}
export function change(n:Notes,label:string,current:Scalar,previous?:Scalar,color?:string){
 n.changes.push({label,current,previous,changed:previous!==undefined&&current!==previous,color})
}
export function money(v:Scalar){return (+v<0?'−':'')+'₹'+Math.abs(+v)}
function stockNotes(id:string,frames:Frame[],i:number){
 const f=frames[i],a=f.a,v=f.vars,n=note(f),prior=frames[i-1]?.vars??{}
 const best=+v.best,low=+v.low,sell=+v.sell,scan=id==='stockScan'
 const ended=f.result!==undefined
 const before=+v.previous, gain=+v.gain,stage=f.stage
 const previousTrade=frames.slice(0,i).reverse().find(x=>x.stage==='record'&&(x.vars.sell!==sell||x.vars.low!==low))
 if(ended){
  const win=frames.find(x=>x.stage==='record'&&x.vars.best===best&&best>0)
  n.operation=best?'Best single trade':'Skip the trade'
  n.reason=win?'Buy on Day '+(+win.vars.low+1)+' and sell on Day '+(+win.vars.sell+1)+'. The answer is the profit in rupees. A different pair of days may tie.':a.length===1?'There is no later day to sell. With no trade, profit is ₹0.':'No later price beats an earlier purchase. Doing nothing avoids a loss.'
  if(win){
   n.pointers=[{index:+win.vars.low,label:'Buy',color:'blue',value:money(win.vars.buy)},{index:+win.vars.sell,label:'Sell',color:'purple',value:money(win.vars.price)}]
   n.math.push({label:'Best sale − purchase',expression:money(win.vars.price)+' − '+money(win.vars.buy),result:money(best)})
  }else n.math.push({label:'Profit',expression:'No transaction',result:'₹0'})
  change(n,'Maximum profit',money(best),undefined,'green')
  n.short=n.reason
  return n
 }
 if(Number.isFinite(low)){
  if(stage!=='sale')n.pointers.push({index:low,label:'Buy',color:'blue',value:money(a[low])})
  if(Number.isFinite(sell))n.pointers.push({index:sell,label:'Sell',color:'purple',value:money(a[sell])})
 }
 if(!scan){
  change(n,'Buy index',low,prior.low,'blue')
  change(n,'Minimum price',money(a[low]),prior.low!==undefined?money(a[+prior.low]):undefined,'blue')
 }
 if(Number.isFinite(gain)){
  change(n,'Current profit',money(gain),previousTrade?money(previousTrade.vars.gain):undefined)
  n.math.push({label:'Sell − buy',expression:money(v.price)+' − '+money(v.buy),result:money(gain)})
 }
 change(n,'Best profit',money(best),Number.isFinite(before)?money(before):undefined,'green')
 if(stage==='sale')n.math.push({label:'Sale candidate',expression:'Day '+(sell+1)+' · index '+sell,result:money(a[sell])})
 if(stage==='buy')n.math.push({label:'Sell − buy',expression:money(a[sell])+' − '+money(a[low]),result:'?'})
 if(stage==='test')n.math.push({label:'Profit > best?',expression:money(gain)+' > '+money(before),truth:gain>before})
 if(stage==='record')n.math.push({label:'Maximum profit',expression:'max('+money(before)+', '+money(gain)+')',result:money(best)})
 if(stage==='check')n.math.push({label:'Cheaper today?',expression:money(v.price)+' < '+money(v.buy),truth:+v.price<+v.buy})
 if(stage==='move')n.math.push({label:'New minimum',expression:money(a[+prior.low])+' → '+money(a[low])})
 if(stage==='start')n.math.push({label:'Starting profit',expression:'No trade yet',result:'₹0'})
 n.short=stage==='record'?(best>before?'Update the record.':'Keep the previous record.'):n.operation
 return n
}
export function teach(id:string,a:number[],target:number,advanced=false):LessonStep[]{
 const frames=trace(id,a,target)
 return frames.map((f,i)=>{
 const notes=trade(id)?stockNotes(id,frames,i):note(f)
 return {...f,sourceIndex:i,notes}
 }).filter((f,i)=>!advanced||i===0||f.result!==undefined||!trade(id)||['record','move'].includes(f.stage??''))
}
