const records=new Map()
const labName=id=>({emr:'전산 감염코션(혈액매개) 확인',guide:'검사실 안전지침 확인'})[id]||equipment.find(e=>e.id===id).name
const buttons='<button onclick="labMenu()">미션 선택</button><button onclick="roles()">직종 선택으로</button>'
function labMenu(){
 show('results',`<section><b>SAFETY GEAR　 /　임상병리사</b><h2>미션을 선택하세요</h2>${activeMissions.map((a,i)=>`<button class="mission" onclick="start(${i})"><b>0${i+1}</b><span>${a.title}<small>${a.place}</small></span>${records.has(a.id)?records.get(a.id).score+'점':'→'}</button>`).join('')}${records.size===activeMissions.length?'<button class="mission" onclick="summary()"><span>종합 결과 보기</span>→</button>':''}${areaDone()?finishButtons({menu:false}):'<div class="actions"><button onclick="roles()">← 직종 선택</button></div>'}</section>`)
}
function labGroups(fn){
 return [1,2,4,3,5].map(g=>{const items=inventory().filter(e=>e.g===g);return items.length?'<h4>'+groups[g]+'</h4>'+fn(items):''}).join('')
}
function labStart(i){
 show('play',`<div class="brief"><b>MISSION 0${i+1} / ${activeMissions.length}　 ·　임상병리사　 /　${m.place}</b><progress value="${i+1}" max="${activeMissions.length}"></progress><h2>${m.title}</h2>${m.situation}</div>
 <div class="board"><section class="inventory"><h3>장비 목록</h3>${m.checks.length?'<h4>사전 안전 확인</h4>'+m.checks.map(id=>`<button class="emr" data-check="${id}" onclick="${id}()"><img src="assets/${id==='emr'?'emr/monitor':'equipment/guide'}.svg" alt="">${labName(id)}</button>`).join(''):''}
 ${labGroups(items=>'<div class="grid">'+items.map(e=>`<button data-id="${e.id}" draggable="true"><img draggable="false" src="${e.path}" alt="">${e.name}</button>`).join('')+'</div>')}</section>
 <section class="stage labstage"><div class="scene"></div></section><section class="slots"></section></div>
 <footer><button onclick="start(${i})">↺ 초기화</button><button onclick="labMenu()">미션 선택</button><button class="primary" onclick="result()">미션 완료 →</button></footer>`)
 $('.stage').style.backgroundImage='url(assets/backgrounds/'+(m.patient?'draw':'lab')+'.svg)'
 document.querySelectorAll('[data-id]').forEach(btn=>{
  btn.onclick=()=>equip(btn.dataset.id)
  btn.ondragstart=e=>e.dataTransfer.setData('text/plain',btn.dataset.id)
 })
 $('.stage').ondragover=e=>e.preventDefault()
 $('.stage').ondrop=e=>{e.preventDefault();equip(e.dataTransfer.getData('text/plain'))}
 render()
}
function labSlots(){
 const row=(label,on)=>'<div class="slot '+(on?'on':'')+'">'+(on?'✓ ':'○ ')+label+'</div>'
 $('.slots').innerHTML='<h3>장착 및 확인　'+selected.size+'개</h3>'+(m.checks.length?'<h4>사전 안전 확인</h4>':'')+m.checks.map(id=>{
 const ok=selected.has(id)
 $('[data-check='+id+']').classList.toggle('on',ok)
 return row(ok&&id==='emr'?cautions[m.patient.status]:labName(id),ok)
 }).join('')+labGroups(items=>[...new Set(items.map(e=>e.slot))].map(slot=>{
 const current=items.find(e=>e.slot===slot&&selected.has(e.id))
 return row(current?.name||slot,!!current)
 }).join(''))
}
function labScene(){
 const layers=[fixedLayers[1]]
 if(m.patient)layers.push(...fixedLayers.slice(2),{src:'assets/equipment/chair.svg',x:279,y:204,w:120,h:250,z:1})
 if(m.id==='L02')layers[1]={...layers[1],y:201,h:96}
 return layers.concat(m.layers||[])
}
function labEvaluate(){
 const has=id=>selected.has(id),checks=m.checks.filter(id=>!has(id)),wrong=m.wrong.filter(has),extra=m.extra.filter(has)
 const required=[...m.required,...(m.conditions||[]).filter(c=>c.when.every(has)).map(c=>c.need)]
 const missing=required.filter(id=>!has(id))
 const gaps=m.combos.filter(c=>!c.options.some(option=>option.every(has)))
 const all=m.available.every(id=>has(id)||inventory().some(e=>has(e.id)&&e.slot===equipment.find(a=>a.id===id).slot))
 const review=all?reviewPrompts[m.id]:null
 const bulk=review&&m.answer!==review.answer?5:0
 const score=Math.max(0,100-bulk-(missing.length+checks.length+gaps.length)*labWeights.missing-wrong.length*labWeights.wrong-extra.length*labWeights.extra)
 return {score,review,bulk,missing,wrong,checks,extra,gaps,required}
}
function labResult(){
 const r=evaluate(),i=m.index
 if(r.review&&m.answer===undefined){
  const q=r.review
  popup('<b>선택 근거 확인</b><h2>'+q.question+'</h2>'+q.choices.map((label,i)=>'<button class="mission" onclick="m.answer='+i+';modal.close();labResult()">'+label+'</button>').join(''),null,'장비 선택으로 돌아가기')
  return
 }
 records.set(m.id,r)
 missionDone(m.id)
 const labels=ids=>ids.map(labName).join(', ')||'없음'
 const gaps=[...r.missing.map(labName),...r.gaps.map(c=>c.title)]
 const next=activeMissions.findIndex(a=>!records.has(a.id))
 show('results',`<section><b>MISSION 0${i+1}　 /　임상병리사</b><h2>${m.title}</h2><h3>안전 점수　${r.score} / 100</h3><p>${labPrinciple}</p><div class="notice">사전 확인　${!m.checks.length?'해당 없음':r.checks.length?'미확인':'완료'}<br>필수 누락　${gaps.join(', ')||'없음'}<br>부적절　${labels(r.wrong)}<br>불필요　${labels(r.extra)}</div>
 ${r.bulk?'<p>선택 근거 보완 · 5점 감점<br>'+r.review.choices[r.review.answer]+'</p>':''}${m.id==='L05'?'<p>기관 소독제 기준　'+localPolicy.product+' · 농도 '+localPolicy.concentration+' · 접촉 시간 '+localPolicy.contact+'</p>':''}
 ${m.note?'<p>'+m.note+'</p>':''}${m.combos.map(c=>'<p>'+c.title+' · '+(r.gaps.includes(c)?'보완 필요':'충족')+'<br>'+c.options.map(labels).join(' 또는 ')+'</p>').join('')}
 ${[...new Set([...m.checks,...r.required,...selected])].map(id=>`<p><b>${labName(id)} · ${!selected.has(id)?'누락':r.wrong.includes(id)?'부적절':r.extra.includes(id)?'불필요':r.required.includes(id)||m.checks.includes(id)?'완료':'허용'}</b><br>${m.feedback[id]}</p>`).join('')}
 ${areaDone()?(next<0?'<button class="mission" onclick="summary()"><span>종합 결과 보기</span>→</button>':'')+finishButtons({next:next<0?'':`start(${next})`,retry:`start(${i})`}):`<div class="actions"><button class="primary" onclick="${next<0?'summary()':'start('+next+')'}">${next<0?'종합 결과':'다음 미션'}</button><button onclick="start(${i})">다시 도전하기</button>${buttons}</div>`}</section>`)
}
function guide(){
 popup('<b>검사실 안전지침 · 모의 문서</b><h2>원심분리기 사고</h2><p>즉시 열지 마세요. 접근을 제한하고 담당자에게 보고하세요. 실제 대응은 병원 내부 지침을 따릅니다.</p><p>개방 시점　'+localPolicy.opening+'<br>호흡기 보호구　'+localPolicy.respiratory+'<br>사고 대응 절차　'+localPolicy.response+'</p>',()=>{selected.add('guide');render()},'확인 완료')
}
function summary(){
 const rows=activeMissions.map(a=>({...a,r:records.get(a.id)}))
 const mean=items=>Math.round(items.reduce((sum,a)=>sum+a.r.score,0)/items.length)
 const equipmentMisses=rows.reduce((count,{r})=>count+r.missing.filter(id=>equipment.find(e=>e.id===id).g!==5).length+r.gaps.length,0)
 const gaps=rows.flatMap(({r})=>[...r.missing.map(labName),...r.gaps.map(c=>c.title)])
 const review=[...new Set([...gaps,...rows.filter(a=>a.r.bulk).map(a=>a.r.review.question),...rows.flatMap(({r})=>[...r.wrong,...r.extra,...r.checks].map(labName))])]
 show('results',`<section><b><span style="display:inline-block;padding:9px 16px;border-radius:30px;background:#463a20;color:#ffe291">◆　임상병리사 Safety Gear Master</span></b><h2>전체 안전 점수　${mean(rows)}점</h2><p>5개 미션 참여 완료 배지입니다. 실제 업무 역량을 인증하지 않습니다.</p>
 ${rows.map(({title,r},i)=>`<button class="mission" onclick="start(${i})"><span>0${i+1}　${title}<small>사전 확인 · ${!rows[i].checks.length?'해당 없음':r.checks.length?'미확인':'완료'}</small></span>${r.score}점</button>`).join('')}
 <div class="notice">필수 장비 누락　${equipmentMisses}회<br>보완 항목　${review.join(', ')||'없음'}</div>
 <h3>영역별 연습 점수</h3>${[...new Set(rows.map(a=>a.skill))].map(skill=>'<p>'+skill+'　'+mean(rows.filter(a=>a.skill===skill))+'점</p>').join('')}
 ${finishButtons()}</section>`)
}
