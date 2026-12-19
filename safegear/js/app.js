const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog')
const icon=id=>'<img draggable="false" alt="" src="assets/equipment/'+id+'.svg">'
// 미션마다 왼쪽 목록의 묶음을 정합니다. 따로 없으면 장비 묶음을 씁니다.
const sections=()=>m.sections||groups.slice(0,4).map((name,g)=>({name,g}))
function show(page,html){
 document.body.className=page
 $('#status').textContent=m.validated?'검토 완료':'테스트용 교육 데이터 · 검토 전'
 main.innerHTML=html
 notice()
 window.scrollTo(0,0)
}
function popup(content,action,label='닫기'){
 modal.innerHTML='<button class="close" aria-label="닫기" onclick="modal.close()">×</button>'+content+'<button class="primary" id="accept">'+label+'</button>'
 $('#accept').onclick=()=>{modal.close();action?.()}
 modal.showModal()
}
function help(){popup(`<b>HOW TO PLAY</b><h2>게임 방법</h2><ol><li>직종을 선택하고 부서, 사번, 이름을 입력하세요.</li><li>업무 상황을 읽으세요.</li><li>미션에 표시된 감염코션이나 안전지침을 확인하세요.</li><li>행동을 고르는 미션에서는 항목마다 알맞은 행동을 하나씩 선택하세요.</li><li>전공의는 각 상황에서 답을 하나씩 선택하세요. 다른 직종은 장비를 누르거나 캐릭터 화면으로 끌어 놓으세요. 다시 누르면 해제됩니다.</li><li>미션 완료를 누르면 점수와 항목별 설명을 확인할 수 있습니다.</li></ol><p>${principle}</p>`)}
function home(){show('home',`<div class="hero"><div class="art"><div class="ring"></div><img class="portrait" src="assets/characters/nurse.svg" alt="간호사">${['shield','glove','safeAngio','mask'].map(id=>'<span>'+icon(id)+'</span>').join('')}</div><section><b>SAFETY GEAR</b><h1>안전장비를<br><em>장착하라</em></h1><p>혈액·체액 노출 예방 프로젝트</p><div class="actions"><button class="primary" onclick="roles()">게임 시작 <strong>→</strong></button><button class="outline" onclick="help()">ⓘ　게임 방법</button></div></section></div>`)}
$('#brand').onclick=home
function roles(){
 const cards=Object.keys(characters).map(role=>{
  const count=role==='전공의'?residentCases.length:missions.filter(entry=>entry.role===role).length
  return `<button data-role="${role}" ${count?'onclick="infoForm(this.dataset.role)"':'disabled'}><div><img src="${characterArt(role)}" alt=""></div><h3>${role}</h3>${count?count+'개 미션　→':'업데이트 예정'}</button>`
 })
 show('roles',`<b>SELECT ROLE</b><h2>직종을 선택하세요</h2><div class="cards">${cards.join('')}</div><button onclick="home()">← 시작 화면</button>`)
}
function start(i=0){
 resetGame(i)
 if(m.lab)return labStart(i)
 show('play',`<div class="brief"><b>MISSION ${String(i+1).padStart(2,'0')}　 /　${activeMissions.length}　 ·　${m.role}</b><progress aria-label="미션 진행률" value="${i+1}" max="${activeMissions.length}"></progress><h2>${m.title}</h2>${m.situation} ${m.task}</div>
 <div class="board"><section class="inventory"><h3>${m.sections?'행동 고르기':'장비 목록'}</h3>${sections().map(({name:n,g})=>'<h4>'+n+'</h4>'+(g?'<div class="grid'+(m.sections?' choices':'')+'">'+inventory().filter(e=>e.g===g).map(e=>`<button draggable="true" data-id="${e.id}">${m.sections?'':icon(e.id)}${e.name}</button>`).join('')+'</div>':'<button class="emr" onclick="emr()"><img src="assets/emr/monitor.svg" alt="">전산 감염코션(혈액매개) 확인</button>')).join('')}</section><section class="stage" aria-label="캐릭터 및 장비 배치"><div class="scene"></div></section><section class="slots"></section></div><footer><button onclick="start(${i})">↺　초기화</button><button class="primary" onclick="result()">미션 완료　→</button></footer>`)
 const zone=$('.stage')
 zone.ondragover=e=>e.preventDefault()
 zone.ondrop=e=>{e.preventDefault();equip(e.dataTransfer.getData('text/plain'))}
 document.querySelectorAll('[data-id]').forEach(btn=>{
 const id=btn.dataset.id
 btn.onclick=()=>equip(id)
 btn.ondragstart=e=>e.dataTransfer.setData('text/plain',id)
 })
 render()
}
function equip(id){if(!inventory().some(e=>e.id===id))return;toggle(id);render()}
function emr(){const p=m.patient;popup(`<b>EMR　 /　모의 환자 정보</b><h2>${p.name} · ${p.number}</h2><h4>감염코션 정보</h4><h3 class="${p.status===0?'caution':''}">${cautions[p.status]}</h3><p>${p.info} ${m.situation}</p><p>${principle}</p>`,()=>{selected.add('emr');render()},p.status===0?'등록 정보 확인 완료':'확인 완료')}
function render(){
 const has=id=>selected.has(id),list=inventory()
 document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',has(b.dataset.id)))
 if(m.lab)labSlots()
 else if(!m.sections)$('.emr').classList.toggle('on',has('emr'))
 const scene=$('.scene')
 scene.querySelectorAll('[data-wear]').forEach(el=>{if(!has(el.dataset.wear))el.remove()})
 // hide가 있는 그림(예: 바닥의 짐)은 그 행동을 고르면 사라집니다.
 scene.querySelectorAll('[data-hide]').forEach(el=>{if(has(el.dataset.hide))el.remove()})
 for(const e of [...(m.lab?labScene():m.scene||fixedLayers).filter(e=>!has(e.hide)),...list.filter(e=>e.src&&has(e.id))]){
 if(scene.querySelector('[data-z="'+e.z+'"]'))continue
 const a=new Image()
 a.alt=e.name||'';a.src=e.z===2?characterArt(m.role):e.src;a.dataset.z=e.z
 if(e.id)a.dataset.wear=e.id
 if(e.hide)a.dataset.hide=e.hide
 a.style.cssText=`position:absolute;left:${(e.x+100)/5}%;top:${e.y/6.4}%;width:${e.w/5}%;height:${e.h/6.4}%;z-index:${e.z}${e.turn?`;rotate:${e.turn}deg`:''}`
 scene.append(a)
 }
 if(m.lab)return
 $('.slots').innerHTML='<h3>'+(m.sections?'선택한 행동　':'장착 및 확인　') + selected.size + '개</h3>'+sections().map(({name:n,g})=>'<h4>'+n+'</h4>'+[...new Set(g?list.filter(e=>e.g===g).map(e=>e.slot):['감염코션 확인'])].map(slot=>{
 const e=list.find(e=>e.slot===slot&&has(e.id)),active=g?e:has('emr')
 return `<div class="slot ${active?'on':''}">${active?'✓':'○'}　${e?e.name:!g&&active?cautions[m.patient.status]:slot}</div>`
 }).join('')).join('')
}
function result(){
 if(m.lab)return labResult()
 const {missing,checks,wrong,score,pass}=evaluate(),i=m.index
 const name=id=>equipment.find(e=>e.id===id)?.name||'전산 감염코션 확인'
 const names=ids=>ids.map(name).join(', ')||'없음'
 missionDone(m.id)
 show('results',`<section><b>MISSION REPORT　 /　${m.title}</b><h2>${pass?m.message:'준비 미완료'}</h2><h3>안전 점수　${score} / ${scoring.total}</h3>${m.sections?`<p>${m.patient.name}</p>`:`<p>${m.patient.name} · ${cautions[m.patient.status]}</p><p>전산 감염코션　${checks.length?'미확인':'확인 완료'}</p>`}${sections().filter(({g})=>g).map(({name:n,g})=>'<p>'+n+'　'+names(inventory().filter(e=>e.g===g&&selected.has(e.id)).map(e=>e.id))+'</p>').join('')}<div class="notice">필수 항목 누락　${[...checks,...missing].map(id=>[id,...(m.alternatives?.[id]||[])].map(name).join(' 또는 ')).join(', ')||'없음'}<br>부적절한 선택　${names(wrong)}</div><h3>항목별 교육 피드백</h3>${[...new Set([...m.checks,...missing,...selected])].map(id=>`<p><b>${name(id)} · ${!selected.has(id)?'누락':wrong.includes(id)?'부적절':m.allowed.includes(id)?'허용':m.extra.includes(id)?'불필요':'완료'}</b><br>${m.feedback[id]}</p>`).join('')}${areaDone()?finishButtons({retry:`start(${i})`}):`<div class="actions"><button class="primary" onclick="start(${i})">다시 도전하기</button><button onclick="roles()">직종 선택으로</button>${activeMissions[i+1]?'<button onclick="start('+(i+1)+')">다음 미션 →</button>':''}</div>`}</section>`)
}
home()



