// 참가자 정보 입력과 구글 시트 저장
// 입력한 정보는 이 페이지의 메모리에만 잠깐 있습니다. 브라우저 저장 공간에 남기지 않습니다.
let player=null // {role,department,employeeId,name} · 저장에 성공하면 지웁니다
let playRole='',doneMissions=new Set(),saveState=''
let unsaved=[] // 아직 시트에 저장되지 않은 완료 기록

function infoForm(role){
 show('info',`<form class="info" autocomplete="off"><b>PLAYER INFO</b><h2>참가자 정보를 입력하세요</h2><p>선택한 직종　<strong>${role}</strong></p>
 <label>부서<input id="inDept" maxlength="50" placeholder="예: 81병동" autocomplete="off"></label>
 <label>사번<input id="inId" maxlength="50" placeholder="예: 20240101" autocomplete="off"></label>
 <label>이름<input id="inName" maxlength="50" placeholder="예: 홍길동" autocomplete="off"></label>
 <p class="error" role="alert"></p>
 <p class="hint">교육 완료 확인을 위해 병원 구글 시트에만 저장합니다.</p>
 <div class="actions"><button type="button" onclick="roles()">← 직종 선택</button><button class="primary">게임 진행 →</button></div></form>`)
 $('.info').onsubmit=event=>{
  event.preventDefault()
  const inputs=[$('#inDept'),$('#inId'),$('#inName')]
  const [department,employeeId,name]=inputs.map(input=>input.value.trim())
  const empty=inputs.find(input=>!input.value.trim())
  if(empty){$('.error').textContent='부서, 사번, 이름을 모두 입력해 주세요.';empty.focus();return}
  player={role,department,employeeId,name}
  // 앞사람의 점수가 남지 않도록 새로 시작합니다.
  playRole=role;doneMissions=new Set();records.clear();resScores.clear()
  if(!unsaved.length)saveState=''
  chooseRole(role)
 }
 $('#inDept').focus()
}

// 미션 결과가 나올 때마다 부릅니다. 같은 미션을 다시 해도 한 번만 셉니다.
function missionDone(id){
 doneMissions.add(id)
 if(player&&doneMissions.size>=CONFIG.needed[playRole]){
  unsaved.push({submissionId:Date.now().toString(36)+Math.random().toString(36).slice(2),game:CONFIG.gameName,...player})
  player=null
  saveUnsaved()
 }
 notice()
}

async function saveUnsaved(){
 if(saveState==='saving')return
 if(!CONFIG.appsScriptUrl){saveState='off';unsaved=[];notice();return}
 saveState='saving';notice()
 try{
  while(unsaved.length){
   const response=await fetch(CONFIG.appsScriptUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(unsaved[0])})
   const answer=await response.json()
   if(!answer.ok)throw new Error('save failed')
   unsaved.shift()
  }
  saveState='saved'
 }catch{saveState='failed'}
 notice()
}

// 고른 직종의 완료 기준을 채웠는지 확인합니다.
const areaDone=()=>doneMissions.size>=CONFIG.needed[playRole]

// 직종을 완료하면 나오는 버튼. next(다음 미션)와 retry(다시 도전)는 할 일이 있을 때만 나옵니다.
const finishButtons=({next,retry,menu=true}={})=>'<div class="actions finish">'
 +(next?'<button class="primary" onclick="'+next+'">다음 미션</button>':'')
 +(retry?'<button onclick="'+retry+'">다시 도전하기</button>':'')
 +(menu?'<button onclick="missionMenu()">미션 선택</button>':'')
 +'<button onclick="roles()">직종 선택</button><button class="quit" onclick="finishGame()">종료하기</button></div>'

function missionMenu(){
 if(playRole==='전공의')return resMenu()
 if(playRole==='임상병리사')return labMenu()
 show('results','<section><b>SAFETY GEAR　 /　간호사</b><h2>미션을 선택하세요</h2>'+activeMissions.map((mission,i)=>'<button class="mission" onclick="start('+i+')"><b>0'+(i+1)+'</b><span>'+mission.title+'</span>'+(doneMissions.has(mission.id)?'완료 ✓':'→')+'</button>').join('')+finishButtons({menu:false})+'</section>')
}

// 브라우저는 게임이 창을 직접 닫지 못하게 막으므로 마지막 인사 화면을 보여줍니다.
function finishGame(){
 doneMissions=new Set();records.clear();resScores.clear()
 show('results bye','<section><b>SAFETY GEAR</b><h2>수고하셨습니다!</h2><p>SAFE GEAR 교육을 마쳤습니다. 이제 이 창을 닫아도 됩니다.</p><div class="actions"><a class="primary" href="https://jesushospital.github.io/">다른 교육 보러 가기 →</a></div></section>')
}

// 화면 위쪽 안내 줄
function notice(){
 const box=$('#saveNotice'),playing=/play|results/.test(document.body.className)
 let text=''
 if(saveState==='saving')text='완료 기록을 저장하고 있습니다. 창을 닫지 마세요.'
 else if(saveState==='failed')text='완료 기록을 저장하지 못했습니다. 인터넷 연결을 확인해 주세요. <button onclick="saveUnsaved()">다시 저장</button>'
 else if(playing&&player)text=`완료까지 미션 ${doneMissions.size} / ${CONFIG.needed[playRole]}　·　직종 선택으로 나가면 처음부터 다시 시작합니다.`
 else if(playing&&saveState==='saved')text='✓ 교육 완료! 기록이 저장되었습니다.'
 else if(playing&&saveState==='off')text='테스트 모드입니다. 구글 시트 주소가 없어 기록이 저장되지 않았습니다.'
 box.className=saveState==='failed'?'failed':''
 box.hidden=!text
 box.innerHTML=text
}

// 저장이 끝나기 전에 창을 닫으려 하면 브라우저가 한 번 물어봅니다.
window.addEventListener('beforeunload',event=>{if(unsaved.length)event.preventDefault()})
