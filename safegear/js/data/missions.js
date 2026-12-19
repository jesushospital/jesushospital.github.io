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
