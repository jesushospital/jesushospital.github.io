groups.push('검사 장비','추가 안전조치')
function labItem(id,name,g,x,y,w,h,z,slot=name,src='assets/equipment/'+id+'.svg'){
 equipment.push({id,name,g,x,y,w,h,z,slot,src,path:'assets/equipment/'+id+'.svg'})
}
labItem('plain','일반 채혈침',2,-88,302,46,46,10)
const labPrinciple='감염코션과 관계없이 모든 환자와 검체에 표준주의와 검사실 안전 원칙을 적용합니다.'
const labFeedback={emr:labPrinciple,glove:'혈액 접촉 위험에 대비한 장갑 선택을 확인합니다.',sterile:'이 과제에서 멸균 여부는 평가 목표가 아닙니다.',eyes:'눈에 튈 위험을 고려하세요.',shield:'얼굴 전체의 노출 가능성을 고려하세요.',mask:'코와 입의 노출 위험을 확인하세요.',gown:'피부와 근무복의 오염 가능성을 고려하세요.',plain:'이 미션은 안전장치가 있는 기구의 선택을 평가합니다.',blood:'주사침 찔림 예방을 위한 안전 채혈기구입니다.',bin:'손상성 폐기물 전용 용기를 준비했는지 확인합니다.'}
const labWeights={missing:15,wrong:15,extra:5}
const draw=['glove','sterile','eyes','shield','mask','gown','plain','blood','bin']
function addLab(data){
 missions.push({role:'임상병리사',lab:true,validated:false,checks:[],wrong:[],extra:[],combos:[],feedback:labFeedback,...data})
}
addLab({id:'L01',title:'안전한 채혈을 준비하라',place:'외래 채혈실',situation:'외래 환자의 정맥 채혈을 준비합니다. 전산 감염코션을 확인하고 주사침 찔림과 혈액 노출을 예방할 장비를 준비하세요.',patient:{name:'가상환자 C',number:'LAB-001',status:1,info:'정기 혈액검사 예정입니다.'},checks:['emr'],available:draw,required:['glove','blood','bin'],wrong:['plain'],extra:['sterile'],note:'주사침 찔림을 예방하기 위해 안전 채혈 기구를 우선 사용하세요. 감염코션 미등록만으로 감염을 배제할 수 없으므로 모든 환자에게 표준주의를 적용하세요.',
 variants:[{statuses:[1],required:['glove','bin'],wrong:[],alternatives:{blood:['plain']},
 combos:[{title:'채혈 기구 선택',options:[['blood'],['plain']]}],
 feedback:{plain:'이 미션에서는 일반 채혈침도 감점 없이 허용합니다.',blood:'주사침 찔림을 예방하는 우선 권장 기구를 선택했습니다.'}}],
 skill:'주사침 찔림 예방'})
