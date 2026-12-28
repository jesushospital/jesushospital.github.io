/*
 * 대화 (말풍선)
 * - 한 글자씩 나타나는 타이핑 효과
 * - 누르면 대사가 바로 완성, 한 번 더 누르면 다음 대사
 * - 말하는 동안 인물 모션 재생, 끝나면 기본 자세로
 * - 지난 대사 기록
 * 넓은 화면에서는 말하는 사람 옆 말풍선, 좁은 화면(휴대폰 세로)에서는 무대 아래 칸에 보여 줍니다.
 */
window.CSI = window.CSI || {};

window.CSI.dialogue = (function () {
  var ui = window.CSI.ui;
  var TYPE_SPEED = 32; // 한 글자에 걸리는 시간(ms)

  // 안내 역할(윤선생님)이 무대에 서 있지 않을 때 나오는 자리 (무대 기준 %)
  var GUIDE_BUBBLE = { left: 2, bottom: 50, width: 38, tail: 'bottom', tailAt: 22 };

  function create(options) {
    var stage = options.stage;           // CSI.scene.createStage 결과
    var dock = options.dock;             // 휴대폰 세로 화면용 아래 칸
    var caseData = options.caseData;
    var root = options.root;             // 누르기를 받을 화면
    var guideId = options.guideId || 'yoon';

    var history = [];
    var current = null;     // 지금 보이는 대사 정보
    var guideBox = null;    // 무대 왼쪽 아래 윤선생님
    var dockAvatar = null;
    var dockAvatarWho = null;
    var waiting = null;     // 다음으로 넘어가기를 기다리는 중

    function speakerName(who) {
      var c = window.CSI_CHARACTERS.list[who];
      if (c) return c.name;
      var s = caseData.speakers && caseData.speakers[who];
      return s ? s.name : '';
    }

    function hasPicture(who) {
      return !!window.CSI_CHARACTERS.list[who];
    }

    /* ---------- 안내 인물 (무대 왼쪽 아래) ---------- */
    function showGuide(face) {
      if (!guideBox) {
        guideBox = ui.el('div', 'talk-guide');
        guideBox.portrait = ui.portrait(guideId, face, { frame: 'bust' });
        guideBox.appendChild(guideBox.portrait);
        guideBox.portrait.startBlinking();
        stage.layers.talk.appendChild(guideBox);
      } else if (face) {
        guideBox.portrait.setExpression(face);
      }
      guideBox.hidden = false;
      return guideBox.portrait;
    }

    function hideGuide() {
      if (guideBox) {
        guideBox.portrait.stopTalking();
        guideBox.hidden = true;
      }
    }

    /* ---------- 휴대폰 아래 칸의 얼굴 ---------- */
    function showDockAvatar(who, face) {
      if (!hasPicture(who)) {
        if (dockAvatar) dockAvatar.remove();
        dockAvatar = null;
        dockAvatarWho = null;
        return null;
      }
      if (dockAvatarWho !== who) {
        if (dockAvatar) dockAvatar.remove();
        dockAvatar = ui.portrait(who, face, { frame: 'bust', className: 'dock-avatar' });
        dockAvatarWho = who;
        dock.prepend(dockAvatar);
      } else if (face) {
        dockAvatar.setExpression(face);
      }
      return dockAvatar;
    }

    /* ---------- 말풍선 ---------- */
    function buildBubble(name) {
      var bubble = ui.el('div', 'bubble');
      bubble.setAttribute('aria-live', 'polite');
      if (name) bubble.appendChild(ui.el('span', 'bubble-name', name));
      var text = ui.el('p', 'bubble-text');
      bubble.appendChild(text);
      var choices = ui.el('div', 'bubble-choices');
      bubble.appendChild(choices);
      // 대사가 끝나면 나타나는 [다음] 버튼. 누르면 말풍선 누르기와 같이 다음 대사로 갑니다.
      var next = ui.el('button', 'bubble-next', '다음 ▶');
      next.type = 'button';
      next.tabIndex = -1;
      bubble.appendChild(next);
      bubble.textNode = text;
      bubble.choicesNode = choices;
      return bubble;
    }

    function placeBubble(bubble, spot) {
      bubble.style.left = spot.left + '%';
      bubble.style.width = spot.width + '%';
      bubble.style.top = spot.top !== undefined ? spot.top + '%' : '';
      bubble.style.bottom = spot.bottom !== undefined ? spot.bottom + '%' : '';
      bubble.classList.add('tail-' + (spot.tail || 'bottom'));
      bubble.style.setProperty('--tail-at', (spot.tailAt !== undefined ? spot.tailAt : 20) + '%');
    }

    // 무대 위 인물 머리 위에 기본 자리 정하기
    function defaultSpotFor(holder) {
      var x = parseFloat(holder.style.left) || 50;
      var bottom = parseFloat(holder.style.bottom) || 0;
      var height = parseFloat(holder.style.height) || 60;
      var headTop = 100 - bottom - height;
      var left = Math.max(2, Math.min(64, x - 17));
      return { left: left, top: Math.max(3, headTop - 22), width: 34, tail: 'bottom', tailAt: ((x - left) / 34) * 100 };
    }

    function clearBubble() {
      stage.layers.talk.querySelectorAll('.bubble').forEach(function (b) { b.remove(); });
      dock.querySelectorAll('.bubble').forEach(function (b) { b.remove(); });
      Object.keys(stage.characters).forEach(function (id) {
        stage.characters[id].classList.remove('is-speaking');
      });
    }

    // 대사 한 줄을 화면에 놓습니다. 돌려주는 값: 말풍선, 말하는 인물 그림
    function present(step) {
      clearBubble();
      var who = step.who;
      var name = speakerName(who);
      var bubble = buildBubble(name);
      var onStage = stage.characters[who];
      var speaker = null;

      if (onStage) {
        if (step.face) stage.setFace(who, step.face);
        speaker = onStage.portrait;
        onStage.classList.add('is-speaking');
        hideGuide();
      } else if (who === guideId) {
        speaker = showGuide(step.face);
      } else {
        hideGuide();
      }

      if (stage.mode === 'narrow') {
        // 휴대폰 세로: 아래 칸
        bubble.classList.add('bubble-dock');
        var avatar = showDockAvatar(who, step.face);
        if (who === guideId && guideBox) guideBox.hidden = true;
        if (!onStage && avatar) speaker = avatar;
        dock.appendChild(bubble);
        dock.hidden = false;
      } else {
        if (dockAvatar) { dockAvatar.remove(); dockAvatar = null; dockAvatarWho = null; }
        dock.hidden = true;
        var spot = step.bubble || (onStage ? defaultSpotFor(onStage) : GUIDE_BUBBLE);
        if (!name) bubble.classList.add('bubble-narration');
        placeBubble(bubble, spot);
        stage.layers.talk.appendChild(bubble);
      }
      return { bubble: bubble, speaker: speaker };
    }

    // 타이핑 효과
    function typeText(node, text, speaker, onDone) {
      var letters = Array.from(text);
      var shown = 0;
      node.textContent = '';
      if (speaker) speaker.startTalking();
      var timer = setInterval(function () {
        shown += 1;
        node.textContent = letters.slice(0, shown).join('');
        if (shown >= letters.length) finish();
      }, TYPE_SPEED);
      var finished = false;
      function finish() {
        if (finished) return;
        finished = true;
        clearInterval(timer);
        node.textContent = text;
        if (speaker) speaker.stopTalking();
        onDone();
      }
      return finish;
    }

    /* ---------- 누르기로 넘기기 ---------- */
    // 말풍선(또는 휴대폰 아래 대화 칸)을 누를 때만 넘어갑니다. 선택지 버튼은 제외.
    function isAdvanceTarget(target) {
      if (!target.closest) return false;
      if (target.closest('.bubble-choices')) return false;
      return !!target.closest('.bubble, .dock');
    }

    root.addEventListener('click', function (event) {
      if (!waiting || !isAdvanceTarget(event.target)) return;
      waiting();
    });
    document.addEventListener('keydown', function (event) {
      if (!waiting || document.querySelector('.modal-backdrop')) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        waiting();
      }
    });

    /* ---------- 대사 ---------- */
    function say(step) {
      return new Promise(function (resolve) {
        var shown = present(step);
        current = { step: step, bubble: shown.bubble };
        var typingDone = false;
        var complete = typeText(shown.bubble.textNode, step.text, shown.speaker, function () {
          typingDone = true;
          shown.bubble.classList.add('is-done');
        });
        history.push({ name: speakerName(step.who), text: step.text, time: step.time || '' });
        var advance = function () {
          if (!typingDone) { complete(); return; }
          waiting = null;
          window.CSI.sound.play('click');
          resolve();
        };
        // 이 대사를 시작하게 한 누르기가 바로 넘기기로 처리되지 않도록 한 박자 늦게 받습니다.
        setTimeout(function () { waiting = advance; }, 0);
      });
    }

    // 선택지 질문. 고른 선택지를 돌려줍니다.
    function ask(step) {
      return new Promise(function (resolve) {
        var shown = present(step);
        current = { step: step, bubble: shown.bubble };
        shown.bubble.classList.add('bubble-question');
        typeText(shown.bubble.textNode, step.text, shown.speaker, function () {
          step.options.forEach(function (option, index) {
            var label = String.fromCharCode(9312 + index) + ' ' + option.text; // ① ② ③
            var btn = ui.button(label, 'btn-choice', function () {
              history.push({ name: '나의 선택', text: option.text });
              resolve(option);
            });
            shown.bubble.choicesNode.appendChild(btn);
          });
          var first = shown.bubble.choicesNode.querySelector('button');
          if (first) first.focus({ preventScroll: true });
        });
        history.push({ name: speakerName(step.who), text: step.text });
      });
    }

    /*
     * 여러 개를 고르는 질문 (체크박스). [선택 완료]를 누르면 고른 선택지 목록을 돌려줍니다.
     * step.options 는 화면에 보일 순서 그대로 옵니다. (섞기는 부르는 쪽에서)
     */
    function askMany(step) {
      return new Promise(function (resolve) {
        var shown = present(step);
        current = { step: step, bubble: shown.bubble };
        shown.bubble.classList.add('bubble-question', 'bubble-multi');
        typeText(shown.bubble.textNode, step.text, shown.speaker, function () {
          var boxes = [];
          step.options.forEach(function (option) {
            var row = ui.el('label', 'choice-check');
            var box = document.createElement('input');
            box.type = 'checkbox';
            box.option = option;
            row.appendChild(box);
            row.appendChild(ui.el('span', null, option.text));
            shown.bubble.choicesNode.appendChild(row);
            boxes.push(box);
          });
          var submit = ui.button(step.submitLabel || '선택 완료', 'btn-primary btn-small choice-submit', function () {
            var picked = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.option; });
            if (!picked.length) {
              submit.textContent = '하나 이상 골라 주세요';
              setTimeout(function () { submit.textContent = step.submitLabel || '선택 완료'; }, 1400);
              return;
            }
            history.push({ name: '나의 선택', text: picked.map(function (o) { return o.text; }).join(' / ') });
            resolve(picked);
          });
          shown.bubble.choicesNode.appendChild(submit);
          if (boxes[0]) boxes[0].focus({ preventScroll: true });
        });
        history.push({ name: speakerName(step.who), text: step.text });
      });
    }

    function clear() {
      waiting = null;
      clearBubble();
      hideGuide();
      if (dockAvatar) { dockAvatar.remove(); dockAvatar = null; dockAvatarWho = null; }
      dock.hidden = true;
      current = null;
    }

    // 화면 크기가 바뀌면 지금 대사를 새 자리에 다시 놓습니다. (타이핑은 완성된 상태로)
    function relayout() {
      if (!current) return;
      var step = current.step;
      var old = current.bubble;
      var choices = Array.from(old.choicesNode.children);
      var doneText = old.textNode.textContent;
      var shown = present(step);
      shown.bubble.textNode.textContent = doneText;
      if (old.classList.contains('is-done')) shown.bubble.classList.add('is-done');
      if (old.classList.contains('bubble-question')) shown.bubble.classList.add('bubble-question');
      if (old.classList.contains('bubble-multi')) shown.bubble.classList.add('bubble-multi');
      choices.forEach(function (c) { shown.bubble.choicesNode.appendChild(c); });
      current.bubble = shown.bubble;
    }

    function showHistory() {
      var list = ui.el('ol', 'history-list');
      if (!history.length) list.appendChild(ui.el('li', null, '아직 대사가 없습니다.'));
      history.forEach(function (line) {
        var item = ui.el('li');
        if (line.name) item.appendChild(ui.el('strong', null, line.name));
        item.appendChild(ui.el('span', null, line.text));
        list.appendChild(item);
      });
      ui.modal('지난 대사', list, '닫기');
      list.scrollTop = list.scrollHeight;
    }

    return { say: say, ask: ask, askMany: askMany, clear: clear, relayout: relayout, showHistory: showHistory, history: history };
  }

  return { create: create };
})();
