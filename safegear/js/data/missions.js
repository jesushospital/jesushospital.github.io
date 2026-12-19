const cautions=['혈액매개 감염코션 등록','혈액매개 감염코션 미등록','관련 검사 결과 확인 중','감염 관련 정보 미확인']
const principle='감염코션 등록 여부와 관계없이 모든 환자에게 표준주의를 적용합니다.'
const missions=[{
 id:'N01',role:'간호사',title:'신규 IV route 확보',validated:false,
 situation:'수액 투여를 위해 새로운 말초정맥로(IV route)를 확보해야 합니다.',
 task:'전산 감염코션(혈액매개)을 확인하고 혈액·체액 노출과 주사침 찔림을 예방할 장비와 업무환경을 준비하세요.',
 risk:'혈액 접촉 및 주사침 찔림',
 patient:{name:'가상환자 A',number:'SIM-001',status:1,info:'일반 병실에서 수액 투여 예정이며 현재 확보된 정맥로가 없습니다. 환자는 안정 상태입니다.'},
 variants:[{
  statuses:[0],
  required:['glove','safeAngio','bin'],
  allowed:['eyes','shield','mask','gown'],wrong:['angio'],alternatives:{},
  feedback:{
   emr:'이 환자의 EMR에는 혈액매개 감염코션이 등록되어 있습니다. '+principle,
   angio:'이 등록 환자 시나리오에서는 일반 Angio needle을 인정하지 않습니다.',
   safeAngio:'이 미션의 평가 기준은 안전형 Angio needle을 선택하는 것입니다.'
  }
 }],
 checks:['emr'],available:['glove','sterile','eyes','shield','mask','gown','angio','safeAngio','bin'],
 required:['glove','angio','bin'],allowed:['eyes','shield','mask','gown','safeAngio'],extra:['sterile'],wrong:[],
 alternatives:{angio:['safeAngio']},
 feedback:{emr:principle,glove:'혈액 접촉에 대비해 일회용 장갑을 준비하는 설정입니다.',angio:'이 테스트의 기본 정답은 일반 Angio needle입니다. 안전형도 동일한 점수로 인정합니다.',bin:'사용한 날카로운 기구를 즉시 폐기할 수 있도록 전용 용기를 준비합니다.',sterile:'이 미션은 신규 IV route 확보 준비 시 일회용 장갑 선택을 연습합니다. 멸균 장갑은 별도 감점 없이 추가 항목으로 분류합니다.',eyes:'혈액이 눈에 튈 가능성을 고려합니다.',shield:'얼굴에 튈 위험을 고려합니다.',mask:'입과 코에 튈 위험을 고려합니다.',gown:'피부나 근무복이 오염될 가능성을 고려합니다.',safeAngio:'안전형 Angio needle도 감점 없이 인정합니다. 일반형을 추가로 선택할 필요가 없습니다.'},
 message:'신규 IV route 확보 미션을 완료했습니다.'
}]

missions.push({
 ...missions[0],id:'N02',title:'신규 IV route 확보 · 두 번째 환자',
 patient:{name:'가상환자 B',number:'SIM-002',status:0,info:'수액 치료를 위해 입원했습니다. 현재 확보된 정맥로가 없습니다.'},
 message:'두 번째 환자의 신규 IV route 확보 준비를 완료했습니다.'
})

