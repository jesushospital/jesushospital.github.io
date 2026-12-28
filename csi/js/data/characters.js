/*
 * 공식 캐릭터 데이터 (모든 사건에서 같이 씁니다)
 *
 * 그림을 바꿀 때는 assets/characters/사람/표정.png 파일만 바꿔 넣으면 됩니다.
 * 코드는 고치지 않아도 됩니다.
 * 설정과 그림 규칙은 CHARACTER_GUIDE.md 를 보세요.
 *
 * 그림이 없을 때 보여 주는 순서
 *   1) 원하는 표정  2) 기본 표정(neutral)  3) 기준 그림에서 그 사람 부분  4) 이름 상자
 *
 * imageSize: 그 사람 표정 그림의 크기(px). 한 사람의 표정 그림은 모두 같은 크기여야
 *            표정이 바뀌어도 위치가 그대로입니다.
 * frames:    그림의 어느 부분을 보여 줄지 (그림 크기 기준 %). x, y는 왼쪽 위 시작점, w, h는 폭과 높이.
 *            bust = 대화창에서 쓰는 상반신. 세 사람의 얼굴 크기가 비슷해 보이도록 맞춘 값입니다.
 *            그림을 바꾼 뒤 얼굴 크기가 달라 보이면 이 숫자만 고치면 됩니다.
 */
window.CSI_CHARACTERS = {
  // 공식 디자인 기준 그림 (세 사람이 함께 있는 그림)
  reference: 'assets/references/csi_character_reference.png',

  /*
   * 캐릭터 모션 (모든 사람 공통 기본값)
   * 말하는 자세: 표정 그림 이름 뒤에 _talk 를 붙인 파일 (예: lee/worried_talk.png)
   * 눈 감은 모습: 표정 그림 이름 뒤에 _blink 를 붙인 파일 (예: lee/worried_blink.png)
   * 파일이 없으면 지금 표정 그림 한 장만 씁니다. 파일을 넣기만 하면 바로 적용됩니다.
   * talkInterval: 말할 때 두 그림을 바꾸는 간격(ms) / blinkEvery: 눈 깜빡임 간격(ms) / blinkLength: 눈 감는 시간(ms)
   * 사람마다 다르게 하려면 그 사람 항목에 motion: { talkInterval: 450 } 처럼 적습니다.
   */
  motion: {
    talkSuffix: '_talk',
    blinkSuffix: '_blink',
    talkInterval: 500,
    blinkEvery: 3800,
    blinkLength: 140
  },

  list: {
    lee: {
      name: '이선생님',
      nameEn: 'Nurse Lee',
      folder: 'assets/characters/lee/',
      defaultExpression: 'neutral',
      expressions: {
        neutral: 'neutral.png',
        smile: 'smile.png',
        worried: 'worried.png',
        surprised: 'surprised.png'
      },
      imageSize: { width: 240, height: 440 },
      frames: {
        bust: { x: 15, y: 0, w: 70, h: 50.9 }
      },
      // 기준 그림에서 이 사람이 있는 가로 위치(그림 폭 기준 %)
      referenceCrop: { left: 0, width: 33.3 }
    },
    park: {
      name: '박선생님',
      nameEn: 'Nurse Park',
      folder: 'assets/characters/park/',
      defaultExpression: 'neutral',
      expressions: {
        neutral: 'neutral.png',
        smile: 'smile.png',
        worried: 'worried.png',
        surprised: 'surprised.png'
      },
      // 박선생님 그림은 상반신이라 크기가 다릅니다.
      imageSize: { width: 480, height: 720 },
      frames: {
        bust: { x: 4.2, y: 0, w: 91.7, h: 81.5 }
      },
      referenceCrop: { left: 33.3, width: 33.3 }
    },
    yoon: {
      name: '윤선생님',
      nameEn: 'Nurse Yoon',
      folder: 'assets/characters/yoon/',
      defaultExpression: 'neutral',
      expressions: {
        neutral: 'neutral.png',
        serious: 'serious.png',
        thinking: 'thinking.png',
        resolved: 'resolved.png'
      },
      imageSize: { width: 240, height: 440 },
      frames: {
        bust: { x: 15, y: 0, w: 70, h: 50.9 }
      },
      referenceCrop: { left: 66.6, width: 33.4 }
    }
  },

  // 표정 이름의 한국어 설명 (미리보기 페이지에서 씁니다)
  expressionLabels: {
    neutral: '기본',
    smile: '웃음',
    worried: '걱정',
    surprised: '놀람',
    serious: '진지',
    thinking: '고민',
    resolved: '사건 해결'
  }
};
