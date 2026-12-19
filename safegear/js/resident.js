const residentCases=[
 ['수술실','봉합침을 안전하게 전달하라','봉합 중 동료가 바늘이 달린 기구를 요청합니다. 두 사람의 손이 동시에 날카로운 기구에 닿지 않도록 전달해 보세요.',[
 ['전달할 장소는 어디인가요?',['동료가 내민 손','팀이 합의한 중립 지역(안전지역)','다른 기구가 쌓인 곳'],[1],'팀이 지정한 중립 지역에 한 번에 한 기구씩 놓아 직접 전달을 줄입니다.'],
 ['기구를 놓은 뒤 어떻게 하나요?',['놓았다고 알리고 손을 뺀 뒤 상대가 집도록 한다','두 사람이 동시에 기구를 잡는다','말없이 다음 기구를 올린다'],[0],'기구의 위치를 소리 내어 알리고 한 번에 한 사람만 중립 지역을 사용합니다.']]],
 ['중환자실','CENTRAL LINE · 최대 멸균 차단주의','중심정맥관 삽입을 준비합니다. 혈액이 튈 위험이 있습니다. 손 위생 후 최대 멸균 차단주의(MBP)와 추가 눈 보호 장비를 준비하세요.',[
 ['머리',['모자','생략'],[0],'시술자는 머리카락을 덮는 모자를 착용합니다.','cap'],
 ['얼굴 보호 · 복수 선택',['마스크','고글','착용하지 않음'],[0,1],'마스크는 MBP 항목입니다. 이 상황에서는 혈액이 눈에 튀는 것을 막기 위해 고글도 필요합니다. 두 가지를 모두 선택해야 20점을 받습니다.','face'],
 ['몸',['흰 랩가운','멸균 가운'],[1],'일반 랩가운은 멸균 가운을 대신하지 않습니다.','sg'],
 ['손',['멸균 장갑','일반 검사 장갑'],[0],'손 위생 후 멸균 장갑을 착용합니다.','sterile'],
 ['환자',['삽입 부위 소형 포','환자 전신 멸균포'],[1],'환자 전신을 덮는 멸균포를 사용합니다.','drape']]],
 ['동맥혈가스검사','ABGA · 협조가 어려운 환자','환자가 불안해 팔을 갑자기 움직입니다. 이 상황에서는 안전 바늘을 사용할 수 없습니다. 환자와 의료진의 안전을 먼저 확보하세요.',[
 ['천자 전 환자가 계속 움직입니다.',['혼자 서둘러 진행한다','일단 멈추고 설명한 뒤 도움을 요청해 안전을 재평가한다'],[1],'안전이 확보될 때까지 천자를 진행하지 않습니다.'],
 ['안전하게 채혈을 마쳤습니다. 즉시 폐기할 수 있다면?',['일반 뚜껑을 다시 씌운다','가까이 준비한 손상성 폐기물 용기에 바로 폐기한다'],[1],'안전 바늘이 없다는 이유만으로 다시 덮을 필요는 없습니다.'],
 ['별도 상황 · 대안이 없고 시술상 바늘을 다시 덮는 것이 불가피하며 기관 지침이 허용한다면?',['원핸드 기법(한 손 스쿠프)','일반 뚜껑을 반대 손에 들고 씌우기','전용 안전 뚜껑 고정 장치 사용'],[0,2],'원핸드 기법 또는 손으로 뚜껑을 잡지 않아도 되는 전용 안전 뚜껑 고정 장치를 사용합니다. 두 손으로 덮지 않습니다.']]]
]
const resScores=new Map()
let resIndex,resAnswers
function resMenu(){
 show('results','<section><b>SAFETY GEAR　 /　전공의</b><h2>미션을 선택하세요</h2>'+residentCases.map(([place,title],i)=>'<button class="mission" onclick="resStart('+i+')"><b>0'+(i+1)+'</b><span>'+title+'<small>'+place+'</small></span>'+(resScores.has(i)?resScores.get(i)+'점':'→')+'</button>').join('')+(resScores.size===3?'<h3>종합 점수　'+Math.round([...resScores.values()].reduce((a,b)=>a+b)/3)+' / 100</h3>':'')+(areaDone()?finishButtons({menu:false}):'<button onclick="roles()">← 직종 선택</button>')+'</section>')
}
function resStart(i){
 resIndex=i;resAnswers=[];const [place,title,desc,questions]=residentCases[i]
 show('play','<div class="brief"><b>전공의　 /　0'+(i+1)+'　 /　'+place+'</b><h2>'+title+'</h2>'+desc+'</div><div class="res-board"><aside><div id="doctor"><img alt="단발머리에 흰 랩가운을 입은 전공의" src="'+characterArt('전공의')+'"></div><div id="resState"></div></aside><div>'+questions.map(([q,options],j)=>'<fieldset><legend>'+(j+1)+'. '+q+'</legend>'+options.map((o,k)=>'<button aria-pressed="false" onclick="resPick(this,'+j+','+k+')">'+o+'</button>').join('')+'</fieldset>').join('')+'</div></div><footer><button onclick="resMenu()">미션 선택</button><button onclick="resStart(resIndex)">↺ 초기화</button><button id="resFinish" disabled class="primary" onclick="resResult()">점수 확인 →</button></footer>')
 resUpdate()
}
function resPick(btn,j,k){
 if(residentCases[resIndex][3][j][4]==='face'){
  const picked=new Set(resAnswers[j])
  if(k===2) picked.clear()
  else {
   picked.delete(2)
   if(picked.has(k)) picked.delete(k)
   else picked.add(k)
  }
  if(k===2) picked.add(2)
  resAnswers[j]=picked.size?[...picked].sort():undefined
  Array.from(btn.parentElement.querySelectorAll('button')).forEach((b,i)=>b.setAttribute('aria-pressed',String(picked.has(i))))
  resUpdate()
  return
 }
 resAnswers[j]=k
 for(const b of btn.parentElement.querySelectorAll('button'))b.setAttribute('aria-pressed',String(btn===b))
 resUpdate()
}
function resUpdate(){
 const qs=residentCases[resIndex][3],n=resAnswers.filter(a=>a!==undefined).length
 $('#resFinish').disabled=n!==qs.length
 $('#resState').textContent=n+' / '+qs.length+' 선택 완료'
 $('#doctor').querySelectorAll('.wear').forEach(e=>e.remove())
 for(const [j,[,,ok,,id]] of qs.entries()){
 if(id==='face'){
  for(const choice of resAnswers[j]||[]){
   if(choice===2) continue
   const gear=equipment.find(e=>e.id===(choice===0?'mask':'eyes'))
   const img=document.createElement('img')
   img.className='wear';img.src=gear.src;img.alt=choice===0?'마스크':'고글'
   img.style.cssText='left:'+gear.x/3+'%;top:'+gear.y/6.2+'%;width:'+gear.w/3+'%;height:'+gear.h/6.2+'%;z-index:'+gear.z
   $('#doctor').append(img)
  }
  continue
 }
 if(!id||!ok.includes(resAnswers[j]))continue
 if(id==='drape'){$('#resState').textContent+=' · 전신 멸균포 준비';continue}
 const layer=document.createElement('img');layer.className='wear';layer.alt=''
 layer.src=id==='cap'?'assets/characters/cap.svg':'assets/equipment/'+id+'-wear.svg'
 $('#doctor').append(layer)
 }
}
function resResult(){
 const [,title,,qs]=residentCases[resIndex]
 const pass=qs.map((q,j)=>q[4]==='face'?q[2].every(k=>resAnswers[j]?.includes(k)):q[2].includes(resAnswers[j]))
 const score=Math.round(100*pass.filter(Boolean).length/qs.length)
 resScores.set(resIndex,score)
 missionDone('resident-'+resIndex)
 show('results','<section><b>전공의　 /　미션 결과</b><h2>'+title+'</h2><h3>안전 점수　'+score+' / 100</h3>'+qs.map(([q,opts,ok,why],j)=>'<p><b>'+(pass[j]?'✓ 적절':'△ 다시 확인')+' · '+q+'</b><br>내 선택　'+[].concat(resAnswers[j]).map(k=>opts[k]).join(' + ')+'<br>'+why+'</p>').join('')+(areaDone()?finishButtons({retry:'resStart(resIndex)'}):'<div class="actions"><button onclick="resStart(resIndex)">다시 도전</button><button class="primary" onclick="resMenu()">미션 선택 →</button></div>')+'</section>')
}