// 간호사 세 번째 상황: 장비 대신 행동을 고릅니다.
// 항목마다 [id, 보기, 설명, 정답일 때 나타나는 그림] 순서입니다. 정답은 아래 required에 적습니다.
const bedside=(file,z,more={})=>({src:'assets/bedside/'+file+'.svg',x:-100,y:0,w:500,h:640,z,...more})
const actionGroups=[
 ['바닥 공간',[
  ['floorPush','짐을 발로 밀고 남은 틈에 선다','짐이 남아 있으면 걸려 넘어지거나 바늘을 든 채 중심을 잃을 수 있어요.'],
  ['floorClear','양해를 구하고 보호자와 함께 바닥의 짐을 치운다','두 발로 안정되게 설 공간이 있어야 해요. 환자 물건은 먼저 말씀드리고 옮겨요.'],
  ['floorStep','금방 끝나니 짐을 넘어 서서 진행한다','짧은 시술이라도 자세가 불안하면 찔릴 위험이 커져요.']]],
 ['간호사 자세',[
  ['poseStand','침대 높이를 맞추고 환자 팔 가까이 바르게 선다','허리를 숙이거나 비틀지 않아야 손이 안정돼요.',{src:'assets/characters/nurse.svg',x:85,y:290,w:145,h:300,z:7}],
  ['poseBend','침대는 그대로 두고 허리를 깊이 숙인다','허리에 무리가 가고 손이 흔들릴 수 있어요.'],
  ['poseTwist','반대편에서 몸을 비틀어 팔을 뻗는다','멀리 뻗으면 바늘을 정확히 다루기 어려워요.']]],
 ['환자 자세',[
  ['patientPull','옆으로 누운 채 팔만 당겨 온다','환자가 불편해서 갑자기 움직일 수 있어요.'],
  ['patientHold','환자에게 팔을 들고 버텨 달라고 한다','팔이 흔들리면 바늘이 빠지거나 찔릴 수 있어요.'],
  ['patientFlat','편하게 눕히고 팔을 펴서 받쳐 준다','팔이 안정되어야 환자와 간호사 모두 안전해요.',bedside('patient-after',5)]]],
 ['물품 놓을 곳',[
  ['itemBlanket','이불 위 빈틈에 주사침을 잠시 놓는다','주사침이 이불에 가려지거나 떨어져 누군가 찔릴 수 있어요.'],
  ['itemTray','침상 위를 정리해 평평한 곳에 트레이를 놓고, 폐기 용기를 손 닿는 곳에 둔다','물품이 쏟아지지 않고, 쓴 바늘을 바로 버릴 수 있어요.',bedside('supplies',6)],
  ['itemGuardian','누워 있는 보호자에게 트레이를 들어 달라고 한다','보호자가 찔리거나 물품을 떨어뜨릴 수 있어요.']]]
]
const actions=actionGroups.flatMap(([slot,list],i)=>list.map(([id,name,why,art])=>({...art,id,name,why,slot,g:11+i})))
equipment.push(...actions)
const rightActions=['floorClear','poseStand','patientFlat','itemTray']
missions.push({
 id:'N03',role:'간호사',title:'안전한 채혈·IV 공간을 만들어라',validated:false,
 situation:'가상환자 C의 IV route를 확보하면서 채혈도 하려고 병실에 들어왔습니다. 침상 바닥과 침상 위에 짐이 많아 안전한 자세를 취하기 어렵습니다. 보호자는 보호자 침대에 누워 있습니다.',
 task:'시작하기 전에 무엇을 해야 할까요? 항목마다 알맞은 행동을 하나씩 고르세요.',
 patient:{name:'가상환자 C',number:'SIM-003'},
 sections:actionGroups.map(([name],i)=>({name:(i+1)+'. '+name,g:11+i})),
 scene:[
  bedside('room',1,{x:-420,y:-40,w:1140,h:720}),
  {src:'assets/characters/nurse.svg',x:-98,y:285,w:145,h:300,z:2,turn:9,hide:'poseStand'},
  bedside('patient-before',3,{hide:'patientFlat'}),
  bedside('bed-clutter',4,{hide:'itemTray'}),
  bedside('floor-clutter',9,{hide:'floorClear'})
 ],
 checks:[],available:actions.map(a=>a.id),required:rightActions,allowed:[],extra:[],
 wrong:actions.map(a=>a.id).filter(id=>!rightActions.includes(id)),
 feedback:Object.fromEntries(actions.map(a=>[a.id,a.why])),
 message:'안전한 채혈·IV 공간을 준비했습니다.'
})
