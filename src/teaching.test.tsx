// @vitest-environment jsdom
import React from 'react'
import {it,expect} from 'vitest'
import {render,cleanup} from '@testing-library/react'
import {teach} from './teaching'
import {defaults} from './lessons'
import {TeachingCanvas} from './TeachingCanvas'
import {parseInput} from './input'
it('shows the buying and selling days, profit and retained best on the same canvas',()=>{
 const steps=teach('stock',defaults('stock'),0)
 const f=steps.find(f=>f.stage==='record'&&f.vars.sell===5)!
 const panel=render(<TeachingCanvas id="stock" f={f} advanced={false} explain/>)
 const words=panel.container.textContent
 for(const value of ['Buy [3] · ₹1','Sell [5] · ₹4','₹4 − ₹1 = ₹3','max(₹6, ₹3) = ₹6','₹6 → ₹3'])expect(words).toContain(value)
 expect(steps.find(f=>f.stage==='check'&&f.vars.sell===5)?.notes.math.at(-1)?.truth).toBe(false)
 const move=steps.find(f=>f.stage==='move'&&f.vars.low===3)!
 expect(move.notes.changes[1]).toMatchObject({previous:'₹2',current:'₹1',changed:true})
 expect(move.notes.pointers.map(p=>p.index)).toEqual([3])
 cleanup()
})
it('handles one day and validates prices across both modes',()=>{
 for(const id of ['stock','stockScan']){
 expect(parseInput(id,'7')).toEqual([7]);expect(parseInput(id,'-1,3')).toBeNull()
 for(const a of [[7],[1,2,3,4,5],[6,5,2,1],[0,0],[7,1,9,1,0]]){
 const result=Math.max(0,...a.flatMap((x,i)=>a.slice(i+1).map(y=>y-x)))
 const detailed=teach(id,a,0),fast=teach(id,a,0,true)
 expect(+detailed.at(-1)!.result!).toBe(result)
 expect(fast.at(-1)?.result).toEqual(detailed.at(-1)?.result)
 for(const f of fast)expect(f.notes).toEqual(detailed[f.sourceIndex].notes)
 }
 }
})
