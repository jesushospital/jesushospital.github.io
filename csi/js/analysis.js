/*
 * 최종 추리 화면: 핵심 위험요인을 찾아라
 * - 찾은 증거 카드 중 핵심요인 3개를 위 칸에 놓습니다. (누르기 또는 끌어다 놓기, 휴대폰 터치도 됨)
 * - 정답과 설명은 case001.js 의 analysis 에 있습니다.
 * - 틀려도 감점 없이, 틀린 카드만 빠지고 다시 고를 수 있습니다.
 */
window.CSI = window.CSI || {};

window.CSI.analysis = (function () {
  var ui = window.CSI.ui;
  var TYPE_SPEED = 28;

  function draw(screen, game) {
    var data = game.caseData;
    var conf = data.analysis;
    var inv = window.CSI.investigation;
    var state = inv.getState(game);
    var busy = true;

    /* ----- 위쪽 막대 ----- */
    var bar = ui.el('header', 'hud analysis-hud');
    var brand = ui.el('div', 'hud-brand');
    brand.appendChild(ui.el('strong', 'hud-logo', data.title));
    brand.appendChild(ui.el('span', 'hud-case', conf.title));
    bar.appendChild(brand);
    var tools = ui.el('div', 'hud-tools');
    tools.appendChild(ui.button('← 병실로', 'btn-ghost btn-small', function () {
      if (busy) return;
      document.removeEventListener('keydown', onKey);
      game.show('ward');
    }));
    var sound = ui.soundToggle();
    sound.classList.add('btn-small');
    tools.appendChild(sound);
    bar.appendChild(tools);
    screen.appendChild(bar);

    var body = ui.el('div', 'analysis');
    screen.appendChild(body);
    body.appendChild(ui.el('h1', 'analysis-title', conf.title));

    /* ----- 윤선생님 대사 칸 ----- */
    var talk = ui.el('div', 'analysis-talk');
    var face = ui.portrait('yoon', 'neutral', { frame: 'bust', className: 'analysis-face' });
    face.startBlinking();
    talk.appendChild(face);
    var bubble = ui.el('div', 'bubble analysis-bubble');
    bubble.appendChild(ui.el('span', 'bubble-name', window.CSI_CHARACTERS.list.yoon.name));
    var line = ui.el('p', 'bubble-text');
    bubble.appendChild(line);
    var nextBtn = ui.el('button', 'bubble-next', '다음 ▶');
    nextBtn.type = 'button';
    bubble.appendChild(nextBtn);
    talk.appendChild(bubble);
    body.appendChild(talk);

    var waiting = null;
    bubble.addEventListener('click', function () { if (waiting) waiting(); });
    function onKey(event) {
      if (!waiting || document.querySelector('.modal-backdrop')) return;
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); waiting(); }
    }
    document.addEventListener('keydown', onKey);

    // 한 줄 말하기. 다 나오면 [다음]을 기다립니다. stay 가 true 이면 기다리지 않고 글만 남깁니다.
    function say(step, stay) {
      return new Promise(function (resolve) {
        if (step.face) face.setExpression(step.face);
        bubble.classList.remove('is-done');
        var letters = Array.from(step.text);
        var shown = 0;
        line.textContent = '';
        face.startTalking();
        var finished = false;
        var timer = setInterval(function () {
          shown += 1;
          line.textContent = letters.slice(0, shown).join('');
          if (shown >= letters.length) finish();
        }, TYPE_SPEED);
        function finish() {
          if (finished) return;
          finished = true;
          clearInterval(timer);
          line.textContent = step.text;
          face.stopTalking();
          if (stay) { waiting = null; resolve(); return; }
          bubble.classList.add('is-done');
        }
        setTimeout(function () {
          waiting = function () {
            if (!finished) { finish(); return; }
            waiting = null;
            window.CSI.sound.play('click');
            resolve();
          };
        }, 0);
      });
    }

    function sayAll(lines) {
      var i = 0;
      function next() {
        if (i >= lines.length) return Promise.resolve();
        return say(lines[i++]).then(next);
      }
      return next();
    }

    /* ----- 핵심 위험요인 칸 ----- */
    var zone = ui.el('div', 'core-zone');
    zone.appendChild(ui.el('p', 'core-zone-label', '핵심 위험요인 ' + conf.pick + '가지'));
    var slotRow = ui.el('div', 'core-slots');
    zone.appendChild(slotRow);
    body.appendChild(zone);

    var pool = ui.el('div', 'card-pool');
    body.appendChild(pool);

    var help = ui.el('p', 'analysis-help', conf.howTo);
    body.appendChild(help);

    var submit = ui.button('분석 완료', 'btn-primary analysis-submit', function () {
      if (busy || picked.length !== conf.pick) return;
      check();
    });
    body.appendChild(submit);

    // 찾은 증거만 카드로 놓습니다. (아직 못 찾은 인터뷰 증거 등은 빠짐)
    var cards = [];
    data.evidence.forEach(function (item, index) {
      if (state.found.indexOf(item.id) === -1) return;
      cards.push(makeCard(item, index));
    });
    var picked = [];   // 칸에 놓인 카드 (놓은 순서)
    var locked = [];   // 정답으로 확인되어 고정된 카드

    function makeCard(item, index) {
      var card = ui.el('button', 'risk-card');
      card.type = 'button';
      card.dataset.id = item.id;
      var thumb = ui.el('span', 'risk-thumb');
      if (item.image) {
        var img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.src = item.image;
        img.onerror = function () { img.remove(); thumb.textContent = '🔍'; };
        thumb.appendChild(img);
      } else {
        thumb.textContent = '🔍';
      }
      card.appendChild(thumb);
      var text = ui.el('span', 'risk-text');
      text.appendChild(ui.el('span', 'risk-no', inv.evidenceNo(index)));
      text.appendChild(ui.el('strong', null, item.title));
      card.cat = ui.el('span', 'risk-cat', '');
      text.appendChild(card.cat);
      card.appendChild(text);
      card.item = item;
      enableDrag(card);
      return card;
    }

    function render() {
      slotRow.replaceChildren();
      for (var i = 0; i < conf.pick; i++) {
        var slot = ui.el('div', 'core-slot');
        if (picked[i]) {
          slot.classList.add('is-filled');
          slot.appendChild(picked[i]);
          picked[i].classList.toggle('is-locked', locked.indexOf(picked[i]) !== -1);
        } else {
          slot.appendChild(ui.el('span', 'core-slot-empty', (i + 1) + ''));
        }
        slotRow.appendChild(slot);
      }
      pool.replaceChildren();
      cards.forEach(function (card) {
        if (picked.indexOf(card) === -1) pool.appendChild(card);
      });
      submit.disabled = picked.length !== conf.pick;
      submit.textContent = picked.length === conf.pick ? '분석 완료' : '분석 완료 (' + picked.length + ' / ' + conf.pick + ')';
    }

    function toggle(card) {
      if (busy || locked.indexOf(card) !== -1) return;
      var at = picked.indexOf(card);
      if (at !== -1) {
        picked.splice(at, 1);
        window.CSI.sound.play('click');
      } else if (picked.length < conf.pick) {
        picked.push(card);
        window.CSI.sound.play('click');
      } else {
        // 칸이 다 찼으면 잠깐 흔들어 알려 줍니다.
        zone.classList.remove('is-full');
        void zone.offsetWidth;
        zone.classList.add('is-full');
        return;
      }
      render();
    }

    /*
     * 끌어다 놓기 (마우스와 터치 모두 pointer 이벤트로 처리)
     * 조금만 움직이면 누르기로, 많이 움직이면 끌기로 봅니다.
     */
    function enableDrag(card) {
      var start = null;
      var ghost = null;
      card.addEventListener('pointerdown', function (event) {
        if (busy || event.button > 0) return;
        start = { x: event.clientX, y: event.clientY, id: event.pointerId };
        card.setPointerCapture(event.pointerId);
      });
      card.addEventListener('pointermove', function (event) {
        if (!start || event.pointerId !== start.id) return;
        var dx = event.clientX - start.x;
        var dy = event.clientY - start.y;
        if (!ghost && Math.abs(dx) + Math.abs(dy) > 8) {
          var rect = card.getBoundingClientRect();
          ghost = card.cloneNode(true);
          ghost.classList.add('risk-ghost');
          ghost.style.width = rect.width + 'px';
          ghost.offset = { x: start.x - rect.left, y: start.y - rect.top };
          document.body.appendChild(ghost);
          card.classList.add('is-dragging');
        }
        if (ghost) {
          ghost.style.left = (event.clientX - ghost.offset.x) + 'px';
          ghost.style.top = (event.clientY - ghost.offset.y) + 'px';
          zone.classList.toggle('is-over', isOver(zone, event));
        }
      });
      function end(event, cancelled) {
        if (!start) return;
        var wasDrag = !!ghost;
        if (ghost) { ghost.remove(); ghost = null; }
        card.classList.remove('is-dragging');
        zone.classList.remove('is-over');
        start = null;
        if (cancelled) return;
        if (!wasDrag) { toggle(card); return; }
        var inZone = isOver(zone, event);
        var inSlot = picked.indexOf(card) !== -1;
        if (inZone !== inSlot) toggle(card); // 칸으로 넣거나, 칸에서 밖으로 빼기
      }
      card.addEventListener('pointerup', function (event) { end(event, false); });
      card.addEventListener('pointercancel', function (event) { end(event, true); });
      // 키보드(Enter/Space)로 누를 때
      card.addEventListener('click', function (event) {
        if (event.detail === 0) toggle(card);
      });
    }

    function isOver(node, event) {
      var r = node.getBoundingClientRect();
      return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
    }

    /* ----- 정답 확인 ----- */
    function check() {
      busy = true;
      screen.classList.add('is-busy');
      var wrong = picked.filter(function (card) { return conf.core.indexOf(card.item.id) === -1; });
      if (!wrong.length) {
        window.CSI.sound.play('found');
        locked = picked.slice();
        render();
        return sayAll(conf.success).then(function () { return solved(false); });
      }
      wrong.forEach(function (card) { card.classList.add('is-wrong'); });
      var lines = wrong.map(function (card) {
        var text = (conf.wrongReplies[card.item.id] || conf.wrongDefault).replace('{title}', card.item.title);
        return { face: 'thinking', text: text };
      });
      return sayAll(lines).then(function () {
        wrong.forEach(function (card) { card.classList.remove('is-wrong'); });
        picked = picked.filter(function (card) { return wrong.indexOf(card) === -1; });
        locked = picked.slice(); // 맞게 고른 카드는 그대로 둡니다.
        render();
        return say({ face: 'neutral', text: conf.retry }, true);
      }).then(function () {
        busy = false;
        screen.classList.remove('is-busy');
      });
    }

    // 다 맞히면: 분류를 공개하고 다음 단계 버튼
    // replay: 다시 들어왔을 때 (마지막 대사를 기다림 없이 다시 보여 줌)
    function solved(replay) {
      state.solved = true;
      cards.forEach(function (card) {
        card.cat.textContent = card.item.category || '';
        card.classList.add('group-' + (card.item.group || 'potential'));
      });
      screen.classList.add('is-solved');
      help.textContent = '각 카드의 분류가 공개되었습니다. 증거 수첩에서도 확인할 수 있어요.';
      submit.remove();
      body.appendChild(ui.button('다음: 사건 재구성 ▶', 'btn-primary analysis-submit', function () {
        document.removeEventListener('keydown', onKey);
        game.show('reconstruct');
      }));
      busy = false;
      screen.classList.remove('is-busy');
      var last = conf.success[conf.success.length - 1];
      if (replay) return say(last, true);
      line.textContent = last.text;
      return Promise.resolve();
    }

    render();

    // 이미 풀었으면 결과 상태로 바로 보여 줍니다.
    if (state.solved) {
      picked = cards.filter(function (card) { return conf.core.indexOf(card.item.id) !== -1; });
      locked = picked.slice();
      render();
      solved(true);
      return;
    }

    screen.classList.add('is-busy');
    window.CSI.scene.wait(500).then(function () {
      return sayAll(conf.intro);
    }).then(function () {
      busy = false;
      screen.classList.remove('is-busy');
      return say(conf.intro[conf.intro.length - 1], true);
    });
  }

  window.CSI.game.register('analysis', draw);

  return { draw: draw };
})();