labItem('support','안정적인 팔 지지대',3,265,335,63,63,22)
labItem('helper','보조 인력 요청',5,-97,3,94,194,23)
labItem('chat','환자에게 채혈 과정 설명하기',5,215,123,182,73,24)
function layer(file,x,y,w,h,z){return {src:'assets/equipment/'+file+'.svg',x,y,w,h,z}}
Object.assign(labFeedback,{
 support:'갑작스러운 팔 움직임과 불편을 고려합니다.',helper:'안전 확보가 어려울 때는 도움을 요청합니다.',chat:'환자가 상황을 이해할 수 있도록 미리 설명합니다.',
 apron:'앞치마와 가운의 보호 범위를 구별합니다.',opener:'마개 개봉 시 튐 위험을 검토합니다.',pipette:'분주 작업에 맞는 장비인지 확인합니다.',rack:'검체 전도와 파손 위험을 고려합니다.',waste:'폐기물 분류는 기관 기준을 확인합니다.',
 guide:'기관의 최신 검사실 사고 대응 지침을 확인하세요.',report:'담당자에게 위험 상황을 알리는 항목입니다.',heavy:'장갑의 적합성은 기관 위험성 평가를 따릅니다.',resp:'호흡기 보호구의 필요성과 종류는 기관 지침에 따릅니다.',kit:'유출 대응 장비를 준비하는 항목입니다.',sign:'다른 직원의 접근을 제한합니다.',tongs:'날카로운 파편을 맨손으로 만지지 마세요.',absorb:'기관에서 지정한 흡수재인지 확인합니다.',disinfect:'소독제 관련 기준은 승인된 내부 지침을 확인합니다.'
})
addLab({id:'L02',title:'움직이는 환자에 대비하라',place:'외래 채혈실',situation:'채혈에 불안감을 느끼는 환자가 갑자기 팔을 움직일 수 있습니다. 안전한 환경과 추가 조치를 준비하세요.',patient:{name:'가상환자 D',number:'LAB-002',status:2,info:'환자가 채혈에 대한 불안을 호소합니다.'},checks:['emr'],available:[...draw.filter(id=>!['mask','gown'].includes(id)),'support','helper','chat'],required:['glove','blood','bin','support','chat','helper'],wrong:['plain'],extra:['sterile'],layers:[layer('patient',281,212,112,233,20)],skill:'주사침 찔림 예방',note:'환자의 협조가 어렵거나 안전이 확보되지 않으면 무리하게 진행하지 말고 중단하거나 도움을 요청하세요.'})
labItem('opener','검체 마개 개봉 보조기구',4,-98,306,46,46,22)
labItem('pipette','피펫 및 분주기',4,322,286,67,67,23)
labItem('rack','검체 고정용 랙',4,267,294,58,58,24)
labItem('waste','적절한 폐기물 용기',3,300,494,87,87,25)
const place='진단검사의학과 검사실'
const face={title:'눈·코·입 보호 조합',options:[['eyes','mask'],['shield','mask']]}
addLab({id:'L03',title:'혈액이 튀는 위험을 막아라',place,situation:'검체 마개 개봉과 분주 작업을 앞두고 있습니다. 얼굴과 피부에 혈액이 튈 위험을 고려해 보호구와 검사 장비를 선택하세요.',available:['glove','sterile','eyes','shield','mask','gown','apron','opener','pipette','rack','waste'],required:['glove','gown','opener','pipette','rack','waste'],extra:['sterile'],combos:[face],layers:[layer('bench',-100,312,130,252,8),layer('bench',268,312,130,252,9)],skill:'점막 노출 예방'})
labItem('heavy','업무에 적합한 보호장갑',1,0,0,300,620,4,'손 보호','assets/equipment/heavy-wear.svg')
labItem('resp','호흡기 보호구',1,96,97,108,56,5,'마스크','assets/equipment/resp-wear.svg')
labItem('tongs','집게',3,-45,322,62,62,20)
labItem('sign','접근 제한 표지판',5,260,531,139,99,21)
labItem('report','담당자에게 상황 보고',5,-84,102,64,64,22)
const localPolicy={opening:'기관 승인 전',respiratory:'기관 승인 전',response:'기관 승인 전',product:'미지정',concentration:'미지정',contact:'미지정'}
const accidents=['glove','heavy','eyes','shield','mask','gown','kit','tongs','bin','sign']
addLab({id:'L04',title:'원심분리기 사고에 대비하라',place,situation:'원심분리 중 검체 용기 파손이 의심됩니다. 혈액과 에어로졸 노출 가능성을 고려하세요. 기기를 즉시 열지 말고 안전지침을 확인하세요.',checks:['guide'],available:[...accidents,'resp','report'],required:['sign','report'],conditions:[{when:['tongs'],need:'heavy'}],layers:[layer('rotor',-99,180,125,135,8)],note:'기구 선택은 실제 사고 처리나 기기 개방을 승인하지 않습니다. 호흡기 보호구는 기관 검토 전까지 채점하지 않습니다.',skill:'검사실 안전관리'})
labItem('absorb','흡수재',3,-97,244,62,62,23)
labItem('disinfect','적절한 소독제',3,-98,349,62,62,24)
addLab({id:'L05',title:'혈액 유출 현장을 안전하게 만들어라',place,situation:'바닥에 검체 용기가 떨어져 파손되고 혈액이 유출되었습니다. 접촉과 날카로운 파편으로 인한 손상을 예방할 장비를 준비하세요.',available:[...accidents,'sterile','apron','absorb','disinfect'],required:['heavy','kit','absorb','tongs','disinfect','bin','sign'],extra:['sterile'],combos:[face],layers:[layer('spill',-100,492,142,69,8)],skill:'검사실 안전관리'})

const reviewPrompts={
 L03:{question:'검체 처리 위험은 무엇을 기준으로 판단할까요?',choices:['감염코션 등록 여부만 확인','업무 중 튐과 접촉 가능성을 함께 확인'],answer:1},
 L04:{question:'원심분리기 개방 기준은 어디에서 확인할까요?',choices:['기관의 검사실 사고 대응 지침','기기의 외관만 확인'],answer:0},
 L05:{question:'현장에 파편이 있을 때 함께 고려할 위험은 무엇일까요?',choices:['혈액 접촉만 고려','혈액 접촉과 날카로운 파편에 의한 손상'],answer:1}
}
