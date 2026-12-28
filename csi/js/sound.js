/*
 * 효과음
 * 소리 파일 없이 브라우저가 직접 짧은 소리를 만듭니다.
 * 소리 끄기 설정은 이 컴퓨터(브라우저)에 기억됩니다.
 */
window.CSI = window.CSI || {};

window.CSI.sound = (function () {
  var STORAGE_KEY = 'csi-sound-muted';
  var context = null;
  var muted = false;

  try {
    muted = window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch (e) {
    muted = false;
  }

  function getContext() {
    if (!context) {
      var AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  // 음 하나를 냅니다. frequency: 높낮이(Hz), duration: 길이(초), delay: 몇 초 뒤에
  function tone(frequency, duration, delay, type, volume) {
    var ctx = getContext();
    if (!ctx) return;
    var start = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.15, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  // 소리 종류. 새 소리가 필요하면 여기에 추가합니다.
  var effects = {
    click: function () {
      tone(660, 0.08, 0, 'triangle', 0.08);
    },
    alert: function () {
      tone(880, 0.18, 0, 'sine', 0.15);
      tone(1175, 0.25, 0.2, 'sine', 0.15);
    },
    found: function () {
      tone(784, 0.12, 0, 'triangle', 0.12);
      tone(1046, 0.2, 0.1, 'triangle', 0.12);
    },
    step: function () {
      tone(140, 0.08, 0, 'square', 0.05);
    },
    stamp: function () {
      tone(110, 0.25, 0, 'square', 0.12);
    },
    // 장면 전환(과거 회상 들어가기/나오기)
    whoosh: function () {
      tone(520, 0.35, 0, 'sine', 0.06);
      tone(390, 0.4, 0.08, 'sine', 0.05);
      tone(260, 0.45, 0.16, 'sine', 0.04);
    }
  };

  return {
    play: function (name) {
      if (muted || !effects[name]) return;
      try {
        effects[name]();
      } catch (e) {
        // 소리가 안 나도 게임은 계속됩니다.
      }
    },
    isMuted: function () {
      return muted;
    },
    setMuted: function (value) {
      muted = !!value;
      try {
        window.localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
      } catch (e) {
        // 저장이 안 되어도 지금 화면에서는 적용됩니다.
      }
    }
  };
})();
