/*
 * 현장 조사 화면 (4인실 병실)
 * - 배경 위 클릭 영역(조사할 곳)
 * - 대본(case001.js 의 scripts) 실행: 대사, 선택지, 확대 그림, 과거 회상, 증거 등록
 * - 증거 수첩과 조사 진행률
 * - 개발자 모드: 주소 끝에 ?dev=1 을 붙이면 클릭 영역 테두리와 이름, 누른 곳의 좌표가 보입니다.
 */
window.CSI = window.CSI || {};

window.CSI.investigation = (function () {
  var ui = window.CSI.ui;

  function isDevMode() {
    return /[?&]dev=1\b/.test(window.location.search);
  }

  // 게임 진행 상태 (화면을 다시 열어도 유지)
  function getState(game) {
    if (!game.state) game.state = {};
    var s = game.state;
    if (!s.found) s.found = [];        // 찾은 증거 id (찾은 순서)
    if (!s.done) s.done = [];          // 조사를 마친 클릭 영역 id
    if (!s.arrived) s.arrived = false; // 도착 대사를 봤는지
    if (!s.foundTime) s.foundTime = {}; // 증거를 찾은 시각 (증거 id → '오후 2:05')
    if (!s.solved) s.solved = false;   // 최종 추리를 마쳤는지 (마치기 전에는 핵심요인 여부를 보여 주지 않음)
    return s;
  }

  // 증거 번호: E01, E02 ...
  function evidenceNo(index) {
    return 'E' + String(index + 1).padStart(2, '0');
  }

  // 병실 조사로 찾을 수 있는 증거 수 (인터뷰에서 찾는 증거는 빼고 셉니다)
  function wardEvidence(data) {
    return data.evidence.filter(function (item) { return !item.foundIn; });
  }

  function clockText(date) {
    var h = date.getHours();
    var m = String(date.getMinutes()).padStart(2, '0');
    return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + m;
  }

  function buildHud(data, state, handlers) {
    var hud = ui.el('header', 'hud');
    var brand = ui.el('div', 'hud-brand');
    brand.appendChild(ui.el('strong', 'hud-logo', data.title));
    var caseInfo = ui.el('span', 'hud-case');
    caseInfo.appendChild(ui.el('b', null, data.caseNumber));
    caseInfo.appendChild(document.createTextNode(' · ' + data.subtitle));
    brand.appendChild(caseInfo);
    hud.appendChild(brand);

    var progress = ui.el('div', 'hud-progress');
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', String(wardEvidence(data).length));
    var label = ui.el('span', 'hud-progress-label');
    var bar = ui.el('span', 'hud-progress-bar');
    var fill = ui.el('span', 'hud-progress-fill');
    bar.appendChild(fill);
    progress.appendChild(label);
    progress.appendChild(bar);
    hud.appendChild(progress);

    var tools = ui.el('div', 'hud-tools');
    tools.appendChild(ui.button('지난 대사', 'btn-ghost btn-small', handlers.history));
    var noteToggle = ui.button('증거 수첩', 'btn-secondary btn-small notebook-toggle', handlers.toggleNotebook);
    tools.appendChild(noteToggle);
    var sound = ui.soundToggle();
    sound.classList.add('btn-small');
    tools.appendChild(sound);
    hud.appendChild(tools);

    hud.update = function () {
      var targets = wardEvidence(data);
      var n = targets.filter(function (item) { return state.found.indexOf(item.id) !== -1; }).length;
      var total = targets.length;
      label.textContent = '조사 진행률 ' + n + ' / ' + total;
      fill.style.width = (n / total * 100) + '%';
      progress.setAttribute('aria-valuenow', String(n));
      noteToggle.textContent = '증거 수첩 ' + state.found.length + '/' + data.evidence.length;
    };
    hud.update();
    return hud;
  }

  function buildNotebook(data, state) {
    var aside = ui.el('aside', 'notebook');
    aside.setAttribute('aria-label', '증거 수첩');
    var head = ui.el('div', 'notebook-head');
    head.appendChild(ui.el('h2', null, '증거 수첩'));
    var count = ui.el('span', 'notebook-count');
    head.appendChild(count);
    aside.appendChild(head);
    var list = ui.el('ol', 'notebook-list');
    aside.appendChild(list);

    function openDetail(item, index) {
      var body = ui.el('div', 'evidence-detail');
      if (item.image) {
        var img = document.createElement('img');
        img.src = item.image;
        img.alt = item.title;
        img.onerror = function () { img.remove(); };
        body.appendChild(img);
      }
      var dl = ui.el('dl');
      // 분류와 사고 관련성은 핵심요인 여부를 알려 주므로 최종 추리를 마친 뒤에만 보여 줍니다.
      var solved = state.solved;
      [['증거 번호', evidenceNo(index)], ['발견 장소', item.foundAt],
        [item.resultLabel || '관찰 내용', item.result], ['발견 시각', state.foundTime[item.id]],
        ['관련 사건', item.related], ['관련 직원', item.staff],
        ['분류', solved ? item.category : ''], ['사고 관련성', solved ? item.relation : ''],
        ['개선 방향', item.improve]].forEach(function (row) {
        if (!row[1]) return;
        dl.appendChild(ui.el('dt', null, row[0]));
        dl.appendChild(ui.el('dd', null, row[1]));
      });
      body.appendChild(dl);
      ui.modal(item.title, body, '닫기');
    }

    aside.update = function (justFound) {
      list.replaceChildren();
      count.textContent = '발견한 증거 ' + state.found.length + ' / ' + data.evidence.length;
      data.evidence.forEach(function (item, index) {
        var found = state.found.indexOf(item.id) !== -1;
        var li = ui.el('li', 'note-card ' + (found ? 'is-found' : 'is-locked'));
        if (found) {
          var btn = ui.el('button', 'note-card-btn');
          btn.type = 'button';
          var thumb = ui.el('span', 'note-thumb');
          if (item.image) {
            var img = document.createElement('img');
            img.alt = '';
            img.src = item.image;
            img.onerror = function () { img.remove(); thumb.textContent = '🔍'; };
            thumb.appendChild(img);
          }
          btn.appendChild(thumb);
          var text = ui.el('span', 'note-text');
          text.appendChild(ui.el('span', 'note-no', evidenceNo(index)));
          text.appendChild(ui.el('strong', null, item.title));
          text.appendChild(ui.el('span', 'note-cat', state.solved ? item.category : (item.foundAt || '')));
          btn.appendChild(text);
          btn.addEventListener('click', function () {
            window.CSI.sound.play('click');
            openDetail(item, index);
          });
          li.appendChild(btn);
          if (justFound === item.id) li.classList.add('is-new');
        } else {
          li.appendChild(ui.el('span', 'note-lock', '🔒'));
          var lockText = ui.el('span', 'note-text');
          lockText.appendChild(ui.el('span', 'note-no', evidenceNo(index)));
          lockText.appendChild(ui.el('strong', null, '미발견 증거'));
          // 병실이 아닌 곳(인터뷰 등)에서 찾는 증거는 어디서 찾는지 작게 알려 줍니다.
          if (item.lockedHint) lockText.appendChild(ui.el('small', 'note-hint', item.lockedHint));
          li.appendChild(lockText);
        }
        list.appendChild(li);
      });
    };
    aside.update();
    return aside;
  }

  /* ---------- 화면: 현장 조사 ---------- */
  function drawWard(screen, game) {
    var data = game.caseData;
    var ward = data.ward;
    var state = getState(game);
    var dev = isDevMode();
    var busy = false;
    var stage, dialog, hud, notebook;

    if (dev) screen.classList.add('dev-mode');

    hud = buildHud(data, state, {
      history: function () { dialog.showHistory(); },
      toggleNotebook: function () { screen.classList.toggle('notebook-open'); }
    });
    screen.appendChild(hud);

    var play = ui.el('div', 'play');
    var main = ui.el('div', 'play-main');
    play.appendChild(main);
    notebook = buildNotebook(data, state);
    play.appendChild(notebook);
    screen.appendChild(play);

    stage = window.CSI.scene.createStage(main, { aspect: ward.aspect });
    stage.setBackground(ward.background);

    var dock = ui.el('div', 'dock');
    dock.hidden = true;
    main.appendChild(dock);

    var hint = ui.el('p', 'play-hint', '조사할 곳에 마우스를 올리거나 눌러 보세요.');
    main.appendChild(hint);

    // 병실 증거를 모두 찾으면 나오는 [최종 사건 분석] 버튼
    var finishBtn = ui.button('최종 사건 분석 ▶', 'btn-primary play-cta', function () {
      if (busy) return;
      game.show('analysis');
    });
    finishBtn.hidden = true;
    main.appendChild(finishBtn);

    function wardComplete() {
      return wardEvidence(data).every(function (item) { return state.found.indexOf(item.id) !== -1; });
    }

    // 다 찾았으면 안내 대사(처음 한 번)와 버튼을 보여 줍니다.
    function checkComplete() {
      if (!wardComplete()) return Promise.resolve();
      finishBtn.hidden = false;
      if (state.done.indexOf('complete') !== -1 || !ward.complete) return Promise.resolve();
      state.done.push('complete');
      setBusy(true);
      return run(ward.complete).then(function () {
        dialog.clear();
        setBusy(false);
      });
    }

    dialog = window.CSI.dialogue.create({ stage: stage, dock: dock, caseData: data, root: screen, guideId: 'yoon' });
    stage.onLayout = function () {
      dialog.relayout();
      if (inspecting) sizeInspect();
    };

    // 노트 바깥을 누르면 휴대폰 수첩 닫기
    main.addEventListener('click', function () { screen.classList.remove('notebook-open'); });

    /* ----- 클릭 영역 ----- */
    var hotspotButtons = {};
    ward.hotspots.forEach(function (spot) {
      // 누를 수 없는 곳(enabled: false)은 개발자 모드에서만 테두리로 보여 줍니다.
      if (!spot.enabled && !dev) return;
      var btn = ui.el('button', 'hotspot' + (spot.enabled ? '' : ' hotspot-later') +
        (spot.evidence && ward.blinkEvidence ? ' hotspot-evidence' : ''));
      btn.type = 'button';
      btn.style.left = spot.x + '%';
      btn.style.top = spot.y + '%';
      btn.style.width = spot.w + '%';
      btn.style.height = spot.h + '%';
      btn.setAttribute('aria-label', '조사할 수 있는 곳');
      btn.dataset.id = spot.id;
      if (dev) btn.appendChild(ui.el('span', 'hotspot-label', spot.label + (spot.enabled ? '' : ' (준비 중)')));
      if (state.done.indexOf(spot.id) !== -1) btn.classList.add('is-done');
      btn.addEventListener('click', function (event) {
        event.stopPropagation();
        if (busy) return;
        investigate(spot);
      });
      stage.layers.hotspots.appendChild(btn);
      hotspotButtons[spot.id] = btn;
    });

    // 개발자 모드: 무대를 누르면 그 자리의 좌표(%)를 보여 줍니다.
    var readout = null;
    if (dev) {
      readout = ui.el('div', 'dev-readout', '개발자 모드: 무대를 누르면 좌표가 나옵니다');
      main.appendChild(readout);
      // 시험용: 병실 증거를 한 번에 모두 찾은 상태로 만들기
      main.appendChild(ui.button('개발용: 병실 증거 모두 찾기', 'btn-ghost btn-small dev-fill', function () {
        wardEvidence(data).forEach(function (item) {
          if (state.found.indexOf(item.id) === -1) { state.found.push(item.id); state.foundTime[item.id] = clockText(new Date()); }
        });
        game.show('ward');
      }));
      stage.stage.addEventListener('click', function (event) {
        var rect = stage.stage.getBoundingClientRect();
        var x = ((event.clientX - rect.left) / rect.width * 100).toFixed(1);
        var y = ((event.clientY - rect.top) / rect.height * 100).toFixed(1);
        readout.textContent = 'x: ' + x + '%  y: ' + y + '%';
        console.log('[CSI 좌표] x: ' + x + ', y: ' + y);
      });
    }

    function setBusy(value) {
      busy = value;
      screen.classList.toggle('is-busy', value);
      hint.hidden = value;
    }

    /* ----- 증거 등록 ----- */
    function registerEvidence(id) {
      var index = -1;
      data.evidence.forEach(function (item, i) { if (item.id === id) index = i; });
      if (index === -1) return Promise.resolve();
      if (state.found.indexOf(id) !== -1) return Promise.resolve(); // 이미 등록된 증거는 다시 넣지 않음
      state.found.push(id);
      state.foundTime[id] = clockText(new Date());
      var item = data.evidence[index];
      return stage.evidenceFound({ image: item.image, title: item.title, no: evidenceNo(index), sub: item.foundAt || '' }).then(function () {
        notebook.update(id);
        hud.update();
      });
    }

    /* ----- 대본 실행 ----- */
    function run(steps) {
      var i = 0;
      function next() {
        if (i >= steps.length) return Promise.resolve();
        var step = steps[i++];
        return runStep(step).then(next);
      }
      return next();
    }

    function runStep(step) {
      switch (step.do) {
        case 'say':
          // highlight: 대사가 나오는 동안 그림의 한 부분을 은은하게 강조합니다.
          if (step.highlight) stage.highlight(step.highlight);
          return dialog.say(step).then(function () {
            if (step.highlight) stage.clearHighlights();
          });
        case 'sceneChange':
          return changeScene(step);
        case 'choice':
          return askUntilCorrect(step);
        case 'multiChoice':
          return askManyUntilCorrect(step);
        case 'pick':
          // 장면 위 한 곳이 깜빡이고, 플레이어가 누르면 다음으로 넘어갑니다.
          dialog.clear();
          hint.hidden = false;
          hint.textContent = step.hint || '깜빡이는 곳을 눌러 조사해 보세요.';
          return stage.pickSpot(step.spot, step.label).then(function () { hint.hidden = true; });
        case 'face':
          stage.setFace(step.who, step.face);
          return Promise.resolve();
        case 'closeup':
          dialog.clear();
          // 그림 파일이 없으면 병실 배경의 crop 부분을 대신 확대합니다.
          return stage.openCloseup(step.image, step.alt,
            step.crop ? Object.assign({ src: ward.background }, step.crop) : null,
            { over: step.over });
        case 'closeupEnd':
          dialog.clear();
          return stage.closeCloseup();
        case 'evidence':
          dialog.clear();
          return registerEvidence(step.id);
        case 'flashback':
          return playFlashback(step);
        case 'sound':
          window.CSI.sound.play(step.name);
          return Promise.resolve();
        case 'wait':
          return window.CSI.scene.wait(step.ms || 500);
        default:
          console.warn('[CSI] 모르는 대본 단계:', step);
          return Promise.resolve();
      }
    }

    function askUntilCorrect(step) {
      return dialog.ask(step).then(function (option) {
        if (option.correct) {
          window.CSI.sound.play('found');
          return;
        }
        var reply = option.reply || { text: '다시 한번 살펴볼까요?' };
        return dialog.say({ do: 'say', who: step.who, face: reply.face || step.face, text: reply.text })
          .then(function () { return askUntilCorrect(step); });
      });
    }

    /*
     * 여러 개 고르기 질문. 정답을 모두, 정답만 고를 때까지 다시 묻습니다. (틀려도 감점 없음)
     * shuffle: true 이면 물을 때마다 선택지 순서를 섞습니다. 정답은 선택지마다 붙은 correct 로 판정하므로 순서와 상관없습니다.
     */
    function shuffled(list) {
      var copy = list.slice();
      for (var i = copy.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = copy[i]; copy[i] = copy[j]; copy[j] = t;
      }
      return copy;
    }

    function askManyUntilCorrect(step) {
      var shownStep = Object.assign({}, step, { options: step.shuffle ? shuffled(step.options) : step.options });
      return dialog.askMany(shownStep).then(function (picked) {
        var wrong = picked.filter(function (o) { return !o.correct; });
        var correctCount = step.options.filter(function (o) { return o.correct; }).length;
        var rightCount = picked.length - wrong.length;
        if (!wrong.length && rightCount === correctCount) {
          window.CSI.sound.play('found');
          return;
        }
        var replies = wrong.map(function (o) { return o.reply || { text: '「' + o.text + '」은(는) 위험요인이 아닙니다.' }; });
        if (!wrong.length) replies.push(step.missing || { text: '좋습니다. 하지만 아직 찾지 못한 위험요인이 있습니다. 다시 살펴볼까요?' });
        var i = 0;
        function next() {
          if (i >= replies.length) return askManyUntilCorrect(step);
          var reply = replies[i++];
          return dialog.say({ do: 'say', who: step.who, face: reply.face || 'thinking', text: reply.text, bubble: step.bubble }).then(next);
        }
        return next();
      });
    }

    // 그림 파일이 있는지 확인합니다. 있으면 그 주소, 없으면 null
    function findImage(src) {
      return new Promise(function (resolve) {
        if (!src) { resolve(null); return; }
        ui.tryImage(src, function () { resolve(src); }, function () { resolve(null); });
      });
    }

    /*
     * 회상 안에서 다른 시간으로 넘어가기
     *   image   : 그 시간의 장면 그림. 파일이 아직 없으면 ifMissing 을 씁니다.
     *   ifMissing.cast : 그림이 없을 때 병실 배경 위에 세울 인물
     */
    function changeScene(step) {
      dialog.clear();
      return findImage(step.image).then(function (src) {
        var cast = src ? step.cast : ((step.ifMissing && step.ifMissing.cast) || step.cast);
        return stage.changeFlashback(step.time, { label: step.label, image: src, cast: cast });
      });
    }

    // image 가 아직 없으면 ifMissing.cast 의 인물을 병실 배경 위에 세워 보여 줍니다.
    function playFlashback(step) {
      dialog.clear();
      var cast = step.cast;
      return findImage(step.image).then(function (src) {
        if (!src && step.ifMissing && step.ifMissing.cast) cast = step.ifMissing.cast;
        return stage.startFlashback(step.time, { label: step.label, image: src });
      }).then(function () {
        Object.keys(cast || {}).forEach(function (id) {
          var place = cast[id];
          stage.showCharacter(id, place, place.face);
        });
        return window.CSI.scene.wait(500);
      }).then(function () {
        return run(step.steps || []);
      }).then(function () {
        dialog.clear();
        return stage.endFlashback();
      });
    }

    /* ----- 물건 조사 화면 (예: 투약 카트) -----
     * 병실을 어둡게 하고 물건 그림을 크게 띄운 뒤, 그림 안의 여러 곳을 눌러 조사합니다.
     * 그림 안 클릭 영역은 그림 기준 % 라서 화면 크기가 바뀌어도 같은 자리에 있습니다.
     * 내용은 case001.js 의 inspects 에 있습니다.
     */
    var inspecting = null;
    var defaultHint = hint.textContent;

    function spotKey(inspectId, spotId) { return inspectId + '/' + spotId; }

    function inspectEvidenceDone(inspectId) {
      var insp = data.inspects[inspectId];
      return Object.keys(insp.views).every(function (name) {
        return insp.views[name].spots.every(function (s) {
          return !s.evidence || state.done.indexOf(spotKey(inspectId, s.id)) !== -1;
        });
      });
    }

    function markDone(key) {
      if (state.done.indexOf(key) === -1) state.done.push(key);
      // 병실의 클릭 영역이면 ✓ 표시
      if (hotspotButtons[key]) hotspotButtons[key].classList.add('is-done');
    }

    function renderInspect(animate) {
      var cur = inspecting;
      var insp = cur.insp;
      var view = insp.views[cur.view];
      var figure = ui.el('figure', 'closeup-figure inspect-figure');
      var frame = ui.el('div', 'inspect-frame');
      var canvas = ui.el('div', 'inspect-canvas');
      var shift = view.shift || {};
      canvas.style.transform = 'translate(' + (shift.x || 0) + '%, ' + (shift.y || 0) + '%) scale(' + (shift.scale || 1) + ')';
      if (cur.swapped) canvas.classList.add('is-swapping');
      cur.swapped = false;

      var img = document.createElement('img');
      img.src = view.image;
      img.alt = view.alt || '';
      img.draggable = false;
      canvas.appendChild(img);

      view.spots.forEach(function (s) {
        var key = spotKey(cur.id, s.id);
        var done = state.done.indexOf(key) !== -1;
        var btn = ui.el('button', 'hotspot inspect-spot' +
          (s.evidence && !done ? (s.glow ? ' hotspot-glow' : ' hotspot-evidence') : '') + (done ? ' is-done' : ''));
        btn.type = 'button';
        btn.dataset.id = s.id;
        btn.style.left = s.x + '%';
        btn.style.top = s.y + '%';
        btn.style.width = s.w + '%';
        btn.style.height = s.h + '%';
        btn.setAttribute('aria-label', s.label);
        btn.title = s.label;
        if (dev) btn.appendChild(ui.el('span', 'hotspot-label', s.label));
        btn.addEventListener('click', function (event) {
          event.stopPropagation();
          if (busy) return;
          runInspectSpot(s);
        });
        canvas.appendChild(btn);
      });

      // 개발자 모드: 그림을 누르면 그림 기준 좌표(%)를 보여 줍니다.
      if (dev && readout) {
        canvas.addEventListener('click', function (event) {
          var rect = canvas.getBoundingClientRect();
          var x = ((event.clientX - rect.left) / rect.width * 100).toFixed(1);
          var y = ((event.clientY - rect.top) / rect.height * 100).toFixed(1);
          readout.textContent = '[' + insp.title + ' 그림] x: ' + x + '%  y: ' + y + '%';
        });
      }

      frame.appendChild(canvas);
      figure.appendChild(frame);
      figure.appendChild(ui.el('figcaption', 'closeup-caption', view.alt || insp.title));
      var exit = ui.button('← 병실로 돌아가기', 'btn-secondary btn-small inspect-exit', closeInspect);
      figure.appendChild(exit);

      cur.figure = figure;
      cur.frame = frame;
      var shown = stage.showCloseupNode(figure, animate);
      sizeInspect();
      return shown;
    }

    // 그림 비율을 지키면서 확대 칸 안에 가장 크게 맞춥니다.
    function sizeInspect() {
      if (!inspecting || !inspecting.frame) return;
      var figure = inspecting.figure;
      var frame = inspecting.frame;
      var aspect = inspecting.insp.aspect;
      var w = figure.clientWidth;
      var h = figure.clientHeight - 74; // 그림 설명과 돌아가기 버튼 자리
      if (!w || h <= 0) return;
      var fw = Math.min(w, h * aspect);
      frame.style.width = Math.floor(fw) + 'px';
      frame.style.height = Math.floor(fw / aspect) + 'px';
    }

    function openInspect(spot) {
      var insp = data.inspects[spot.inspect];
      if (!insp) return;
      if (!state.views) state.views = {};
      window.CSI.sound.play('click');
      screen.classList.remove('notebook-open');
      setBusy(true);
      inspecting = { id: spot.inspect, insp: insp, view: state.views[spot.inspect] || insp.start, wardSpot: spot };
      var first = state.done.indexOf(spotKey(spot.inspect, '_intro')) === -1;
      renderInspect(true).then(function () {
        if (!first) return;
        markDone(spotKey(spot.inspect, '_intro'));
        return run(insp.intro || []);
      }).catch(function (error) {
        console.error('[CSI] 조사 화면을 여는 중 문제가 생겼습니다.', error);
      }).then(function () {
        dialog.clear();
        setBusy(false);
        hint.hidden = false;
        hint.textContent = insp.hint || defaultHint;
      });
    }

    function runInspectSpot(s) {
      var cur = inspecting;
      var key = spotKey(cur.id, s.id);
      var work;
      window.CSI.sound.play('click');
      screen.classList.remove('notebook-open');
      setBusy(true);

      if (s.open) {
        // 그림 바꾸기 (예: 서랍 열기)
        window.CSI.sound.play('whoosh');
        markDone(key);
        cur.view = s.open;
        state.views[cur.id] = s.open;
        cur.swapped = true;
        var view = cur.insp.views[s.open];
        var enterKey = spotKey(cur.id, '_enter_' + s.open);
        work = renderInspect(false).then(function () {
          if (!view.enter || state.done.indexOf(enterKey) !== -1) return;
          markDone(enterKey);
          return run(view.enter);
        });
      } else {
        var already = s.evidence && state.done.indexOf(key) !== -1;
        var script = already ? ward.alreadyDone : data.scripts[s.script];
        work = run(script || ward.notReady).then(function () {
          if (!s.script) return;
          markDone(key);
          if (s.sameAs) markDone(s.sameAs); // 병실의 같은 물건도 조사 완료
        });
      }

      work.catch(function (error) {
        console.error('[CSI] 조사 중 문제가 생겼습니다.', error);
      }).then(function () {
        dialog.clear();
        updateWardSpotDone(cur);
        // 대본 안에서 다른 확대 그림이나 과거 회상을 보여 줬다면, 조사 화면을 다시 띄웁니다.
        if (inspecting === cur && !stage.isShowingCloseup(cur.figure)) return renderInspect(true);
        if (inspecting === cur) return renderInspect(false);
      }).then(function () {
        setBusy(false);
        hint.hidden = false;
        hint.textContent = cur.insp.hint || defaultHint;
      });
    }

    function updateWardSpotDone(cur) {
      var spot = cur.wardSpot;
      var finished = spot.doneWhen
        ? spot.doneWhen.every(function (key) { return state.done.indexOf(key) !== -1; })
        : inspectEvidenceDone(cur.id);
      if (finished) markDone(spot.id);
    }

    function closeInspect() {
      if (busy || !inspecting) return;
      setBusy(true);
      stage.closeCloseup().then(function () {
        inspecting = null;
        hint.textContent = defaultHint;
        setBusy(false);
        return playNextHint().then(checkComplete);
      });
    }

    function investigate(spot) {
      if (spot.inspect) {
        openInspect(spot);
        return;
      }
      var script;
      if (!spot.enabled || !spot.script) script = ward.notReady;
      else if (state.done.indexOf(spot.id) !== -1) script = ward.alreadyDone;
      else script = data.scripts[spot.script];
      if (!script) return;

      window.CSI.sound.play('click');
      screen.classList.remove('notebook-open');
      setBusy(true);
      run(script).then(function () {
        if (spot.enabled && spot.script) {
          markDone(spot.id);
          if (spot.sameAs) markDone(spot.sameAs); // 카트 조사 화면 안의 같은 물건도 조사 완료
        }
      }).catch(function (error) {
        console.error('[CSI] 장면 진행 중 문제가 생겼습니다.', error);
      }).then(function () {
        dialog.clear();
        setBusy(false);
        return playNextHint().then(checkComplete);
      });
    }

    /*
     * 다음 조사 안내 (case001.js 의 ward.hints)
     * after 에 적은 조사를 모두 마쳤고, unless 의 조사를 아직 안 했으면 한 번만 안내 대사를 보여 줍니다.
     */
    function playNextHint() {
      var hints = ward.hints || [];
      for (var i = 0; i < hints.length; i++) {
        var hintItem = hints[i];
        var key = 'hint:' + hintItem.id;
        if (state.done.indexOf(key) !== -1) continue;
        if (hintItem.unless && state.done.indexOf(hintItem.unless) !== -1) continue;
        var ready = (hintItem.after || []).every(function (k) { return state.done.indexOf(k) !== -1; });
        if (!ready) continue;
        state.done.push(key);
        setBusy(true);
        return run(hintItem.script).catch(function (error) {
          console.error('[CSI] 안내 대사 중 문제가 생겼습니다.', error);
        }).then(function () {
          dialog.clear();
          setBusy(false);
        });
      }
      return Promise.resolve();
    }

    if (wardComplete()) finishBtn.hidden = false;

    // 처음 도착했을 때 윤선생님 대사
    if (!state.arrived) {
      setBusy(true);
      window.CSI.scene.wait(700).then(function () {
        return run(ward.arrival);
      }).then(function () {
        state.arrived = true;
        dialog.clear();
        setBusy(false);
      });
    }

    // 개발/시험용: 콘솔에서 진행 상태 확인
    window.CSI.debug = { state: state, stage: stage, dialog: dialog, run: run };
  }

  window.CSI.game.register('ward', drawWard);

  return { drawWard: drawWard, getState: getState, evidenceNo: evidenceNo };
})();
