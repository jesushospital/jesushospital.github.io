/*
 * 시작 파일
 * 페이지가 열리면 사건 001을 불러와 게임을 시작합니다.
 */
(function () {
  var caseData = window.CSI_CASES && window.CSI_CASES.case001;
  var app = document.getElementById('app');

  if (!caseData) {
    app.innerHTML = '<p class="boot-message">사건 파일을 불러오지 못했습니다.</p>';
    return;
  }

  window.CSI.game.start(caseData, app);
})();
