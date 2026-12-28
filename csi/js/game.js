/*
 * 게임 진행
 * 지금 어느 화면(타이틀, 사건 접수, 현장 조사 ...)인지 기억하고 화면을 바꿉니다.
 * 화면에 쓰는 글은 js/data/case001.js 에서 가져옵니다.
 */
window.CSI = window.CSI || {};

/* ---------- 화면 조각을 만드는 도구 ---------- */
window.CSI.ui = (function () {
  // 태그 하나를 만듭니다. 글자는 textContent로 넣어서 안전합니다.
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function button(label, className, onClick) {
    var node = el('button', 'btn ' + (className || ''), label);
    node.type = 'button';
    node.addEventListener('click', function () {
      window.CSI.sound.play('click');
      onClick();
    });
    return node;
  }

  // 그림 파일을 미리 불러 봅니다. 있으면 onOk, 없으면 onFail.
  // 한 번 확인한 파일은 기억해 두어 다시 확인하지 않습니다.
  var imageCache = {};
  function tryImage(src, onOk, onFail) {
    var known = imageCache[src];
    if (known === true) { onOk(src); return; }
    if (known === false) { if (onFail) onFail(); return; }
    var probe = new Image();
    probe.onload = function () { imageCache[src] = true; onOk(src); };
    probe.onerror = function () { imageCache[src] = false; if (onFail) onFail(); };
    probe.src = src;
  }

  function motionSettings(character) {
    var base = window.CSI_CHARACTERS.motion || {};
    var own = (character && character.motion) || {};
    var result = {};
    Object.keys(base).forEach(function (key) { result[key] = base[key]; });
    Object.keys(own).forEach(function (key) { result[key] = own[key]; });
    return result;
  }

  // 'assets/characters/lee/worried.png' + '_talk' → 'assets/characters/lee/worried_talk.png'
  function withSuffix(src, suffix) {
    return src.replace(/(\.[a-z0-9]+)$/i, suffix + '$1');
  }

  /*
   * 인물 그림
   *   portrait('park', 'worried', { className: '...', frame: 'bust' })
   * 돌려받은 상자에 setExpression('surprised') 를 부르면 표정이 바뀝니다.
   * 상자 크기는 그 사람 그림 크기(characters.js 의 imageSize) 비율로 고정되어,
   * 표정이 바뀌어도 인물의 크기와 위치가 그대로입니다.
   * frame: 'bust' 를 주면 characters.js 의 frames.bust 부분(상반신)만 보여 줍니다.
   */
  function portrait(id, expression, options) {
    var data = window.CSI_CHARACTERS;
    var character = data.list[id];
    options = options || {};

    var box = el('div', 'portrait ' + (options.className || ''));
    box.setAttribute('role', 'img');
    box.setAttribute('aria-label', character ? character.name : id);

    var img = document.createElement('img');
    img.className = 'portrait-img';
    img.alt = '';
    img.draggable = false;
    box.appendChild(img);

    var size = (character && character.imageSize) || { width: 240, height: 440 };
    var frame = options.frame && character && character.frames && character.frames[options.frame];
    if (frame) {
      // 상자 = 보여 줄 부분의 비율. 그림은 그 부분이 상자에 꼭 맞게 키우고 옮깁니다.
      box.classList.add('portrait-framed');
      box.style.aspectRatio = (size.width * frame.w) + ' / ' + (size.height * frame.h);
      img.style.width = (100 / frame.w * 100) + '%';
      img.style.height = (100 / frame.h * 100) + '%';
      img.style.left = (-frame.x / frame.w * 100) + '%';
      img.style.top = (-frame.y / frame.h * 100) + '%';
    } else {
      box.style.aspectRatio = size.width + ' / ' + size.height;
    }

    var current = null;
    var token = 0;

    function showName() {
      box.classList.add('portrait-missing');
      box.style.backgroundImage = 'none';
      img.hidden = true;
      if (!box.querySelector('.portrait-fallback')) {
        box.appendChild(el('span', 'portrait-fallback', character ? character.name : id));
      }
    }

    // 표정 그림이 하나도 없을 때: 기준 그림에서 그 사람 부분만 보여 줍니다.
    function showReference(myToken) {
      if (!character || !data.reference || !character.referenceCrop) return showName();
      tryImage(data.reference, function (src) {
        if (myToken !== token) return;
        var crop = character.referenceCrop;
        var rest = 100 - crop.width;
        img.hidden = true;
        box.classList.add('portrait-reference');
        box.style.backgroundImage = 'url("' + src + '")';
        box.style.backgroundSize = (100 / crop.width * 100) + '% auto';
        box.style.backgroundPosition = (rest > 0 ? crop.left / rest * 100 : 0) + '% 0';
      }, function () {
        if (myToken === token) showName();
      });
    }

    function load(face) {
      var myToken = ++token;
      if (!character) return showName();
      var faces = [face, character.defaultExpression].filter(function (f, i, all) {
        return f && character.expressions[f] && all.indexOf(f) === i;
      });

      (function next(i) {
        if (i >= faces.length) return showReference(myToken);
        tryImage(character.folder + character.expressions[faces[i]], function (src) {
          if (myToken !== token) return; // 그 사이 다른 표정을 골랐으면 무시
          box.classList.remove('portrait-reference', 'portrait-missing');
          box.style.backgroundImage = 'none';
          img.hidden = false;
          img.src = src;
          box.dataset.expression = faces[i];
        }, function () {
          next(i + 1);
        });
      })(0);
    }

    box.setExpression = function (face) {
      if (face === current) return;
      box.stopTalking();
      current = face;
      box.dataset.requested = face;
      load(face);
    };

    /* ---------- 모션: 말하기, 눈 깜빡임 ---------- */
    var motion = motionSettings(character);
    var talkTimer = null;
    var blinkTimer = null;
    var shownSrc = function () { return img.getAttribute('src') || ''; };

    // 말하는 동안: '_talk' 그림이 있으면 두 그림을 번갈아, 없으면 살짝 들썩이기만 합니다.
    box.startTalking = function (interval) {
      box.stopTalking();
      var baseSrc = shownSrc();
      if (!baseSrc || img.hidden) return;
      box.classList.add('portrait-talking');
      var myToken = token;
      tryImage(withSuffix(baseSrc, motion.talkSuffix), function (talkSrc) {
        if (myToken !== token || !box.classList.contains('portrait-talking')) return;
        box.classList.add('portrait-has-talk-frame');
        var useTalk = false;
        talkTimer = setInterval(function () {
          useTalk = !useTalk;
          img.src = useTalk ? talkSrc : baseSrc;
        }, interval || motion.talkInterval);
      });
      box._talkBase = baseSrc;
    };

    // 말이 끝나면 기본 자세(지금 표정 그림)로 돌아옵니다.
    box.stopTalking = function () {
      if (talkTimer) clearInterval(talkTimer);
      talkTimer = null;
      box.classList.remove('portrait-talking', 'portrait-has-talk-frame');
      if (box._talkBase && shownSrc() !== box._talkBase) img.src = box._talkBase;
      box._talkBase = null;
    };

    // 눈 깜빡임: '_blink' 그림이 있을 때만 움직입니다.
    box.startBlinking = function () {
      box.stopBlinking();
      function schedule() {
        blinkTimer = setTimeout(function () {
          var baseSrc = shownSrc();
          if (!baseSrc || img.hidden || talkTimer) { schedule(); return; }
          tryImage(withSuffix(baseSrc, motion.blinkSuffix), function (blinkSrc) {
            img.src = blinkSrc;
            setTimeout(function () { if (shownSrc() === blinkSrc) img.src = baseSrc; }, motion.blinkLength);
            schedule();
          }, function () {
            schedule();
          });
        }, motion.blinkEvery * (0.75 + Math.random() * 0.5));
      }
      schedule();
    };

    box.stopBlinking = function () {
      if (blinkTimer) clearTimeout(blinkTimer);
      blinkTimer = null;
    };

    box.setExpression(expression || (character && character.defaultExpression));
    return box;
  }

  // 가운데 팝업 창
  function modal(title, body, closeLabel) {
    var backdrop = el('div', 'modal-backdrop');
    var panel = el('div', 'modal');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', title);

    panel.appendChild(el('h2', 'modal-title', title));
    panel.appendChild(body);

    function close() {
      backdrop.remove();
      document.removeEventListener('keydown', onKey);
    }
    function onKey(event) {
      if (event.key === 'Escape') close();
    }

    var closeButton = button(closeLabel || '닫기', 'btn-primary', close);
    panel.appendChild(closeButton);
    backdrop.appendChild(panel);
    backdrop.addEventListener('click', function (event) {
      if (event.target === backdrop) close();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(backdrop);
    closeButton.focus();
  }

  // 소리 켜기/끄기 버튼
  function soundToggle() {
    var node = el('button', 'btn btn-ghost sound-toggle');
    node.type = 'button';
    function refresh() {
      var muted = window.CSI.sound.isMuted();
      node.textContent = muted ? '🔇 소리 꺼짐' : '🔊 소리 켜짐';
      node.setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
    node.addEventListener('click', function () {
      window.CSI.sound.setMuted(!window.CSI.sound.isMuted());
      window.CSI.sound.play('click');
      refresh();
    });
    refresh();
    return node;
  }

  return { el: el, button: button, portrait: portrait, modal: modal, soundToggle: soundToggle, tryImage: tryImage };
})();

/* ---------- 화면 전환 ---------- */
window.CSI.game = {
  caseData: null,
  app: null,
  current: null,
  screens: {},

  start: function (caseData, app) {
    this.caseData = caseData;
    this.app = app;
    this.show('title');
  },

  // 화면 이름과 그 화면을 그리는 방법을 등록합니다.
  register: function (name, draw) {
    this.screens[name] = draw;
  },

  // 화면을 바꿉니다. 새 화면은 CSS에서 부드럽게 나타납니다(페이드).
  show: function (name) {
    var draw = this.screens[name] || this.screens.notReady;
    var screen = window.CSI.ui.el('section', 'screen screen-' + name);
    draw(screen, this);
    this.app.replaceChildren(screen);
    this.current = name;
    window.scrollTo(0, 0);
  }
};

/* ---------- SCENE 01. 타이틀 화면 ---------- */
window.CSI.game.register('title', function (screen, game) {
  var ui = window.CSI.ui;
  var data = game.caseData;
  var yoon = window.CSI_CHARACTERS.list.yoon;

  // 병원 복도 느낌의 배경 장식
  screen.appendChild(ui.el('div', 'title-bg'));

  var layout = ui.el('div', 'title-layout');

  var info = ui.el('div', 'title-info');
  info.appendChild(ui.el('p', 'title-eyebrow', 'INFECTION CONTROL CSI'));
  info.appendChild(ui.el('h1', 'title-main', data.title));
  info.appendChild(ui.el('p', 'title-sub', 'CASE ' + data.caseNo + '. ' + data.subtitle));

  // 사건 파일 카드
  var file = ui.el('div', 'case-file');
  file.appendChild(ui.el('span', 'case-file-tab', '사건 파일'));
  file.appendChild(ui.el('p', 'case-file-number', data.caseNumber));
  file.appendChild(ui.el('p', 'case-file-topic', data.topic));
  info.appendChild(file);

  info.appendChild(ui.el('blockquote', 'title-message', data.startMessage));

  var menu = ui.el('div', 'title-menu');
  menu.appendChild(ui.button('사건 조사 시작', 'btn-primary btn-large', function () {
    // 사건 접수 화면을 만들면 'report' 로 바꿉니다. 지금은 바로 병실로 갑니다.
    game.show('ward');
  }));
  menu.appendChild(ui.button('게임 방법', 'btn-secondary', function () {
    var list = ui.el('ol', 'howto-list');
    data.howToPlay.forEach(function (step) {
      var item = ui.el('li');
      item.appendChild(ui.el('strong', null, step.name));
      item.appendChild(ui.el('span', null, step.text));
      list.appendChild(item);
    });
    ui.modal('게임 방법', list, '알겠습니다');
  }));
  menu.appendChild(ui.soundToggle());
  info.appendChild(menu);

  var hero = ui.el('div', 'title-hero');
  hero.appendChild(ui.portrait('yoon', 'neutral', { className: 'portrait-hero' }));
  var badge = ui.el('div', 'name-badge');
  badge.appendChild(ui.el('strong', null, yoon.name));
  badge.appendChild(ui.el('span', null, data.cast.yoon));
  hero.appendChild(badge);

  layout.appendChild(info);
  layout.appendChild(hero);
  screen.appendChild(layout);
});

/* ---------- 아직 만들지 않은 화면 ---------- */
window.CSI.game.register('notReady', function (screen, game) {
  var ui = window.CSI.ui;
  var box = ui.el('div', 'not-ready');
  box.appendChild(ui.el('h2', null, '준비 중인 화면입니다'));
  box.appendChild(ui.el('p', null, '다음 단계(사건 재구성, 사건 종결)는 곧 만들 예정입니다.'));
  box.appendChild(ui.button('병실로 돌아가기', 'btn-secondary', function () {
    game.show('ward');
  }));
  box.appendChild(ui.button('타이틀로 돌아가기', 'btn-ghost', function () {
    game.show('title');
  }));
  screen.appendChild(box);
});
