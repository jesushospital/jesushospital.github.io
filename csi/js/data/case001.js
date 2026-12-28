/*
 * 사건 데이터: CASE 001. 인슐린 펜에 남겨진 단서
 *
 * 게임 내용(글, 그림 경로, 정답)은 이 파일에만 둡니다.
 * 새 사건을 만들 때는 이 파일을 복사해서 case002.js 처럼 만들면 됩니다.
 * 모든 인물과 환자는 지어낸 것입니다. 실제 환자 정보는 넣지 마세요.
 */
window.CSI_CASES = window.CSI_CASES || {};

window.CSI_CASES.case001 = {
  id: 'case001',
  caseNo: '001',
  caseNumber: 'CSI-2027-001',
  title: '감염관리 CSI',
  subtitle: '인슐린 펜에 남겨진 단서',
  topic: '혈액·체액 노출 예방',
  startMessage: '우리가 찾는 것은 범인이 아닙니다. 사고가 다시 발생하지 않도록 그 원인을 찾는 것입니다.',

  // 타이틀 화면의 [게임 방법]에 나오는 순서
  howToPlay: [
    { name: '사건 보고서', text: '감염관리실에 접수된 사고 보고서를 확인합니다.' },
    { name: '현장 조사', text: '사고가 난 병실의 물건을 눌러 증거를 찾고 증거 수첩에 모읍니다.' },
    { name: '관계자 인터뷰', text: '사고와 관련된 간호사에게 질문합니다.' },
    { name: '사건 재구성', text: '사건 카드를 일어난 순서대로 놓습니다.' },
    { name: '원인 분석', text: '원인 카드를 알맞은 요인 칸에 놓습니다.' },
    { name: '개선방안', text: '재발을 막는 데 알맞은 대책을 모두 고릅니다.' },
    { name: '최종 보고서', text: '조사 결과와 핵심 교육 메시지를 확인합니다.' }
  ],

  // 이 사건에서 각 인물의 역할. 인물 그림과 이름은 js/data/characters.js 에 있습니다.
  cast: {
    lee: '최초 인슐린 투약',
    park: '니들 찔림 사고 당사자',
    yoon: '감염관리실 사고 조사관'
  },

  // 사고 보고서는 사건 접수 화면을 만들 때 채웁니다.
  report: null,

  /*
   * 대사를 하는 사람 중 인물 그림이 없는 사람 (환자 등)
   * 인물 그림이 있는 사람(lee, park, yoon)은 characters.js 의 이름을 씁니다.
   */
  speakers: {
    patient2: { name: '2번 침상 환자' }
  },

  /*
   * 증거 수첩 (위험요인 카드)
   * 순서가 곧 번호입니다: 첫 번째가 E01.
   * 찾기 전에는 제목이 보이지 않고 "미발견 증거"로만 나옵니다.
   * category(분류), relation(사고 관련성)은 핵심요인 여부를 알려 주므로 최종 추리를 마친 뒤에만 보입니다.
   * group: 최종 결과 화면에서 나눌 칸 — direct(직접적 위험요인) / contributing(사고 발생에 기여한 요인) / potential(추가로 발견된 잠재적 위험요인)
   * 핵심요인 정답은 아래 analysis.core 에 있습니다.
   * foundIn: 'interview' 인 증거는 병실이 아니라 인터뷰에서 찾습니다. (조사 진행률에서는 빼고 셉니다)
   * image: 수첩과 상세 보기에 쓰는 그림 (없으면 돋보기 표시)
   */
  evidence: [
    {
      id: 'insulin-pen',                                   // E01
      title: '사용한 인슐린 펜 니들 미제거',
      category: '직접적 위험요인',
      group: 'direct',
      foundAt: '투약 카트 첫 번째 서랍, 1번 환자 수납공간',
      result: '이전 투약에 사용한 니들이 제거되지 않은 상태로 보관됨',
      related: '오전 09:00 박선생님이 추가 투약을 위해 뚜껑을 열다가 니들에 찔림',
      image: 'assets/evidence/insulin_pen_used.png'
    },
    {
      id: 'sharps-full',                                   // E02
      title: '손상성 폐기물 용기 과충전',
      category: '사고 발생에 기여한 요인',
      group: 'contributing',
      foundAt: '투약 카트의 손상성 폐기물 용기',
      result: '폐기물이 충전 한계선을 초과함',
      related: '사용한 인슐린 펜 니들을 바로 폐기하지 못함',
      image: 'assets/evidence/sharps_container_full.png'
    },
    {
      // 환자가 간호사를 부른 것 자체는 잘못이 아닙니다. 업무가 중단된 상황을 기록합니다.
      id: 'interruption',                                  // E03
      title: '환자 호출로 인한 업무 중단',
      category: '사고 발생에 기여한 요인',
      group: 'contributing',
      foundAt: '2번 환자 침상 (오전 08:02 회상)',
      result: '1번 환자에게 사용한 인슐린 펜 니들을 폐기하려던 중 2번 환자의 호출로 업무가 중단됨',
      related: '인슐린 펜 니들 폐기 누락',
      staff: '이선생님',
      image: 'assets/flashbacks/patient02_call.png'
    },
    {
      // 사고와 직접적인 인과관계는 없지만 개선이 필요한 환경 (환자·보호자 개인에게 책임을 돌리지 않습니다)
      id: 'bed-environment',                               // E04
      title: '정돈되지 않은 침상 주변 환경',
      category: '잠재적 환경적 위험요인',
      group: 'potential',
      foundAt: '1번 환자 침상',
      result: '과도한 개인 물품, 좁은 통로, 부족한 투약 업무 공간',
      staff: '이선생님, 박선생님',
      relation: '직접적인 인과관계는 확인되지 않음',
      improve: '침상 주변 정돈 및 안전한 업무 공간 확보',
      image: 'assets/flashbacks/patient01_environment.png'
    },
    {
      id: 'angio-recap',                                   // E05
      title: '사용한 앤지오니들 리캐핑',
      category: '잠재적 위험요인',
      group: 'potential',
      foundAt: '2번 환자 침상 (오전 08:02 회상)',
      result: '사용한 앤지오니들에 뚜껑이 다시 씌워져 있음',
      related: '뚜껑을 씌우는 과정에서 의료진이 주사침에 찔릴 위험',
      relation: '이번 사고와 직접 연결되지는 않음',
      improve: '사용한 주사침은 리캐핑하지 않고 바로 손상성 폐기물 용기에 폐기',
      image: 'assets/evidence/patient02_needle.png'
    },
    {
      id: 'angio-delay',                                   // E06
      title: '사용한 앤지오니들 즉시 폐기 미준수',
      category: '잠재적 위험요인',
      group: 'potential',
      foundAt: '2번 환자 침상 (오전 08:02 회상)',
      result: '정맥주사 후 사용한 앤지오니들을 바로 폐기하지 않음',
      related: '오염된 주사침에 의한 노출 위험',
      relation: '이번 사고와 직접 연결되지는 않음',
      improve: '사용 직후 손상성 폐기물 전용 용기에 폐기',
      image: 'assets/evidence/patient02_needle.png'
    },
    {
      id: 'angio-bed',                                     // E07
      title: '사용한 앤지오니들 침상 위 방치',
      category: '잠재적 위험요인',
      group: 'potential',
      foundAt: '2번 환자 침상 (오전 08:02 회상)',
      result: '사용한 앤지오니들이 환자 침상 위에 놓여 있음',
      related: '환자와 보호자의 손상 및 혈액 노출 위험',
      relation: '이번 사고와 직접 연결되지는 않음',
      improve: '처치 후 사용한 물품이 남아 있지 않은지 침상 주변 확인',
      image: 'assets/evidence/patient02_needle.png'
    },
    {
      id: 'cart-pen',                                      // E08
      title: '니들이 달린 채 정리된 펜',
      category: '사고 발생에 기여한 요인',
      group: 'contributing',
      foundAt: '투약 카트 첫 번째 서랍, 1번 환자 수납공간',
      result: 'A환자의 인슐린 펜이 겉 뚜껑만 닫힌 채 투약 카트 서랍 1번 칸에 정리됨',
      related: '겉으로는 정상적으로 정리된 펜과 구분하기 어려워 다음 투약자에게 위험',
      image: 'assets/evidence/medication_cart_open.png'
    },
    {
      id: 'replacement',                                   // E09
      title: '투약 전 폐기물 용기 점검·교체 누락',
      category: '관리 및 시스템 요인',
      group: 'contributing',
      // 본원: 여분의 폐기물 용기는 카트에 싣고 다니지 않습니다. 투약 카트 출발 전에 용기를 확인하고 교체한 뒤 출발해야 합니다.
      result: '투약 카트 출발 전에 손상성 폐기물 용기를 확인·교체하지 않고 출발함',
      related: '투약 중 용기가 가득 차 사용한 니들을 바로 폐기하지 못함',
      foundIn: 'interview',               // 병실이 아니라 이선생님 인터뷰에서 찾는 증거 (인터뷰는 아직 없음)
      lockedHint: '관계자 인터뷰에서 확인 (준비 중)',
      image: ''
    }
  ],

  /* ---------- 현장 조사: 4인실 병실 ---------- */
  ward: {
    background: 'assets/backgrounds/bg_ward.webp',
    // 배경 그림 비율 (가로 / 세로). 그림이 바뀌면 같이 고칩니다.
    aspect: 1672 / 941,

    // 병실에 도착했을 때 대사
    arrival: [
      {
        do: 'say', who: 'yoon', face: 'serious',
        text: '박선생님의 주사침 찔림 사고가 발생한 병실입니다. 투약 카트와 주변 환경을 조사하고, 환자들의 이야기도 들어보도록 하겠습니다.'
      }
    ],

    // 이미 조사한 곳을 다시 눌렀을 때
    alreadyDone: [
      { do: 'say', who: 'yoon', face: 'neutral', text: '이미 조사를 마친 곳입니다. 찾은 내용은 증거 수첩에서 다시 볼 수 있어요.' }
    ],

    // 아직 준비하지 않은 곳을 눌렀을 때
    notReady: [
      { do: 'say', who: 'yoon', face: 'thinking', text: '이곳은 조금 뒤에 자세히 조사하겠습니다. 먼저 다른 곳을 살펴볼까요?' }
    ],

    /*
     * 클릭 영역 (배경 그림 기준 %)
     *   x, y: 왼쪽 위 시작점 / w, h: 폭과 높이
     *   enabled: false 인 곳은 아직 준비 중 (개발자 모드에서만 테두리가 보입니다)
     *   script: 누르면 진행할 장면 (아래 scripts 의 이름)
     *   evidence: true 인 곳은 핵심 증거 장소 → 파란 선으로 깜빡입니다. (조사를 마치면 멈춤)
     * 겹치는 곳은 아래쪽에 적은 것이 위에 놓여 먼저 눌립니다. 그래서 넓은 곳을 먼저, 작은 곳을 나중에 적습니다.
     * 위치를 고칠 때는 주소 끝에 ?dev=1 을 붙여 열고, 테두리를 보면서 숫자를 고칩니다.
     */
    /*
     * 다음 조사 안내: after 의 조사를 모두 마치고 병실로 돌아오면, unless 의 조사를 아직 안 했을 때 한 번만 나옵니다.
     */
    hints: [
      {
        id: 'to-patient1', after: ['cart'], unless: 'patient1',
        script: [
          { do: 'say', who: 'yoon', face: 'serious', text: '사고 당시 박선생님이 투약하려 했던 1번 환자의 침상 주변을 살펴봅시다.' }
        ]
      },
      {
        id: 'to-patient2', after: ['sharps', 'patient1'], unless: 'patient2',
        script: [
          { do: 'say', who: 'yoon', face: 'thinking', text: '이선생님을 불렀던 2번 환자분 쪽도 살펴봅시다. 그때 무슨 일이 있었는지 확인해야겠습니다.' }
        ]
      }
    ],

    // 병실 조사로 찾을 수 있는 증거를 모두 찾았을 때 (한 번만)
    complete: [
      { do: 'say', who: 'yoon', face: 'resolved', text: '병실 조사를 모두 마쳤습니다. 이제 지금까지 모은 증거로 사건을 분석해 봅시다.' }
    ],

    // 핵심 증거 장소를 파란 선으로 깜빡일지 (false 로 바꾸면 깜빡임 없이 마우스를 올릴 때만 보입니다)
    blinkEvidence: true,

    hotspots: [
      // 손상성 폐기물 용기: 병실에서 바로 조사합니다. (카트 조사 화면 안의 폐기물 용기와 조사 완료가 함께 표시됩니다: sameAs)
      { id: 'sharps', label: '손상성 폐기물 용기', x: 60.3, y: 49.1, w: 5.8, h: 19.4, enabled: true, script: 'sharps', evidence: true, sameAs: 'cart/sharps' },
      // 투약 카트 첫 번째 서랍: 누르면 카트 조사 화면(inspects.cart)이 열립니다.
      // doneWhen: 이 조사가 끝나면 조사 완료(✓)로 표시합니다. (1번 칸 인슐린 펜)
      { id: 'cart', label: '투약 카트 첫 번째 서랍', x: 42.4, y: 54.0, w: 16.4, h: 6.0, enabled: true, inspect: 'cart', evidence: true, doneWhen: ['cart/bed1'] },
      { id: 'patient1', label: '1번 환자 침상', x: 20.5, y: 31.5, w: 15.5, h: 17.5, enabled: true, script: 'patient1', evidence: true },
      { id: 'patient2', label: '2번 환자 침상', x: 6.0, y: 42.6, w: 15.0, h: 14.0, enabled: true, script: 'patient2', evidence: true },
      { id: 'patient3', label: '3번 환자', x: 72.0, y: 32.4, w: 8.4, h: 12.6, enabled: false },
      { id: 'patient4', label: '4번 환자', x: 81.6, y: 43.0, w: 13.0, h: 12.6, enabled: false }
    ]
  },

  /*
   * 물건 조사 화면
   * 병실에서 물건을 누르면 그 물건 그림이 크게 열리고, 그림 안의 여러 곳을 눌러 조사합니다.
   *   views : 그림 상태 (closed: 서랍 닫힘, open: 첫 번째 서랍 열림)
   *   spots : 그림 안 클릭 영역 (그림 기준 %). script: 누르면 진행할 대본 / open: 바꿀 그림 / evidence: 파랗게 깜빡임
   *   shift : 두 그림의 카트 위치를 맞추기 위한 보정 (x, y: 그림 크기 기준 %, scale: 배율)
   *   enter : 그 그림으로 처음 바뀌었을 때 대사
   * 위치를 고칠 때는 주소 끝에 ?dev=1 을 붙이고, 그림을 누르면 그림 기준 좌표가 나옵니다.
   */
  inspects: {
    cart: {
      title: '투약 카트',
      aspect: 1536 / 1024,
      start: 'closed',
      hint: '카트에서 조사할 곳을 눌러 보세요.',
      intro: [
        { do: 'say', who: 'yoon', face: 'serious', text: '사고가 발생한 투약 카트입니다. 투약 물품이 어떻게 보관되어 있는지 확인해 봅시다.' }
      ],
      views: {
        closed: {
          image: 'assets/evidence/medication_cart_closed.png',
          alt: '서랍이 모두 닫힌 투약 카트',
          shift: { x: 0, y: 0, scale: 1.04 },
          spots: [
            { id: 'swab', label: '알콜솜 용기', x: 45.4, y: 12.4, w: 10.8, h: 8.8, script: 'cartSwab' },
            { id: 'gel', label: '알콜젤', x: 19.0, y: 23.8, w: 7.6, h: 23.0, script: 'cartGel' },
            { id: 'sharps', label: '손상성 폐기물 용기', x: 70.6, y: 18.2, w: 12.8, h: 36.6, script: 'sharps', evidence: true, sameAs: 'sharps' },
            { id: 'drawer1', label: '첫 번째 서랍', x: 30.9, y: 28.6, w: 36.3, h: 9.4, open: 'open', evidence: true }
          ]
        },
        open: {
          image: 'assets/evidence/medication_cart_open.png',
          alt: '첫 번째 서랍이 열린 투약 카트',
          // 열린 그림은 카트가 왼쪽으로 약 2%, 아래로 약 1% 치우쳐 있어서 보정합니다.
          shift: { x: 1.9, y: -1.2, scale: 1.04 },
          enter: [
            { do: 'say', who: 'yoon', face: 'neutral', text: '첫 번째 서랍에는 침상별로 환자의 투약 물품이 구분되어 있군요. 사고와 관련된 물품을 찾아봅시다.' },
            { do: 'say', who: 'yoon', face: 'serious', text: '사건 보고서에 있던 인슐린 펜을 살펴봅시다.' }
          ],
          spots: [
            { id: 'swab', label: '알콜솜 용기', x: 39.4, y: 7.3, w: 19.5, h: 15.0, script: 'cartSwab' },
            { id: 'gel', label: '알콜젤', x: 17.8, y: 26.2, w: 6.2, h: 22.0, script: 'cartGel' },
            { id: 'sharps', label: '손상성 폐기물 용기', x: 68.9, y: 18.4, w: 13.4, h: 36.0, script: 'sharps', evidence: true, sameAs: 'sharps' },
            { id: 'bed2', label: '2번 침상 칸', x: 36.5, y: 29.6, w: 9.2, h: 18.8, script: 'cartBed2' },
            { id: 'bed3', label: '3번 침상 칸', x: 46.2, y: 29.6, w: 9.2, h: 18.8, script: 'cartBed3' },
            { id: 'bed4', label: '4번 침상 칸', x: 55.9, y: 29.6, w: 9.3, h: 18.8, script: 'cartBed4' },
            // 1번 칸의 인슐린 펜만: 노란 빛으로 은은하게 깜빡입니다 (glow). 2번 칸 위에 살짝 걸쳐 있어서 맨 뒤에 적어 위에 놓습니다.
            { id: 'bed1', label: '1번 칸 인슐린 펜', x: 26.8, y: 30.8, w: 11.0, h: 9.4, script: 'cartPen', evidence: true, glow: true }
          ]
        }
      }
    }
  },

  /*
   * 장면 대본
   * 한 줄이 한 단계입니다. do 에 따라 하는 일이 다릅니다.
   *   say       : 말풍선 대사. who(누가), face(표정), text(대사), bubble(말풍선 위치, 없으면 기본 위치)
   *   choice    : 선택지 질문. options 중 correct: true 가 정답. 틀린 답은 reply 를 보여 주고 다시 고릅니다.
   *   closeup   : 배경을 어둡게 하고 확대 그림을 보여 줍니다. closeupEnd 로 닫습니다.
   *               crop(배경 기준 %): 그림 파일이 아직 없을 때 병실 배경의 그 부분을 대신 크게 보여 줍니다.
   *   evidence  : 증거 수첩에 등록합니다. (EVIDENCE FOUND 연출)
   *   flashback : 과거 회상. time(시각), cast(등장 인물과 위치), steps(회상 안의 대본)
   *   face      : 인물 표정만 바꿉니다.
   *
   * 말풍선 위치(bubble): 화면 기준 %. left, top 또는 bottom, width.
   *   tail: 꼬리 방향(bottom / top / left / right), tailAt: 꼬리 위치(말풍선 폭의 %)
   * 인물 위치(cast): x(가운데 가로 위치 %), bottom(발 위치, 화면 아래에서 %), height(키, 화면 높이 %)
   * 모션: 인물 폴더에 '표정_talk.png'(말하는 자세), '표정_blink.png'(눈 감은 모습)를 넣으면
   *       말할 때 두 그림을 번갈아 보여 줍니다. 파일이 없으면 지금 표정 그림 한 장을 씁니다.
   */
  scripts: {
    sharps: [
      { do: 'closeup', image: 'assets/evidence/sharps_container_full.png', alt: '충전 한계선을 넘어 가득 찬 손상성 폐기물 용기' },
      { do: 'say', who: 'yoon', face: 'neutral', text: '투약 카트에 부착된 손상성 폐기물 용기입니다. 어떤 문제점이 있는지 자세히 살펴볼까요?' },
      {
        do: 'choice', who: 'yoon', face: 'thinking',
        text: '폐기물 용기의 어떤 점이 문제일까요?',
        options: [
          {
            text: '폐기물 용기의 위치가 잘못되었다.',
            reply: { face: 'thinking', text: '용기는 카트 오른쪽, 손이 바로 닿는 곳에 잘 부착되어 있습니다. 용기 안쪽을 다시 살펴볼까요?' }
          },
          {
            text: '폐기물이 충전 한계선을 초과하였다.',
            correct: true
          },
          {
            text: '폐기물 용기의 색상이 잘못되었다.',
            reply: { face: 'thinking', text: '흰색 용기에 손상성 폐기물 표시가 잘 붙어 있습니다. 다른 부분을 살펴볼까요?' }
          }
        ]
      },
      { do: 'say', who: 'yoon', face: 'resolved', text: '맞습니다. 폐기물이 충전 한계선을 초과하여 사용한 니들을 안전하게 폐기하기 어려운 상태였습니다. 당시 이선생님에게 어떤 일이 있었는지 확인해 봅시다.' },
      { do: 'evidence', id: 'sharps-full' },
      { do: 'closeupEnd' },
      {
        do: 'flashback', time: '오전 08:01',
        cast: { lee: { x: 68.5, bottom: 1, height: 74, face: 'neutral' } },
        steps: [
          {
            do: 'say', who: 'lee', face: 'neutral', text: '인슐린 투약은 끝났고, 이제 니들을 폐기해야겠다.',
            bubble: { left: 37, top: 12, width: 29, tail: 'bottom', tailAt: 92 }
          },
          {
            do: 'say', who: 'lee', face: 'worried', text: '어? 폐기물통이 가득 찼네. 교체해야겠는데…',
            bubble: { left: 37, top: 12, width: 29, tail: 'bottom', tailAt: 92 }
          },
          {
            do: 'say', who: 'patient2', text: '간호사 선생님! 여기 좀 와주세요.',
            bubble: { left: 3, top: 14, width: 24, tail: 'bottom', tailAt: 40 }
          },
          {
            do: 'say', who: 'lee', face: 'surprised', text: '네, 잠시만요. 지금 갈게요.',
            bubble: { left: 37, top: 12, width: 29, tail: 'bottom', tailAt: 92 }
          }
        ]
      },
      { do: 'say', who: 'yoon', face: 'thinking', text: '가득 찬 용기 때문에 니들을 바로 버리지 못했고, 그때 환자분의 호출이 겹쳤군요. 다른 곳도 더 조사해 봅시다.' }
    ],

    /* ---------- 투약 카트 조사 화면 안의 대본 ---------- */
    cartSwab: [
      { do: 'say', who: 'yoon', face: 'neutral', text: '알콜솜 용기입니다. 뚜껑이 잘 닫혀 있고, 특이사항은 없습니다.' }
    ],
    cartGel: [
      { do: 'say', who: 'yoon', face: 'neutral', text: '카트 손잡이에 알콜젤이 걸려 있네요. 손위생 물품이 정상적으로 비치되어 있습니다.' }
    ],
    cartBed2: [
      { do: 'say', who: 'yoon', face: 'neutral', text: '2번 침상 환자의 약입니다. 환자 바코드가 붙은 바이알이 잘 정리되어 있네요. 이번 사건과 직접적인 관련이 없는 물품입니다.' }
    ],
    cartBed3: [
      { do: 'say', who: 'yoon', face: 'neutral', text: '3번 침상 환자의 약입니다. 환자 바코드가 붙은 바이알이 잘 정리되어 있네요. 이번 사건과 직접적인 관련이 없는 물품입니다.' }
    ],
    cartBed4: [
      { do: 'say', who: 'yoon', face: 'neutral', text: '4번 침상 환자의 약입니다. 환자 바코드가 붙은 바이알이 잘 정리되어 있네요. 이번 사건과 직접적인 관련이 없는 물품입니다.' }
    ],

    // 1번 칸의 인슐린 펜 → 증거 01, 증거 03
    // 펜을 누르는 것은 사고 당시의 증거 사진을 확인하는 가상 조사입니다. 실제로 오염된 펜을 만지거나 뚜껑을 다시 열어 보게 하지 않습니다.
    cartPen: [
      { do: 'closeup', over: true, image: 'assets/evidence/insulin_pen_used.png', alt: '사고 직후 증거 사진: 뚜껑이 분리되고 사용한 니들이 남아 있는 인슐린 펜' },
      { do: 'sound', name: 'alert' },
      { do: 'say', who: 'yoon', face: 'serious', text: '잠깐! 인슐린 펜에 사용한 니들이 그대로 남아 있습니다.' },
      { do: 'say', who: 'yoon', face: 'serious', text: '투약이 끝난 후 제거했어야 할 니들이 왜 그대로 남아 있었던 걸까요?' },
      { do: 'say', who: 'yoon', face: 'serious', text: '이 니들이 박선생님의 주사침 찔림 사고와 관련이 있는 것으로 보입니다.' },
      { do: 'evidence', id: 'insulin-pen' },
      { do: 'say', who: 'yoon', face: 'thinking', text: '이 펜은 겉 뚜껑이 닫힌 채 1번 칸에 정리되어 있었습니다. 겉으로는 정상적으로 정리된 펜과 구분하기 어렵다는 점도 기록해 둡시다.' },
      { do: 'evidence', id: 'cart-pen' },
      { do: 'closeupEnd' },
      { do: 'say', who: 'yoon', face: 'thinking', text: '사용한 니들이 제거되지 않은 이유를 확인해야겠습니다. 병실의 다른 곳도 더 조사해 봅시다.' }
    ],

    /* ---------- 1번 환자 침상 주변 → 증거 04 ----------
     * 회상 그림 위의 강조(highlight)와 말풍선 위치는 무대 기준 % 입니다.
     * 1시간 전 장면: assets/flashbacks/patient01_environment_lee.png 를 넣으면 자동으로 그 그림을 씁니다.
     *                아직 없으면 박선생님이 있는 그림을 쓰지 않고, 병실 배경에 이선생님을 세워 보여 줍니다.
     */
    patient1: [
      {
        do: 'flashback', label: 'FLASHBACK', time: '오전 09:00 – 인슐린 추가 투약',
        image: 'assets/flashbacks/patient01_environment.png',
        steps: [
          {
            do: 'say', who: 'park', face: 'neutral',
            text: '김환자님, 혈당이 너무 높아서 주치의가 인슐린을 추가 투약하자고 했어요.',
            bubble: { left: 63, top: 5, width: 35, tail: 'left', tailAt: 55 }
          },
          {
            do: 'say', who: 'park', face: 'worried',
            text: '그런데 간식을 많이 드시고 계시네요. 혈당 조절을 위해 간식 섭취를 조절해 주세요.',
            bubble: { left: 63, top: 5, width: 35, tail: 'left', tailAt: 55 },
            highlight: [{ x: 0.5, y: 39.0, w: 30.0, h: 26.0 }]
          },
          {
            do: 'say', who: 'park', face: 'worried',
            text: '침상 주변에도 짐이 너무 많네요. 투약할 공간이 부족해요.',
            bubble: { left: 63, top: 5, width: 35, tail: 'left', tailAt: 55 },
            highlight: [{ x: 50.0, y: 47.0, w: 20.0, h: 52.0 }]
          },
          {
            do: 'say', who: 'park', face: 'neutral',
            text: '환자분과 직원 모두의 안전을 위해 침상 주변의 짐을 정리해 주세요.',
            bubble: { left: 63, top: 5, width: 35, tail: 'left', tailAt: 55 },
            highlight: [{ x: 68.5, y: 54.5, w: 31.0, h: 45.0 }, { x: 52.5, y: 80.5, w: 20.0, h: 19.0 }]
          },
          {
            do: 'sceneChange', label: 'FLASHBACK – 1시간 전', time: '오전 08:00 – 첫 번째 인슐린 투약',
            image: 'assets/flashbacks/patient01_environment_lee.png',
            ifMissing: { cast: { lee: { x: 40, bottom: 1, height: 74, face: 'worried' } } }
          },
          {
            do: 'say', who: 'lee', face: 'worried', text: '짐이 너무 많아서 환자분 옆으로 들어가기가 어렵네.',
            bubble: { left: 50, top: 14, width: 30, tail: 'left', tailAt: 55 }
          },
          {
            do: 'say', who: 'lee', face: 'worried', text: '보호자 침대 때문에 움직일 공간도 부족하고…',
            bubble: { left: 50, top: 14, width: 30, tail: 'left', tailAt: 55 }
          },
          {
            do: 'say', who: 'lee', face: 'neutral', text: '조심해서 투약해야겠다.',
            bubble: { left: 50, top: 14, width: 30, tail: 'left', tailAt: 55 }
          }
        ]
      },
      { do: 'say', who: 'yoon', face: 'thinking', text: '박선생님뿐만 아니라 이선생님도 같은 환경에서 투약 업무를 수행했군요.' },
      { do: 'say', who: 'yoon', face: 'thinking', text: '침상 주변에 쌓인 짐과 좁은 통로는 직원의 안전한 업무 수행을 방해할 수 있습니다.' },
      { do: 'say', who: 'yoon', face: 'serious', text: '이번 찔림 사고의 직접적인 원인으로 확인된 것은 아니지만, 개선이 필요한 환경적 위험요인입니다.' },
      {
        do: 'choice', who: 'yoon', face: 'thinking',
        text: '1번 환자의 침상 주변에서 확인된 직원 안전 위험요인은 무엇일까요?',
        options: [
          {
            text: '환자별 약물 구분 오류',
            reply: { face: 'thinking', text: '약물은 환자별 칸에 맞게 구분되어 있었습니다. 침상 주변의 모습을 다시 떠올려 볼까요?' }
          },
          {
            text: '침상 주변의 과도한 적재물과 좁은 업무 공간',
            correct: true
          },
          {
            text: '인슐린 펜의 보관 온도',
            reply: { face: 'thinking', text: '보관 온도와 관련된 내용은 확인되지 않았습니다. 침상 주변의 모습을 다시 떠올려 볼까요?' }
          }
        ]
      },
      { do: 'say', who: 'yoon', face: 'resolved', text: '맞습니다. 안전한 투약 업무를 위해서는 충분한 업무 공간과 정돈된 침상 환경이 필요합니다.' },
      { do: 'evidence', id: 'bed-environment' }
    ],

    /* ---------- 2번 환자 침상 → E03, E05, E06, E07 ----------
     * 그림 파일이 없으면 병실 배경 + 이선생님으로 대신 보여 줍니다. 파일을 넣으면 자동으로 바뀝니다.
     *   assets/flashbacks/patient02_call.png  : 2번 환자가 간호사를 부르는 장면
     *   assets/flashbacks/patient02_lee.png   : 앤지오니들을 발견한 이선생님
     *   assets/evidence/patient02_needle.png  : 침상 위 리캐핑된 앤지오니들 확대
     * 그림이 들어오면 pick.spot(깜빡이는 곳)과 말풍선 위치를 그림에 맞게 고칩니다. (?dev=1 로 좌표 확인)
     */
    patient2: [
      {
        do: 'flashback', label: 'FLASHBACK', time: '오전 08:02 – 다른 환자의 호출',
        image: 'assets/flashbacks/patient02_call.png',
        ifMissing: { cast: { lee: { x: 36, bottom: 1, height: 74, face: 'worried' } } },
        steps: [
          { do: 'say', text: '1번 환자의 인슐린 투약을 마친 이선생님은 손상성 폐기물 용기가 가득 찬 것을 발견합니다.' },
          { do: 'say', text: '사용한 니들을 제거하지 못한 그때, 2번 환자의 호출을 받습니다.' },
          {
            do: 'say', who: 'patient2', text: '간호사 선생님! 여기 좀 와주세요.',
            bubble: { left: 2, top: 14, width: 24, tail: 'bottom', tailAt: 40 }
          },
          {
            do: 'say', who: 'lee', face: 'neutral', text: '네, 무슨 일이세요?',
            bubble: { left: 44, top: 12, width: 28, tail: 'left', tailAt: 40 }
          },
          {
            do: 'say', who: 'patient2', text: '아까 주사 맞고 나서 여기 주삿바늘 같은 게 남아 있어요.',
            bubble: { left: 2, top: 14, width: 24, tail: 'bottom', tailAt: 40 }
          },
          {
            do: 'sceneChange', label: 'FLASHBACK', time: '오전 08:02 – 다른 환자의 호출',
            image: 'assets/flashbacks/patient02_lee.png',
            ifMissing: { cast: { lee: { x: 36, bottom: 1, height: 74, face: 'surprised' } } }
          },
          {
            do: 'say', who: 'lee', face: 'surprised', text: '어머! 사용한 앤지오니들이 침상 위에 있네요.',
            bubble: { left: 44, top: 12, width: 28, tail: 'left', tailAt: 40 }
          },
          {
            do: 'say', who: 'lee', face: 'worried', text: '뚜껑도 다시 씌워져 있군요.',
            bubble: { left: 44, top: 12, width: 28, tail: 'left', tailAt: 40 }
          },
          {
            do: 'say', who: 'lee', face: 'neutral', text: '환자분, 위험하니까 만지지 마세요. 제가 안전하게 처리하겠습니다.',
            bubble: { left: 44, top: 12, width: 28, tail: 'left', tailAt: 40 }
          },
          // 침상 위 앤지오니들이 깜빡임 → 누르면 확대 (지금 자리: 병실 배경의 2번 침상 이불 위)
          { do: 'pick', label: '침상 위 앤지오니들', spot: { x: 9, y: 46, w: 10, h: 9 }, hint: '침상 위에서 깜빡이는 곳을 눌러 조사해 보세요.' },
          {
            do: 'closeup', image: 'assets/evidence/patient02_needle.png', alt: '2번 환자 침상 위에 놓인, 뚜껑이 다시 씌워진 앤지오니들',
            crop: { x: 2, y: 36, w: 24, h: 26 }
          },
          { do: 'say', who: 'yoon', face: 'serious', text: '사용한 앤지오니들이 환자 침상 위에 놓여 있습니다. 이 상황에는 어떤 위험요인이 숨어 있을까요?' },
          {
            do: 'multiChoice', who: 'yoon', face: 'thinking', shuffle: true,
            // 선택지가 많아 말풍선이 길어지므로 화면 위쪽부터 내려오게 놓습니다.
            bubble: { left: 2, top: 2, width: 40, tail: 'bottom', tailAt: 22 },
            text: '이 장면에서 발견할 수 있는 위험요인을 모두 선택하세요.',
            options: [
              { text: '사용한 주사침을 리캐핑하였다.', correct: true },
              { text: '사용한 주사침을 즉시 폐기하지 않았다.', correct: true },
              { text: '사용한 주사침을 환자 침상 위에 방치하였다.', correct: true },
              {
                text: '환자에게 정맥주사를 시행하였다.',
                reply: { face: 'thinking', text: '정맥주사는 치료에 필요한 처치입니다. 처치 자체가 아니라, 처치 후 주사침을 어떻게 처리했는지 살펴볼까요?' }
              },
              {
                text: '환자가 간호사를 호출하였다.',
                reply: { face: 'neutral', text: '환자분이 위험한 물건을 발견하고 알려 주신 것은 오히려 안전을 위한 행동입니다.' }
              }
            ],
            missing: { face: 'thinking', text: '좋습니다. 하지만 아직 찾지 못한 위험요인이 있습니다. 다시 살펴볼까요?' }
          },
          { do: 'say', who: 'yoon', face: 'resolved', text: '정확합니다. 세 가지 위험요인을 모두 찾았습니다.' },
          { do: 'say', who: 'yoon', face: 'serious', text: '첫째, 리캐핑입니다. 사용한 주사침에 뚜껑을 다시 씌우는 과정에서 의료진이 주사침에 찔릴 수 있습니다.' },
          { do: 'say', who: 'yoon', face: 'serious', text: '둘째, 즉시 폐기하지 않은 것입니다. 오염된 주사침이 남아 있는 동안 누구든 혈액에 노출될 위험이 있습니다.' },
          { do: 'say', who: 'yoon', face: 'serious', text: '셋째, 침상 위 방치입니다. 환자와 보호자가 다치거나 혈액에 노출될 수 있습니다.' },
          { do: 'say', who: 'yoon', face: 'neutral', text: '사용한 주사침은 원칙적으로 리캐핑하지 않고, 사용 직후 손상성 폐기물 전용 용기에 안전하게 폐기해야 합니다.' },
          { do: 'evidence', id: 'angio-recap' },
          { do: 'evidence', id: 'angio-delay' },
          { do: 'evidence', id: 'angio-bed' },
          { do: 'closeupEnd' },
          { do: 'say', text: '이선생님은 환자의 안전을 확보한 뒤, 침상 위의 앤지오니들을 손상성 폐기물 용기에 안전하게 폐기했습니다.' }
        ]
      },
      { do: 'say', who: 'yoon', face: 'thinking', text: '그런데 이선생님은 2번 환자의 호출을 받기 직전에 어떤 업무를 하고 있었을까요?' },
      {
        do: 'choice', who: 'yoon', face: 'thinking',
        text: '호출을 받기 직전, 이선생님이 하려던 업무는 무엇일까요?',
        options: [
          { text: '1번 환자에게 사용한 인슐린 펜 니들을 폐기하려고 했다.', correct: true },
          {
            text: '환자의 혈압을 측정하려고 했다.',
            reply: { face: 'thinking', text: '혈압 측정과 관련된 내용은 확인되지 않았습니다. 호출 직전 이선생님의 손에 무엇이 있었는지 떠올려 볼까요?' }
          },
          {
            text: '새로운 약물을 준비하려고 했다.',
            reply: { face: 'thinking', text: '새 약물을 준비하던 상황은 아니었습니다. 1번 환자 투약 직후의 모습을 다시 떠올려 볼까요?' }
          }
        ]
      },
      { do: 'say', who: 'yoon', face: 'resolved', text: '그렇습니다. 다른 환자의 안전 문제를 해결하는 과정에서 기존에 진행하던 업무가 중단되었습니다.' },
      { do: 'say', who: 'yoon', face: 'serious', text: '이 업무 중단이 인슐린 펜 니들의 폐기 누락과 관련이 있는지 확인해야겠습니다.' },
      { do: 'evidence', id: 'interruption' }
    ],

    // 보관: 박선생님 사고 회상 (오전 09:00). 지금은 쓰지 않고, 박선생님 인터뷰를 만들 때 씁니다.
    parkFlashback: [
      {
        do: 'flashback', time: '오전 09:00',
        cast: { park: { x: 68.5, bottom: 1, height: 74, face: 'neutral' } },
        steps: [
          {
            do: 'say', who: 'park', face: 'neutral', text: '1번 환자분 추가 인슐린 투약을 준비해야지.',
            bubble: { left: 37, top: 12, width: 29, tail: 'bottom', tailAt: 92 }
          },
          {
            do: 'say', who: 'park', face: 'surprised', text: '앗! 뚜껑 안에 니들이 그대로 있었어…',
            bubble: { left: 37, top: 12, width: 29, tail: 'bottom', tailAt: 92 }
          },
          {
            do: 'say', who: 'park', face: 'worried', text: '바로 상처 부위를 씻고 보고해야겠어.',
            bubble: { left: 37, top: 12, width: 29, tail: 'bottom', tailAt: 92 }
          }
        ]
      }
    ]
  },

  /*
   * 최종 추리: 핵심 위험요인을 찾아라 (js/analysis.js)
   * 병실 조사로 찾을 수 있는 증거(foundIn 이 없는 것)를 모두 찾으면 병실 화면에 [최종 사건 분석] 버튼이 나옵니다.
   * core: 핵심요인 정답 (증거 id). 순서는 상관없습니다.
   * wrongReplies: 그 카드를 핵심요인으로 골랐을 때의 설명. 없으면 wrongDefault 를 씁니다. {title} 자리에 카드 이름이 들어갑니다.
   */
  analysis: {
    title: 'CASE 001 – 핵심 위험요인을 찾아라',
    pick: 3,
    core: ['insulin-pen', 'sharps-full', 'interruption'],
    intro: [
      { face: 'neutral', text: '우리는 이번 조사에서 여러 위험요인을 발견했습니다.' },
      { face: 'serious', text: '하지만 발견된 모든 위험요인이 박선생님의 주사침 찔림 사고를 직접 발생시킨 것은 아닙니다.' },
      { face: 'thinking', text: '수집한 증거 중 이번 사고의 발생 과정과 관련된 핵심 위험요인 3가지를 찾아주세요.' }
    ],
    howTo: '카드를 누르거나 위의 칸으로 끌어다 놓으세요. 놓은 카드를 다시 누르면 빠집니다.',
    wrongDefault: '「{title}」도 개선이 필요한 문제이지만, 이번 사고의 발생 과정과 직접 연결되는 핵심요인으로 확인되지는 않았습니다.',
    wrongReplies: {
      'cart-pen': '「{title}」는 사고와 관련이 있지만, 핵심요인인 「사용한 인슐린 펜 니들 미제거」에 포함되는 배경입니다.',
      'replacement': '「{title}」은 사고와 관련이 있지만, 핵심요인인 「손상성 폐기물 용기 과충전」의 배경에 해당합니다.'
    },
    retry: '맞게 고른 카드는 그대로 두었습니다. 빈 칸에 들어갈 카드를 다시 찾아볼까요?',
    success: [
      { face: 'resolved', text: '정확합니다. 사용한 인슐린 펜 니들 미제거, 손상성 폐기물 용기 과충전, 환자 호출로 인한 업무 중단이 이번 사고의 핵심 위험요인입니다.' },
      { face: 'neutral', text: '이제 이 세 가지 요인이 어떻게 이어져 사고가 발생했는지 순서대로 재구성해 봅시다.' }
    ]
  },

  /*
   * 사건 종결 후 교육 (최종 보고서 화면을 만들 때 씁니다)
   * 정상 상태와 과충전 상태를 함께 보여 주는 비교 그림과 핵심 메시지
   */
  education: {
    sharps: {
      image: 'assets/evidence/sharps_container_comparison.png',
      alt: '정상 상태와 과충전 상태의 손상성 폐기물 용기 비교',
      messages: [
        '손상성 폐기물 용기의 충전 상태를 수시로 확인한다.',
        '충전 한계선에 도달하기 전에 교체한다.',
        '사용한 주사침은 사용 직후 안전하게 폐기한다.',
        '폐기물 용기가 가득 찬 경우 무리하게 밀어 넣지 않는다.',
        '투약 카트 출발 전에 폐기물 용기 상태를 확인하고, 필요하면 교체한 뒤 출발한다.'
      ]
    },
    // 1번 환자 침상 주변 환경 (환자·보호자 개인에게 책임을 돌리지 않고, 간식이 혈당 상승의 유일한 원인이라고 단정하지 않습니다)
    bedside: {
      image: 'assets/flashbacks/patient01_environment.png',
      alt: '짐이 많고 업무 공간이 좁은 1번 환자 침상 주변',
      messages: [
        '안전한 투약 업무 공간을 확보한다.',
        '침상 주변 개인 물품을 정돈한다.',
        '보호자 침대와 개인 짐으로 통로가 막히지 않도록 한다.',
        '환자와 보호자에게 안전한 환경 유지를 안내한다.',
        '안전한 처치가 어려운 경우 환경을 먼저 정비한 후 업무를 수행한다.'
      ]
    }
  }
};
