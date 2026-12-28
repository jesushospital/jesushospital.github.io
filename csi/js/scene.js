/*
 * 장면 무대
 * 화면을 여러 층(레이어)으로 나눠 그립니다.
 *   1층 배경 그림 / 2층 물품 / 3층 인물 / 4층 클릭 영역
 *   (무대 위) 말풍선 층, 확대 그림 층, 효과 층
 * 위치는 모두 무대 크기 기준 % 라서 화면 크기가 달라도 같은 자리에 있습니다.
 */
window.CSI = window.CSI || {};

window.CSI.scene = (function () {
  var ui = window.CSI.ui;

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function createStage(parent, options) {
    options = options || {};
    var aspect = options.aspect || 16 / 9;

    // 무대를 담는 칸. 무대는 이 칸 안에서 비율을 지키며 가장 크게 그려집니다.
    var wrap = ui.el('div', 'stage-wrap');
    var stage = ui.el('div', 'stage');

    var bgLayer = ui.el('div', 'layer layer-bg');
    var bgImg = document.createElement('img');
    bgImg.className = 'stage-bg';
    bgImg.alt = '';
    bgImg.draggable = false;
    bgLayer.appendChild(bgImg);
    var bgMissing = ui.el('div', 'stage-bg-missing', '배경 그림을 불러오지 못했습니다');
    bgMissing.hidden = true;
    bgLayer.appendChild(bgMissing);

    var propLayer = ui.el('div', 'layer layer-props');
    var charLayer = ui.el('div', 'layer layer-chars');
    var hotspotLayer = ui.el('div', 'layer layer-hotspots');
    var tintLayer = ui.el('div', 'layer layer-tint');

    stage.appendChild(bgLayer);
    stage.appendChild(propLayer);
    stage.appendChild(charLayer);
    stage.appendChild(tintLayer);
    stage.appendChild(hotspotLayer);

    // 무대 위에 겹치는 층들 (무대와 같은 크기로 맞춥니다)
    var closeupLayer = ui.el('div', 'layer-closeup');
    closeupLayer.hidden = true;
    var talkLayer = ui.el('div', 'layer-talk');
    var bannerLayer = ui.el('div', 'layer-banner');
    var fxLayer = ui.el('div', 'layer-fx');

    wrap.appendChild(stage);
    wrap.appendChild(closeupLayer);
    wrap.appendChild(bannerLayer);
    wrap.appendChild(talkLayer);
    wrap.appendChild(fxLayer);
    parent.appendChild(wrap);

    var api = {
      wrap: wrap,
      stage: stage,
      layers: { bg: bgLayer, props: propLayer, chars: charLayer, hotspots: hotspotLayer, closeup: closeupLayer, talk: talkLayer, fx: fxLayer },
      characters: {},
      mode: 'wide',
      onLayout: null
    };

    /* ---------- 크기 맞추기 ---------- */
    // 휴대폰 세로 화면(좁은 화면): 말풍선을 무대 아래 칸에 보여 줍니다. CSS 의 같은 기준(760px)과 맞춥니다.
    var narrowQuery = window.matchMedia('(max-width: 760px)');
    wrap.style.setProperty('--aspect', String(aspect));

    function fit() {
      var w = wrap.clientWidth;
      var h = wrap.clientHeight;
      if (!w || !h) return;
      var sw = Math.min(w, h * aspect);
      var sh = sw / aspect;
      var left = (w - sw) / 2;
      var top = (h - sh) / 2;
      [stage, talkLayer, bannerLayer].forEach(function (node) {
        node.style.width = sw + 'px';
        node.style.height = sh + 'px';
        node.style.left = left + 'px';
        node.style.top = top + 'px';
      });
      stage.style.setProperty('--stage-h', sh + 'px');
      talkLayer.style.setProperty('--stage-h', sh + 'px');
      var mode = narrowQuery.matches ? 'narrow' : 'wide';
      if (mode !== api.mode) {
        api.mode = mode;
        wrap.dataset.mode = mode;
      }
      if (api.onLayout) api.onLayout(api);
    }
    api.fit = fit;
    if (window.ResizeObserver) {
      new ResizeObserver(fit).observe(wrap);
    }
    window.addEventListener('resize', fit);
    wrap.dataset.mode = api.mode;

    /* ---------- 배경 ---------- */
    api.setBackground = function (src) {
      bgMissing.hidden = true;
      bgImg.hidden = false;
      bgImg.onerror = function () {
        bgImg.hidden = true;
        bgMissing.hidden = false;
      };
      bgImg.src = src;
    };

    /* ---------- 인물 ---------- */
    // place: { x: 가운데 %, bottom: 발 위치 %, height: 키 % }
    api.showCharacter = function (id, place, face) {
      var holder = api.characters[id];
      if (!holder) {
        holder = ui.el('div', 'stage-char');
        holder.dataset.who = id;
        var box = ui.portrait(id, face);
        holder.appendChild(box);
        holder.portrait = box;
        charLayer.appendChild(holder);
        api.characters[id] = holder;
        box.startBlinking();
      } else if (face) {
        holder.portrait.setExpression(face);
      }
      holder.style.left = place.x + '%';
      holder.style.bottom = (place.bottom || 0) + '%';
      holder.style.height = place.height + '%';
      holder.classList.remove('stage-char-leave');
      holder.classList.add('stage-char-enter');
      return holder;
    };

    api.setFace = function (id, face) {
      var holder = api.characters[id];
      if (holder && face) holder.portrait.setExpression(face);
    };

    api.hideCharacter = function (id) {
      var holder = api.characters[id];
      if (!holder) return;
      holder.portrait.stopBlinking();
      holder.portrait.stopTalking();
      holder.remove();
      delete api.characters[id];
    };

    api.clearCharacters = function () {
      Object.keys(api.characters).forEach(api.hideCharacter);
    };

    api.portraitOf = function (id) {
      var holder = api.characters[id];
      return holder ? holder.portrait : null;
    };

    /* ---------- 확대 그림 ---------- */
    /*
     * crop: 확대 그림 파일이 아직 없을 때 대신 보여 줄 배경의 한 부분 (배경 기준 %)
     *   { x, y, w, h }  →  그 부분을 잘라 크게 보여 줍니다.
     * 그림 파일을 넣으면 자동으로 그 그림이 나옵니다.
     */
    function showBackgroundCrop(figure, crop, before) {
      var source = new Image();
      source.onload = function () {
        var sx = source.naturalWidth * crop.x / 100;
        var sy = source.naturalHeight * crop.y / 100;
        var sw = source.naturalWidth * crop.w / 100;
        var sh = source.naturalHeight * crop.h / 100;
        var canvas = document.createElement('canvas');
        canvas.className = 'closeup-crop';
        canvas.width = Math.round(sw * 2);
        canvas.height = Math.round(sh * 2);
        var ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        figure.insertBefore(canvas, before);
        figure.insertBefore(ui.el('small', 'closeup-temp', '임시 화면: 병실 그림을 확대해 보여 주고 있습니다'), before);
      };
      source.onerror = function () { showMissing(figure, crop.src, before); };
      source.src = crop.src;
    }

    function showMissing(figure, src, before) {
      figure.classList.add('closeup-missing');
      figure.insertBefore(ui.el('span', null, '확대 그림 준비 중'), before);
      figure.insertBefore(ui.el('code', null, src), before);
    }

    /*
     * options.over: true 이면 지금 떠 있는 확대 화면(예: 투약 카트) 위를 서서히 어둡게 하고 그 위에 띄웁니다.
     *               closeCloseup 을 부르면 덮은 그림만 닫히고 아래 화면은 그대로 남습니다.
     */
    var overlay = null;

    api.openCloseup = function (src, alt, crop, options) {
      var over = options && options.over && !closeupLayer.hidden;
      var holder = closeupLayer;
      if (over) {
        if (overlay) overlay.remove();
        overlay = ui.el('div', 'closeup-overlay');
        closeupLayer.appendChild(overlay);
        holder = overlay;
      } else {
        overlay = null;
        closeupLayer.replaceChildren();
      }
      var figure = ui.el('figure', 'closeup-figure');
      var caption = alt ? ui.el('figcaption', 'closeup-caption', alt) : null;
      var img = document.createElement('img');
      img.alt = alt || '';
      img.draggable = false;
      img.onerror = function () {
        img.remove();
        if (crop) showBackgroundCrop(figure, crop, caption);
        else showMissing(figure, src, caption);
      };
      img.src = src;
      figure.appendChild(img);
      if (caption) figure.appendChild(caption);
      holder.appendChild(figure);
      closeupLayer.hidden = false;
      wrap.classList.add('is-closeup');
      return wait(over ? 650 : 450);
    };

    // 확대 칸에 직접 만든 화면(예: 투약 카트 조사 화면)을 띄웁니다.
    // animate 가 false 이면 확대 효과 없이 바로 보여 줍니다. (그림 바꾸기, 다시 돌아오기)
    api.showCloseupNode = function (node, animate) {
      overlay = null;
      if (!animate) node.style.animation = 'none';
      closeupLayer.replaceChildren(node);
      closeupLayer.hidden = false;
      wrap.classList.remove('closeup-leaving');
      wrap.classList.add('is-closeup');
      return wait(animate ? 450 : 0);
    };

    api.isShowingCloseup = function (node) {
      return !closeupLayer.hidden && node.parentNode === closeupLayer && !wrap.classList.contains('closeup-leaving');
    };

    api.closeCloseup = function () {
      if (overlay) {
        // 덮어 띄운 그림만 닫기
        var closing = overlay;
        overlay = null;
        closing.classList.add('is-leaving');
        return wait(350).then(function () { closing.remove(); });
      }
      wrap.classList.add('closeup-leaving');
      return wait(350).then(function () {
        closeupLayer.hidden = true;
        closeupLayer.replaceChildren();
        wrap.classList.remove('is-closeup', 'closeup-leaving');
      });
    };

    /* ---------- 과거 회상 ---------- */
    function flash() {
      var white = ui.el('div', 'fx-flash');
      fxLayer.appendChild(white);
      setTimeout(function () { white.remove(); }, 900);
      return wait(420);
    }

    function setBanner(label, time) {
      bannerLayer.replaceChildren();
      var banner = ui.el('div', 'flashback-banner');
      banner.appendChild(ui.el('strong', null, label || 'FLASHBACK'));
      if (time) banner.appendChild(ui.el('span', null, time));
      bannerLayer.appendChild(banner);
    }

    // 화면을 잠시 어둡게 덮습니다. 돌려준 함수를 부르면 다시 밝아집니다.
    function dim() {
      var cover = ui.el('div', 'fx-dim');
      fxLayer.appendChild(cover);
      return wait(550).then(function () {
        return function () {
          cover.classList.add('is-leaving');
          setTimeout(function () { cover.remove(); }, 700);
          return wait(650);
        };
      });
    }

    // 회상 장면 그림 (병실 배경 위에 덮어 보여 줍니다). src 가 없으면 병실 배경을 씁니다.
    var sceneImg = null;
    function setScene(src) {
      if (sceneImg) { sceneImg.remove(); sceneImg = null; }
      wrap.classList.toggle('is-flashback-scene', !!src);
      if (!src) return;
      sceneImg = document.createElement('img');
      sceneImg.className = 'flashback-scene';
      sceneImg.alt = '';
      sceneImg.draggable = false;
      sceneImg.src = src;
      bgLayer.appendChild(sceneImg);
    }

    /*
     * 과거 회상 시작
     * options.image : 회상 장면 그림 (있으면 화면이 서서히 어두워진 뒤 그림이 확대되며 나타납니다)
     * options.label : 배너 글자 (기본 FLASHBACK)
     */
    api.startFlashback = function (time, options) {
      options = options || {};
      window.CSI.sound.play('whoosh');
      if (options.image) {
        return dim().then(function (undim) {
          wrap.classList.add('is-flashback');
          setScene(options.image);
          setBanner(options.label, time);
          return undim();
        }).then(function () { return wait(300); });
      }
      return flash().then(function () {
        wrap.classList.add('is-flashback');
        setBanner(options.label, time);
        return wait(700);
      });
    };

    // 회상 안에서 다른 시간으로 넘어갑니다 (잠시 어두워졌다가 부드럽게 바뀜)
    api.changeFlashback = function (time, options) {
      options = options || {};
      window.CSI.sound.play('whoosh');
      return dim().then(function (undim) {
        api.clearHighlights();
        api.clearCharacters();
        setScene(options.image || null);
        setBanner(options.label, time);
        if (options.cast) {
          Object.keys(options.cast).forEach(function (id) {
            api.showCharacter(id, options.cast[id], options.cast[id].face);
          });
        }
        return undim();
      });
    };

    api.endFlashback = function () {
      window.CSI.sound.play('whoosh');
      return flash().then(function () {
        wrap.classList.remove('is-flashback');
        setScene(null);
        api.clearHighlights();
        bannerLayer.replaceChildren();
        api.clearCharacters();
        return wait(400);
      });
    };

    /* ---------- 부분 강조 (그림의 한 부분을 은은하게 빛나게) ---------- */
    // boxes: [{ x, y, w, h }] 무대 기준 %
    api.highlight = function (boxes) {
      api.clearHighlights();
      (boxes || []).forEach(function (box) {
        var mark = ui.el('div', 'scene-highlight');
        mark.style.left = box.x + '%';
        mark.style.top = box.y + '%';
        mark.style.width = box.w + '%';
        mark.style.height = box.h + '%';
        propLayer.appendChild(mark);
      });
    };

    api.clearHighlights = function () {
      propLayer.querySelectorAll('.scene-highlight').forEach(function (mark) { mark.remove(); });
    };

    /*
     * 장면 위 한 곳을 은은하게 깜빡이고, 플레이어가 누를 때까지 기다립니다. (회상 장면 안에서도 쓸 수 있음)
     * box: { x, y, w, h } 무대 기준 %
     */
    api.pickSpot = function (box, label) {
      return new Promise(function (resolve) {
        var btn = ui.el('button', 'scene-pick');
        btn.type = 'button';
        btn.dataset.id = 'scene-pick';
        btn.style.left = box.x + '%';
        btn.style.top = box.y + '%';
        btn.style.width = box.w + '%';
        btn.style.height = box.h + '%';
        btn.setAttribute('aria-label', label || '조사하기');
        btn.title = label || '';
        btn.addEventListener('click', function (event) {
          event.stopPropagation();
          window.CSI.sound.play('click');
          btn.remove();
          resolve();
        });
        talkLayer.appendChild(btn);
      });
    };

    /* ---------- 증거 발견 연출 ---------- */
    // 화면을 누르거나 잠시 기다리면 끝납니다.
    // card: { image, title, no(예: E01), sub(작은 글씨) }
    api.evidenceFound = function (item) {
      window.CSI.sound.play('found');
      var box = ui.el('div', 'fx-evidence');
      box.setAttribute('role', 'status');
      var card = ui.el('div', 'fx-evidence-card');
      if (item.image) {
        var img = document.createElement('img');
        img.alt = '';
        img.src = item.image;
        img.onerror = function () { img.remove(); };
        card.appendChild(img);
      }
      card.appendChild(ui.el('span', 'fx-evidence-no', item.no));
      card.appendChild(ui.el('strong', null, item.title));
      if (item.sub) card.appendChild(ui.el('span', 'fx-evidence-cat', item.sub));
      box.appendChild(card);
      box.appendChild(ui.el('div', 'fx-stamp', 'EVIDENCE FOUND'));
      box.appendChild(ui.el('p', 'fx-hint', '화면을 누르면 계속합니다'));
      fxLayer.appendChild(box);
      setTimeout(function () { window.CSI.sound.play('stamp'); }, 380);

      return new Promise(function (resolve) {
        var done = false;
        function finish() {
          if (done) return;
          done = true;
          box.classList.add('fx-evidence-leave');
          setTimeout(function () { box.remove(); resolve(); }, 300);
        }
        setTimeout(function () { box.addEventListener('click', finish); }, 600);
        setTimeout(finish, 3200);
      });
    };

    requestAnimationFrame(fit);
    return api;
  }

  return { createStage: createStage, wait: wait };
})();
