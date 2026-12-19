let m,selected
let activeMissions=missions.filter(entry=>entry.role==='간호사')
// 인물 그림을 바꾸면 ?v= 뒤 숫자를 올리세요. 브라우저가 예전 그림 대신 새 그림을 불러옵니다.
const characterArt=role=>'assets/characters/'+characters[role]+'.svg?v=2'
const characters={'간호사':'nurse','임상병리사':'lab','전공의':'resident'}
function chooseRole(role){
 if(role==='전공의')return resMenu()
 activeMissions=missions.filter(entry=>entry.role===role)
 if(role==='임상병리사')return labMenu()
 start(0)
}
function resetGame(index=0){const base=activeMissions[index]
 const variant=base.variants?.find(v=>v.statuses.includes(base.patient.status))
 m={...base,...variant,index,feedback:{...base.feedback,...variant?.feedback}}
  selected=new Set()}
function inventory(){return equipment.filter(e=>m.available.includes(e.id))}
function toggle(id){
 if(selected.delete(id))return
 const item=inventory().find(e=>e.id===id)
 if(!item)return
 for(const e of inventory())if(e.slot===item.slot||Object.entries(m.alternatives||{}).some(([key,alts])=>[key,...alts].includes(id)&&[key,...alts].includes(e.id)))selected.delete(e.id)
 selected.add(id)
}
function evaluate(){
 if(m.lab)return labEvaluate()
 const missing=m.required.filter(id=>!selected.has(id)&&!m.alternatives?.[id]?.some(alt=>selected.has(alt)))
 const checks=m.checks.filter(id=>!selected.has(id))
 const wrong=m.wrong.filter(id=>selected.has(id))
 const score=Math.max(0,scoring.total-checks.length*scoring.check-missing.length*scoring.missing-wrong.length*scoring.wrong)
 return {missing,checks,wrong,score,pass:!missing.length&&!checks.length&&!wrong.length}
}
resetGame()

