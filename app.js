/* ==========================================================================
   Dạ Khúc Piano — Kiến trúc tách lớp + PWA Offline (Thuần JavaScript)
   1. SongRepository     : Dữ liệu bài tập (sẵn sàng mở rộng nhiều bài)
   2. AudioEngine        : Phát âm Web Audio API với SoundProvider có thể thay thế
   3. KeyboardController : Dựng bàn phím 2 quãng tám, chuột, cảm ứng đa điểm, bàn phím
   4. PracticeController : Chế độ Chơi tự do & Tập theo bài
   5. UserSessionAdapter : Lưu cài đặt & thành tích cục bộ (điểm cắm tài khoản sau)
   6. PWAController      : Service Worker offline & luồng cài đặt ứng dụng
   7. PianoApp           : Kết nối giao diện và vòng đời ứng dụng
   ========================================================================== */

(function (global) {
  "use strict";

  /* ------------------------------------------------------------------------
     1. SONG REPOSITORY — Dữ liệu bài tập tự sáng tác
     ------------------------------------------------------------------------ */
  const SongRepository = (function () {
    function buildNotes(pairs) {
      return pairs.map(function (item) {
        return { note: item[0], durationMs: item[1] };
      });
    }

    const SONGS = [
      {
        id: "dem-xanh-lap-lanh",
        title: "Đêm Xanh Lấp Lánh",
        category: "Tự sáng tác",
        level: "Dễ",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["C4", 420], ["E4", 420], ["G4", 420], ["C5", 620],
          ["B4", 420], ["G4", 420], ["A4", 420], ["E4", 620],
          ["F4", 420], ["A4", 420], ["G4", 420], ["D5", 620],
          ["C5", 420], ["B4", 420], ["A4", 420], ["C5", 760]
        ])
      },
      {
        id: "chuc-mung-sinh-nhat",
        title: "Chúc Mừng Sinh Nhật",
        category: "Phổ biến",
        level: "Dễ",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["G4", 300], ["G4", 260], ["A4", 460], ["G4", 460], ["C5", 460], ["B4", 720],
          ["G4", 300], ["G4", 260], ["A4", 460], ["G4", 460], ["D5", 460], ["C5", 720],
          ["G4", 300], ["G4", 260], ["G5", 460], ["E5", 460], ["C5", 460], ["B4", 460], ["A4", 660],
          ["F5", 300], ["F5", 260], ["E5", 460], ["C5", 460], ["D5", 460], ["C5", 780]
        ])
      },
      {
        id: "ngoi-sao-nho",
        title: "Ngôi Sao Nhỏ (Twinkle)",
        category: "Thiếu nhi",
        level: "Dễ",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["C4", 380], ["C4", 380], ["G4", 380], ["G4", 380], ["A4", 380], ["A4", 380], ["G4", 680],
          ["F4", 380], ["F4", 380], ["E4", 380], ["E4", 380], ["D4", 380], ["D4", 380], ["C4", 680],
          ["G4", 380], ["G4", 380], ["F4", 380], ["F4", 380], ["E4", 380], ["E4", 380], ["D4", 680],
          ["G4", 380], ["G4", 380], ["F4", 380], ["F4", 380], ["E4", 380], ["E4", 380], ["D4", 680],
          ["C4", 380], ["C4", 380], ["G4", 380], ["G4", 380], ["A4", 380], ["A4", 380], ["G4", 680],
          ["F4", 380], ["F4", 380], ["E4", 380], ["E4", 380], ["D4", 380], ["D4", 380], ["C4", 760]
        ])
      },
      {
        id: "ode-to-joy",
        title: "Ode to Joy (Beethoven)",
        category: "Cổ điển",
        level: "Dễ",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["E4", 380], ["E4", 380], ["F4", 380], ["G4", 380],
          ["G4", 380], ["F4", 380], ["E4", 380], ["D4", 380],
          ["C4", 380], ["C4", 380], ["D4", 380], ["E4", 380],
          ["E4", 520], ["D4", 260], ["D4", 680],
          ["E4", 380], ["E4", 380], ["F4", 380], ["G4", 380],
          ["G4", 380], ["F4", 380], ["E4", 380], ["D4", 380],
          ["C4", 380], ["C4", 380], ["D4", 380], ["E4", 380],
          ["D4", 520], ["C4", 260], ["C4", 760]
        ])
      },
      {
        id: "jingle-bells",
        title: "Jingle Bells",
        category: "Lễ hội",
        level: "Dễ",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["E4", 340], ["E4", 340], ["E4", 620],
          ["E4", 340], ["E4", 340], ["E4", 620],
          ["E4", 340], ["G4", 340], ["C4", 460], ["D4", 260], ["E4", 760],
          ["F4", 340], ["F4", 340], ["F4", 440], ["F4", 280],
          ["F4", 340], ["E4", 340], ["E4", 340], ["E4", 340],
          ["E4", 340], ["D4", 340], ["D4", 340], ["E4", 340], ["D4", 540], ["G4", 700]
        ])
      },
      {
        id: "fur-elise",
        title: "Für Elise (Beethoven)",
        category: "Cổ điển",
        level: "Trung bình",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["E5", 260], ["D#5", 260], ["E5", 260], ["D#5", 260], ["E5", 260],
          ["B4", 260], ["D5", 260], ["C5", 260], ["A4", 560],
          ["C4", 260], ["E4", 260], ["A4", 260], ["B4", 560],
          ["E4", 260], ["G#4", 260], ["B4", 260], ["C5", 560],
          ["E4", 260], ["E5", 260], ["D#5", 260], ["E5", 260], ["D#5", 260],
          ["E5", 260], ["B4", 260], ["D5", 260], ["C5", 260], ["A4", 720]
        ])
      },
      {
        id: "canon-in-d",
        title: "Canon in D (Pachelbel)",
        category: "Cổ điển",
        level: "Trung bình",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["F#5", 460], ["E5", 460], ["D5", 460], ["C#5", 460],
          ["B4", 460], ["A4", 460], ["B4", 460], ["C#5", 460],
          ["D5", 340], ["C#5", 340], ["B4", 340], ["A4", 340],
          ["G4", 340], ["F#4", 340], ["G4", 340], ["E4", 520],
          ["D4", 340], ["F#4", 340], ["A4", 340], ["G4", 340],
          ["F#4", 340], ["D4", 340], ["F#4", 340], ["E4", 680]
        ])
      }
    ];

    return {
      getAllSongs: function () { return SONGS.slice(); },
      getDefaultSong: function () { return SONGS[0]; },
      getSongById: function (id) {
        return SONGS.find(function (song) { return song.id === id; }) || null;
      }
    };
  })();

  /* ------------------------------------------------------------------------
     2. AUDIO ENGINE — Web Audio API với Provider tách biệt
        Sau này chỉ cần thay SynthSoundProvider bằng SampleSoundProvider
        (dùng AudioBuffer thu sẵn tiếng piano thật) mà không sửa Keyboard/UI.
     ------------------------------------------------------------------------ */
  const NOTE_SEMITONES = {
    C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5,
    "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11
  };

  function noteToFrequency(noteId) {
    const match = /^([A-G]#?)(\d)$/.exec(noteId);
    if (!match) return 440;
    const semitone = NOTE_SEMITONES[match[1]];
    const octave = parseInt(match[2], 10);
    const midi = (octave + 1) * 12 + semitone;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function createSynthSoundProvider() {
    return {
      name: "web-audio-synth-piano",
      startVoice: function (ctx, destination, noteId, frequency, velocity) {
        const now = ctx.currentTime;
        const vel = typeof velocity === "number" ? velocity : 0.85;

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.Q.setValueAtTime(0.7, now);
        const startCutoff = Math.min(frequency * 7.5, 9000);
        const sustainCutoff = Math.min(frequency * 2.6, 2600);
        filter.frequency.setValueAtTime(startCutoff, now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(sustainCutoff, 260), now + 0.55);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.36 * vel, now + 0.012);
        env.gain.exponentialRampToValueAtTime(0.18 * vel, now + 0.24);
        env.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);

        const oscFundamental = ctx.createOscillator();
        oscFundamental.type = "triangle";
        oscFundamental.frequency.setValueAtTime(frequency, now);

        const oscBody = ctx.createOscillator();
        oscBody.type = "sine";
        oscBody.frequency.setValueAtTime(frequency * 2, now);
        oscBody.detune.setValueAtTime(2.5, now);

        const oscShimmer = ctx.createOscillator();
        oscShimmer.type = "sine";
        oscShimmer.frequency.setValueAtTime(frequency * 3, now);
        oscShimmer.detune.setValueAtTime(-2, now);

        const gainBody = ctx.createGain();
        gainBody.gain.setValueAtTime(0.22, now);

        const gainShimmer = ctx.createGain();
        gainShimmer.gain.setValueAtTime(0.07, now);

        oscFundamental.connect(filter);
        oscBody.connect(gainBody);
        gainBody.connect(filter);
        oscShimmer.connect(gainShimmer);
        gainShimmer.connect(filter);

        filter.connect(env);
        env.connect(destination);

        oscFundamental.start(now);
        oscBody.start(now);
        oscShimmer.start(now);

        let stopped = false;
        function stop(customRelease) {
          if (stopped) return;
          stopped = true;
          const release = typeof customRelease === "number" ? customRelease : 0.22;
          const stopTime = ctx.currentTime;
          try {
            env.gain.cancelScheduledValues(stopTime);
            env.gain.setValueAtTime(Math.max(env.gain.value, 0.0001), stopTime);
            env.gain.exponentialRampToValueAtTime(0.0001, stopTime + release);
            const endAt = stopTime + release + 0.03;
            oscFundamental.stop(endAt);
            oscBody.stop(endAt);
            oscShimmer.stop(endAt);
          } catch (err) {}
        }

        return { stop: stop };
      }
    };
  }

  function createAudioEngine(options) {
    let provider = (options && options.provider) || createSynthSoundProvider();
    let ctx = null;
    let masterGain = null;
    let compressor = null;
    let volume = (options && typeof options.initialVolume === "number") ? options.initialVolume : 0.75;
    let muted = Boolean(options && options.initialMuted);
    let unlocked = false;
    const activeVoices = new Map();
    const unlockListeners = [];

    function configureIOSAudioSession() {
      try {
        if (global.navigator && global.navigator.audioSession) {
          global.navigator.audioSession.type = "playback";
        }
      } catch (err) {}
    }

    function playSilentUnlockBuffer(audioCtx) {
      try {
        const buffer = audioCtx.createBuffer(1, 1, 22050);
        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.start(0);
      } catch (err) {}
    }

    function ensureContext() {
      configureIOSAudioSession();
      if (!ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        ctx = new AudioCtx({ latencyHint: "interactive" });

        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-16, ctx.currentTime);
        compressor.knee.setValueAtTime(18, ctx.currentTime);
        compressor.ratio.setValueAtTime(4, ctx.currentTime);
        compressor.attack.setValueAtTime(0.004, ctx.currentTime);
        compressor.release.setValueAtTime(0.18, ctx.currentTime);

        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(muted ? 0 : volume, ctx.currentTime);

        compressor.connect(masterGain);
        masterGain.connect(ctx.destination);
      }
      return ctx;
    }

    function notifyUnlocked() {
      if (unlocked) return;
      unlocked = true;
      unlockListeners.forEach(function (cb) { cb(); });
    }

    function unlock() {
      const audioCtx = ensureContext();
      if (!audioCtx) return false;
      playSilentUnlockBuffer(audioCtx);
      if (audioCtx.state !== "running") {
        audioCtx.resume().then(function () {
          if (audioCtx.state === "running") {
            notifyUnlocked();
          }
        }).catch(function () {});
      }
      if (audioCtx.state === "running") {
        notifyUnlocked();
      }
      return true;
    }

    function startNoteVoice(audioCtx, noteId, velocity) {
      if (activeVoices.has(noteId)) {
        activeVoices.get(noteId).stop(0.05);
        activeVoices.delete(noteId);
      }
      const frequency = noteToFrequency(noteId);
      const voice = provider.startVoice(audioCtx, compressor, noteId, frequency, velocity);
      activeVoices.set(noteId, voice);
    }

    function playNote(noteId, velocity) {
      const audioCtx = ensureContext();
      if (!audioCtx) return;

      if (audioCtx.state !== "running") {
        playSilentUnlockBuffer(audioCtx);
        audioCtx.resume().then(function () {
          notifyUnlocked();
          startNoteVoice(audioCtx, noteId, velocity);
        }).catch(function () {});
        return;
      }

      notifyUnlocked();
      startNoteVoice(audioCtx, noteId, velocity);
    }

    function stopNote(noteId) {
      const voice = activeVoices.get(noteId);
      if (!voice) return;
      voice.stop(0.24);
      activeVoices.delete(noteId);
    }

    function stopAll() {
      activeVoices.forEach(function (voice) { voice.stop(0.08); });
      activeVoices.clear();
    }

    function applyGain() {
      if (!masterGain || !ctx) return;
      const target = muted ? 0 : volume;
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.015);
    }

    function setVolume(nextVolume) {
      volume = Math.max(0, Math.min(1, nextVolume));
      if (volume > 0 && muted) {
        muted = false;
      }
      applyGain();
    }

    function setMuted(nextMuted) {
      muted = Boolean(nextMuted);
      applyGain();
    }

    function setProvider(nextProvider) {
      stopAll();
      provider = nextProvider;
    }

    return {
      unlock: unlock,
      playNote: playNote,
      stopNote: stopNote,
      stopAll: stopAll,
      setVolume: setVolume,
      setMuted: setMuted,
      getVolume: function () { return volume; },
      isMuted: function () { return muted; },
      isUnlocked: function () { return unlocked; },
      setProvider: setProvider,
      onUnlock: function (listener) { unlockListeners.push(listener); }
    };
  }

  /* ------------------------------------------------------------------------
     3. KEYBOARD CONTROLLER — Dựng phím 2 quãng tám & xử lý chuột/cảm ứng/phím
     ------------------------------------------------------------------------ */
  const OCTAVE_WHITE_NOTES = ["C", "D", "E", "F", "G", "A", "B"];
  const OCTAVE_BLACK_SLOTS = [
    { note: "C#", whiteOffset: 1 },
    { note: "D#", whiteOffset: 2 },
    { note: "F#", whiteOffset: 4 },
    { note: "G#", whiteOffset: 5 },
    { note: "A#", whiteOffset: 6 }
  ];

  const LOWER_WHITE_KEYS = ["Z", "X", "C", "V", "B", "N", "M"];
  const LOWER_BLACK_KEYS = ["S", "D", "G", "H", "J"];
  const UPPER_WHITE_KEYS = ["Q", "W", "E", "R", "T", "Y", "U"];
  const UPPER_BLACK_KEYS = ["2", "3", "5", "6", "7"];

  const MIN_BASE_OCTAVE = 2;
  const MAX_BASE_OCTAVE = 5;

  function createKeyboardController(config) {
    const container = config.container;
    const scrollArea = config.scrollArea;
    const onNoteStart = config.onNoteStart;
    const onNoteEnd = config.onNoteEnd;
    const onOctaveChange = config.onOctaveChange;

    let baseOctave = Math.max(MIN_BASE_OCTAVE, Math.min(MAX_BASE_OCTAVE, config.initialBaseOctave || 4));
    const noteToElement = new Map();
    const shortcutToNote = new Map();
    const noteToShortcut = new Map();
    const activeSourcesByNote = new Map();
    const pointerToNote = new Map();
    const pressedComputerKeys = new Set();

    function buildKeySpecs(startOctave) {
      const specs = [];
      for (let octIndex = 0; octIndex < 2; octIndex += 1) {
        const octave = startOctave + octIndex;
        const whiteShortcuts = octIndex === 0 ? LOWER_WHITE_KEYS : UPPER_WHITE_KEYS;
        const blackShortcuts = octIndex === 0 ? LOWER_BLACK_KEYS : UPPER_BLACK_KEYS;

        OCTAVE_WHITE_NOTES.forEach(function (noteName, idx) {
          specs.push({
            noteId: noteName + octave,
            isBlack: false,
            shortcut: whiteShortcuts[idx]
          });
        });

        OCTAVE_BLACK_SLOTS.forEach(function (slot, idx) {
          specs.push({
            noteId: slot.note + octave,
            isBlack: true,
            shortcut: blackShortcuts[idx],
            positionRatio: (octIndex * 7 + slot.whiteOffset) / 14
          });
        });
      }
      return specs;
    }

    function createKeyButton(spec) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = spec.isBlack ? "key-black" : "key-white";
      btn.dataset.note = spec.noteId;
      btn.dataset.shortcut = spec.shortcut;
      btn.setAttribute("aria-label", "Nốt " + spec.noteId + ", phím " + spec.shortcut);

      const shortcutEl = document.createElement("span");
      shortcutEl.className = "key-shortcut";
      shortcutEl.textContent = spec.shortcut;

      const noteEl = document.createElement("span");
      noteEl.className = "key-note-label";
      noteEl.textContent = spec.noteId;

      btn.appendChild(shortcutEl);
      btn.appendChild(noteEl);

      noteToElement.set(spec.noteId, btn);
      shortcutToNote.set(spec.shortcut.toLowerCase(), spec.noteId);
      noteToShortcut.set(spec.noteId, spec.shortcut);

      return btn;
    }

    function render() {
      releaseAllNotes();
      container.innerHTML = "";
      noteToElement.clear();
      shortcutToNote.clear();
      noteToShortcut.clear();

      const keySpecs = buildKeySpecs(baseOctave);
      keySpecs.filter(function (k) { return !k.isBlack; }).forEach(function (spec) {
        container.appendChild(createKeyButton(spec));
      });
      keySpecs.filter(function (k) { return k.isBlack; }).forEach(function (spec) {
        const btn = createKeyButton(spec);
        btn.style.left = (spec.positionRatio * 100).toFixed(4) + "%";
        container.appendChild(btn);
      });

      if (typeof onOctaveChange === "function") {
        onOctaveChange(getOctaveRange());
      }
    }

    function pressNote(noteId, sourceId) {
      if (!noteToElement.has(noteId)) return;
      let sources = activeSourcesByNote.get(noteId);
      const isFresh = !sources || sources.size === 0;
      if (!sources) {
        sources = new Set();
        activeSourcesByNote.set(noteId, sources);
      }
      if (sources.has(sourceId)) return;
      sources.add(sourceId);

      const el = noteToElement.get(noteId);
      if (el) el.classList.add("is-active");

      if (isFresh && typeof onNoteStart === "function") {
        onNoteStart(noteId, getActiveNotes());
      }
    }

    function releaseNote(noteId, sourceId) {
      const sources = activeSourcesByNote.get(noteId);
      if (!sources || !sources.has(sourceId)) return;
      sources.delete(sourceId);

      if (sources.size === 0) {
        activeSourcesByNote.delete(noteId);
        const el = noteToElement.get(noteId);
        if (el) el.classList.remove("is-active");
        if (typeof onNoteEnd === "function") {
          onNoteEnd(noteId, getActiveNotes());
        }
      }
    }

    function releaseAllNotes() {
      const notes = Array.from(activeSourcesByNote.keys());
      activeSourcesByNote.clear();
      pointerToNote.clear();
      pressedComputerKeys.clear();

      notes.forEach(function (noteId) {
        const el = noteToElement.get(noteId);
        if (el) el.classList.remove("is-active");
        if (typeof onNoteEnd === "function") {
          onNoteEnd(noteId, []);
        }
      });
    }

    function getActiveNotes() {
      return Array.from(activeSourcesByNote.keys());
    }

    function getOctaveRange() {
      return {
        baseOctave: baseOctave,
        lowLabel: "C" + baseOctave,
        highLabel: "B" + (baseOctave + 1),
        canGoDown: baseOctave > MIN_BASE_OCTAVE,
        canGoUp: baseOctave < MAX_BASE_OCTAVE
      };
    }

    function setBaseOctave(nextOctave) {
      const clamped = Math.max(MIN_BASE_OCTAVE, Math.min(MAX_BASE_OCTAVE, nextOctave));
      if (clamped === baseOctave) return false;
      baseOctave = clamped;
      render();
      return true;
    }

    function shiftOctave(delta) {
      return setBaseOctave(baseOctave + delta);
    }

    function ensureKeyVisible(keyEl) {
      if (!scrollArea || !keyEl) return;
      if (scrollArea.scrollWidth <= scrollArea.clientWidth + 4) return;
      const areaRect = scrollArea.getBoundingClientRect();
      const keyRect = keyEl.getBoundingClientRect();
      if (keyRect.left < areaRect.left + 20 || keyRect.right > areaRect.right - 20) {
        const targetScrollLeft = keyEl.offsetLeft - scrollArea.clientWidth / 2 + keyEl.offsetWidth / 2;
        scrollArea.scrollTo({
          left: Math.max(0, targetScrollLeft),
          behavior: "smooth"
        });
      }
    }

    function setTargetNote(noteId) {
      noteToElement.forEach(function (el) { el.classList.remove("is-target"); });
      if (!noteId) return false;
      const targetEl = noteToElement.get(noteId);
      if (!targetEl) return false;
      targetEl.classList.add("is-target");
      ensureKeyVisible(targetEl);
      return true;
    }

    function flashWrongNote(noteId) {
      const el = noteToElement.get(noteId);
      if (!el) return;
      el.classList.add("is-wrong");
      global.setTimeout(function () { el.classList.remove("is-wrong"); }, 280);
    }

    function handlePointerDown(event) {
      const keyEl = event.target.closest("[data-note]");
      if (!keyEl || !container.contains(keyEl)) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      const noteId = keyEl.dataset.note;
      pointerToNote.set(event.pointerId, noteId);
      pressNote(noteId, "ptr:" + event.pointerId);
    }

    function handlePointerRelease(event) {
      const noteId = pointerToNote.get(event.pointerId);
      if (!noteId) return;
      pointerToNote.delete(event.pointerId);
      releaseNote(noteId, "ptr:" + event.pointerId);
    }

    function handleKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        shiftOctave(-1);
        return;
      }
      if (event.key === "=" || event.key === "+") {
        event.preventDefault();
        shiftOctave(1);
        return;
      }

      const keyChar = event.key.toLowerCase();
      const noteId = shortcutToNote.get(keyChar);
      if (!noteId) return;
      if (event.repeat || pressedComputerKeys.has(keyChar)) return;

      event.preventDefault();
      pressedComputerKeys.add(keyChar);
      pressNote(noteId, "kbd:" + keyChar);
    }

    function handleKeyUp(event) {
      const keyChar = event.key.toLowerCase();
      if (!pressedComputerKeys.has(keyChar)) return;
      pressedComputerKeys.delete(keyChar);
      const noteId = shortcutToNote.get(keyChar);
      if (noteId) {
        releaseNote(noteId, "kbd:" + keyChar);
      }
    }

    container.addEventListener("pointerdown", handlePointerDown);
    global.addEventListener("pointerup", handlePointerRelease);
    global.addEventListener("pointercancel", handlePointerRelease);
    global.addEventListener("keydown", handleKeyDown);
    global.addEventListener("keyup", handleKeyUp);
    global.addEventListener("blur", releaseAllNotes);

    render();

    return {
      shiftOctave: shiftOctave,
      setBaseOctave: setBaseOctave,
      getOctaveRange: getOctaveRange,
      setTargetNote: setTargetNote,
      flashWrongNote: flashWrongNote,
      getShortcutForNote: function (noteId) { return noteToShortcut.get(noteId) || ""; },
      hasNote: function (noteId) { return noteToElement.has(noteId); },
      scrollToSide: function (side) {
        if (!scrollArea) return;
        scrollArea.scrollTo({ left: side === "high" ? scrollArea.scrollWidth : 0, behavior: "smooth" });
      },
      releaseAllNotes: releaseAllNotes,
      triggerVisualNote: function (noteId, durationMs) {
        const el = noteToElement.get(noteId);
        if (!el) return;
        el.classList.add("is-active");
        global.setTimeout(function () {
          if (!activeSourcesByNote.has(noteId)) {
            el.classList.remove("is-active");
          }
        }, durationMs);
      }
    };
  }

  /* ------------------------------------------------------------------------
     4. PRACTICE CONTROLLER — Quản lý chế độ Chơi tự do & Tập theo bài
     ------------------------------------------------------------------------ */
  function createPracticeController(config) {
    let song = config.song;
    const onStateChange = config.onStateChange;

    let mode = "free";
    let currentIndex = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let completed = false;
    let lastFeedback = null;

    function getState() {
      const total = song.notes.length;
      const expectedStep = !completed && currentIndex < total ? song.notes[currentIndex] : null;
      return {
        mode: mode,
        song: song,
        currentIndex: currentIndex,
        totalNotes: total,
        expectedNote: expectedStep ? expectedStep.note : null,
        correctCount: correctCount,
        wrongCount: wrongCount,
        completed: completed,
        lastFeedback: lastFeedback
      };
    }

    function emit() {
      if (typeof onStateChange === "function") {
        onStateChange(getState());
      }
    }

    return {
      getState: getState,
      setSong: function (nextSong) {
        if (!nextSong) return;
        song = nextSong;
        currentIndex = 0;
        correctCount = 0;
        wrongCount = 0;
        completed = false;
        lastFeedback = { type: "reset" };
        emit();
      },
      setMode: function (nextMode) {
        if (nextMode !== "free" && nextMode !== "practice") return;
        mode = nextMode;
        lastFeedback = null;
        emit();
      },
      restart: function () {
        currentIndex = 0;
        correctCount = 0;
        wrongCount = 0;
        completed = false;
        lastFeedback = { type: "reset" };
        emit();
      },
      handleNotePlayed: function (noteId) {
        if (mode !== "practice" || completed) {
          return { matched: false, ignored: true };
        }
        const expected = song.notes[currentIndex].note;
        if (noteId === expected) {
          correctCount += 1;
          currentIndex += 1;
          if (currentIndex >= song.notes.length) {
            completed = true;
            lastFeedback = { type: "complete", note: noteId };
          } else {
            lastFeedback = { type: "correct", note: noteId };
          }
          emit();
          return { matched: true, completed: completed };
        }
        wrongCount += 1;
        lastFeedback = { type: "wrong", played: noteId, expected: expected };
        emit();
        return { matched: false, expected: expected };
      }
    };
  }

  /* ------------------------------------------------------------------------
     5. USER SESSION ADAPTER — Lưu cài đặt & thành tích cục bộ trên thiết bị
        (Miễn phí, không backend; sẵn sàng thay bằng đồng bộ tài khoản sau)
     ------------------------------------------------------------------------ */
  const UserSessionAdapter = (function () {
    const STORAGE_KEY = "da_khuc_piano_local_v1";
    let memoryStore = { prefs: {}, records: {} };

    function readStore() {
      try {
        const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
        if (!raw) return memoryStore;
        const parsed = JSON.parse(raw);
        memoryStore = {
          prefs: parsed.prefs || {},
          records: parsed.records || {}
        };
        return memoryStore;
      } catch (err) {
        return memoryStore;
      }
    }

    function writeStore(data) {
      memoryStore = data;
      try {
        if (global.localStorage) {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        }
      } catch (err) {}
    }

    return {
      isAuthenticated: function () { return false; },
      getDisplayName: function () { return "Khách"; },
      loadPreferences: function () {
        return readStore().prefs;
      },
      savePreferences: function (partial) {
        const store = readStore();
        store.prefs = Object.assign({}, store.prefs, partial);
        writeStore(store);
      },
      getSongRecord: function (songId) {
        const store = readStore();
        return store.records[songId] || null;
      },
      savePracticeResult: function (summary) {
        const store = readStore();
        const prev = store.records[summary.songId] || { completions: 0, bestAccuracy: 0 };
        const total = summary.correct + summary.wrong;
        const accuracy = total > 0 ? Math.round((summary.correct / total) * 100) : 100;
        const updated = {
          completions: prev.completions + 1,
          bestAccuracy: Math.max(prev.bestAccuracy, accuracy)
        };
        store.records[summary.songId] = updated;
        writeStore(store);
        return updated;
      }
    };
  })();

  /* ------------------------------------------------------------------------
     6. PWA CONTROLLER — Đăng ký Service Worker offline & nút Cài ứng dụng
     ------------------------------------------------------------------------ */
  function createPWAController(dom) {
    let deferredPrompt = null;

    function isStandalone() {
      return (
        (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) ||
        global.navigator.standalone === true
      );
    }

    function updateOfflineBadge() {
      if (!dom.pwaOfflineBadge) return;
      if (!global.navigator.onLine) {
        dom.pwaOfflineBadge.textContent = "Đang dùng offline";
      } else if (isStandalone()) {
        dom.pwaOfflineBadge.textContent = "Đang chạy ở chế độ App";
      } else if (global.location.protocol === "https:" || global.location.hostname === "localhost" || global.location.hostname === "127.0.0.1") {
        dom.pwaOfflineBadge.textContent = "Sẵn sàng chạy offline";
      } else {
        dom.pwaOfflineBadge.textContent = "Chạy trực tiếp cục bộ";
      }
    }

    function updateInstallButtonVisibility() {
      if (!dom.installAppBtn) return;
      if (isStandalone()) {
        dom.installAppBtn.classList.add("is-hidden");
        return;
      }
      dom.installAppBtn.classList.remove("is-hidden");
      dom.installAppLabel.textContent = deferredPrompt ? "Cài ngay lên máy" : "Cài ứng dụng";
    }

    function openInstallModal() {
      if (dom.installModal) {
        dom.installModal.classList.remove("is-hidden");
      }
    }

    function closeInstallModal() {
      if (dom.installModal) {
        dom.installModal.classList.add("is-hidden");
      }
    }

    function registerServiceWorker() {
      const canRegister =
        "serviceWorker" in global.navigator &&
        (global.location.protocol === "https:" ||
          global.location.hostname === "localhost" ||
          global.location.hostname === "127.0.0.1");
      if (!canRegister) return;
      global.navigator.serviceWorker.register("./sw.js").then(function () {
        updateOfflineBadge();
      }).catch(function () {});
    }

    global.addEventListener("beforeinstallprompt", function (event) {
      event.preventDefault();
      deferredPrompt = event;
      updateInstallButtonVisibility();
    });

    global.addEventListener("appinstalled", function () {
      deferredPrompt = null;
      updateInstallButtonVisibility();
      updateOfflineBadge();
    });

    global.addEventListener("online", updateOfflineBadge);
    global.addEventListener("offline", updateOfflineBadge);

    if (dom.installAppBtn) {
      dom.installAppBtn.addEventListener("click", function () {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          deferredPrompt.userChoice.then(function () {
            deferredPrompt = null;
            updateInstallButtonVisibility();
          }).catch(function () {});
        } else {
          openInstallModal();
        }
      });
    }

    if (dom.closeInstallModalBtn) {
      dom.closeInstallModalBtn.addEventListener("click", closeInstallModal);
    }
    if (dom.confirmInstallModalBtn) {
      dom.confirmInstallModalBtn.addEventListener("click", closeInstallModal);
    }
    if (dom.installModal) {
      dom.installModal.addEventListener("click", function (event) {
        if (event.target === dom.installModal) {
          closeInstallModal();
        }
      });
    }

    registerServiceWorker();
    updateInstallButtonVisibility();
    updateOfflineBadge();

    return {
      isStandalone: isStandalone,
      openInstallModal: openInstallModal,
      closeInstallModal: closeInstallModal
    };
  }

  /* ------------------------------------------------------------------------
     7. PIANO APP — Khởi tạo và gắn kết toàn bộ giao diện
     ------------------------------------------------------------------------ */
  function initPianoApp() {
    const dom = {
      audioStatus: document.getElementById("audio-status"),
      audioStatusText: document.getElementById("audio-status-text"),
      installAppBtn: document.getElementById("install-app-btn"),
      installAppLabel: document.getElementById("install-app-label"),
      installModal: document.getElementById("install-modal"),
      closeInstallModalBtn: document.getElementById("close-install-modal-btn"),
      confirmInstallModalBtn: document.getElementById("confirm-install-modal-btn"),
      pwaOfflineBadge: document.getElementById("pwa-offline-badge"),
      modeFreeBtn: document.getElementById("mode-free-btn"),
      modePracticeBtn: document.getElementById("mode-practice-btn"),
      octaveDownBtn: document.getElementById("octave-down-btn"),
      octaveUpBtn: document.getElementById("octave-up-btn"),
      octaveDisplay: document.getElementById("octave-display"),
      muteBtn: document.getElementById("mute-btn"),
      volumeIconOn: document.getElementById("volume-icon-on"),
      volumeIconOff: document.getElementById("volume-icon-off"),
      volumeSlider: document.getElementById("volume-slider"),
      volumeValue: document.getElementById("volume-value"),
      freePanel: document.getElementById("free-panel"),
      activeNotesDisplay: document.getElementById("active-notes-display"),
      practicePanel: document.getElementById("practice-panel"),
      songSelector: document.getElementById("song-selector"),
      songCategoryLabel: document.getElementById("song-category-label"),
      songTitle: document.getElementById("song-title"),
      songProgressText: document.getElementById("song-progress-text"),
      practiceRecord: document.getElementById("practice-record"),
      previewSongBtn: document.getElementById("preview-song-btn"),
      restartSongBtn: document.getElementById("restart-song-btn"),
      practiceInstruction: document.getElementById("practice-instruction"),
      practiceStats: document.getElementById("practice-stats"),
      practiceProgressBar: document.getElementById("practice-progress-bar"),
      songNotesStrip: document.getElementById("song-notes-strip"),
      pianoScrollArea: document.getElementById("piano-scroll-area"),
      pianoKeyboard: document.getElementById("piano-keyboard"),
      scrollLowBtn: document.getElementById("scroll-low-btn"),
      scrollHighBtn: document.getElementById("scroll-high-btn")
    };

    const savedPrefs = UserSessionAdapter.loadPreferences();
    const defaultSong = SongRepository.getDefaultSong();
    const audioEngine = createAudioEngine({
      initialVolume: typeof savedPrefs.volume === "number" ? savedPrefs.volume : 0.75,
      initialMuted: Boolean(savedPrefs.muted)
    });
    const pwaController = createPWAController(dom);

    let previewTimers = [];
    let isPreviewing = false;

    function stopPreview() {
      previewTimers.forEach(function (timerId) { global.clearTimeout(timerId); });
      previewTimers = [];
      if (isPreviewing) {
        isPreviewing = false;
        audioEngine.stopAll();
        dom.previewSongBtn.textContent = "Nghe mẫu";
      }
    }

    audioEngine.onUnlock(function () {
      dom.audioStatus.classList.remove("status-idle");
      dom.audioStatus.classList.add("status-ready");
      dom.audioStatusText.textContent = "Âm thanh đã sẵn sàng";
    });

    // Mở khóa AudioContext sớm nhất có thể trên iOS/iPadOS Safari
    ["touchstart", "touchend", "mousedown", "keydown"].forEach(function (evtName) {
      global.addEventListener(evtName, function () {
        audioEngine.unlock();
      }, { passive: true, capture: true });
    });

    function updateVolumeUI() {
      const pct = Math.round(audioEngine.getVolume() * 100);
      const muted = audioEngine.isMuted() || pct === 0;
      dom.volumeSlider.value = String(muted ? 0 : pct);
      dom.volumeValue.textContent = muted ? "0%" : pct + "%";
      dom.volumeIconOn.classList.toggle("is-hidden", muted);
      dom.volumeIconOff.classList.toggle("is-hidden", !muted);
    }

    function updateActiveNotesUI(activeNotes) {
      if (!activeNotes || activeNotes.length === 0) {
        dom.activeNotesDisplay.textContent = "Chưa bấm phím nào";
        return;
      }
      dom.activeNotesDisplay.textContent = activeNotes.join(" · ");
    }

    function updateRecordBadge(songId) {
      const rec = UserSessionAdapter.getSongRecord(songId);
      if (!rec || rec.completions === 0) {
        dom.practiceRecord.classList.add("is-hidden");
        return;
      }
      dom.practiceRecord.classList.remove("is-hidden");
      dom.practiceRecord.textContent = "Kỷ lục: " + rec.bestAccuracy + "% · Hoàn thành " + rec.completions + " lần";
    }

    const practiceController = createPracticeController({
      song: defaultSong,
      onStateChange: renderPracticeState
    });

    let keyboardController = null;
    keyboardController = createKeyboardController({
      container: dom.pianoKeyboard,
      scrollArea: dom.pianoScrollArea,
      initialBaseOctave: typeof savedPrefs.baseOctave === "number"
        ? savedPrefs.baseOctave
        : defaultSong.recommendedBaseOctave,
      onNoteStart: function (noteId, activeNotes) {
        stopPreview();
        audioEngine.playNote(noteId);
        updateActiveNotesUI(activeNotes);

        const result = practiceController.handleNotePlayed(noteId);
        if (result && !result.ignored && !result.matched) {
          keyboardController.flashWrongNote(noteId);
        }
        if (result && result.completed) {
          const state = practiceController.getState();
          UserSessionAdapter.savePracticeResult({
            songId: state.song.id,
            correct: state.correctCount,
            wrong: state.wrongCount
          });
          updateRecordBadge(state.song.id);
          renderSongSelector(state.song.id);
        }
      },
      onNoteEnd: function (noteId, activeNotes) {
        audioEngine.stopNote(noteId);
        updateActiveNotesUI(activeNotes);
      },
      onOctaveChange: function (range) {
        dom.octaveDisplay.textContent = range.lowLabel + " – " + range.highLabel;
        dom.octaveDownBtn.disabled = !range.canGoDown;
        dom.octaveUpBtn.disabled = !range.canGoUp;
        UserSessionAdapter.savePreferences({ baseOctave: range.baseOctave });
        if (keyboardController && practiceController) {
          renderPracticeState(practiceController.getState());
        }
      }
    });

    function renderSongSelector(activeSongId) {
      if (!dom.songSelector) return;
      dom.songSelector.innerHTML = "";
      SongRepository.getAllSongs().forEach(function (song) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "song-chip" + (song.id === activeSongId ? " is-selected" : "");
        chip.dataset.songId = song.id;
        chip.setAttribute("role", "option");
        chip.setAttribute("aria-selected", String(song.id === activeSongId));

        const titleSpan = document.createElement("span");
        titleSpan.textContent = song.title;

        const levelSpan = document.createElement("span");
        levelSpan.className = "song-chip-level";
        levelSpan.textContent = song.level;

        chip.appendChild(titleSpan);
        chip.appendChild(levelSpan);

        const rec = UserSessionAdapter.getSongRecord(song.id);
        if (rec && rec.completions > 0) {
          const doneSpan = document.createElement("span");
          doneSpan.className = "song-chip-done";
          doneSpan.textContent = "✓";
          doneSpan.title = "Đã hoàn thành " + rec.completions + " lần";
          chip.appendChild(doneSpan);
        }

        chip.addEventListener("click", function () {
          stopPreview();
          keyboardController.setBaseOctave(song.recommendedBaseOctave);
          practiceController.setSong(song);
        });

        dom.songSelector.appendChild(chip);
      });
    }

    function renderSongNotesStrip(state) {
      dom.songNotesStrip.innerHTML = "";
      state.song.notes.forEach(function (step, index) {
        const pill = document.createElement("div");
        pill.className = "note-pill";
        if (index < state.currentIndex) {
          pill.classList.add("is-done");
        } else if (index === state.currentIndex && !state.completed) {
          pill.classList.add("is-current");
        }

        const noteSpan = document.createElement("span");
        noteSpan.className = "note-pill-note";
        noteSpan.textContent = step.note;

        const keySpan = document.createElement("span");
        keySpan.className = "note-pill-key";
        keySpan.textContent = keyboardController.getShortcutForNote(step.note) || "—";

        pill.appendChild(noteSpan);
        pill.appendChild(keySpan);
        dom.songNotesStrip.appendChild(pill);
      });
    }

    function renderPracticeState(state) {
      const isPractice = state.mode === "practice";

      dom.modeFreeBtn.classList.toggle("is-active", !isPractice);
      dom.modeFreeBtn.setAttribute("aria-selected", String(!isPractice));
      dom.modePracticeBtn.classList.toggle("is-active", isPractice);
      dom.modePracticeBtn.setAttribute("aria-selected", String(isPractice));

      dom.freePanel.classList.toggle("is-hidden", isPractice);
      dom.practicePanel.classList.toggle("is-hidden", !isPractice);

      if (!isPractice) {
        keyboardController.setTargetNote(null);
        return;
      }

      renderSongSelector(state.song.id);
      if (dom.songCategoryLabel) {
        dom.songCategoryLabel.textContent = state.song.category + " · " + state.song.level;
      }
      dom.songTitle.textContent = state.song.title;
      dom.songProgressText.textContent = state.currentIndex + " / " + state.totalNotes + " nốt";
      dom.practiceStats.textContent = "Đúng: " + state.correctCount + " · Nhầm: " + state.wrongCount;
      updateRecordBadge(state.song.id);

      const percent = Math.round((state.currentIndex / state.totalNotes) * 100);
      dom.practiceProgressBar.style.width = percent + "%";

      dom.practiceInstruction.classList.remove("is-wrong", "is-complete");

      if (state.completed) {
        keyboardController.setTargetNote(null);
        const totalAttempts = state.correctCount + state.wrongCount;
        const accuracy = totalAttempts > 0 ? Math.round((state.correctCount / totalAttempts) * 100) : 100;
        dom.practiceInstruction.classList.add("is-complete");
        dom.practiceInstruction.textContent =
          "Hoàn thành bài \"" + state.song.title + "\"! Độ chính xác " + accuracy + "%. Bấm Chơi lại để tập tiếp.";
      } else {
        const expected = state.expectedNote;
        const isVisibleInOctave = keyboardController.hasNote(expected);
        keyboardController.setTargetNote(expected);

        const shortcut = keyboardController.getShortcutForNote(expected);
        const keyHint = shortcut ? " (phím " + shortcut + ")" : "";

        if (!isVisibleInOctave) {
          dom.practiceInstruction.classList.add("is-wrong");
          dom.practiceInstruction.textContent =
            "Nốt tiếp theo là " + expected + " — hãy chuyển về quãng C4 – B5 để bấm.";
        } else if (state.lastFeedback && state.lastFeedback.type === "wrong") {
          dom.practiceInstruction.classList.add("is-wrong");
          dom.practiceInstruction.textContent =
            "Chưa đúng (" + state.lastFeedback.played + "). Hãy bấm nốt " + expected + keyHint + ".";
        } else {
          dom.practiceInstruction.textContent =
            "Bấm nốt tiếp theo: " + expected + keyHint;
        }
      }

      renderSongNotesStrip(state);
    }

    function startPreview() {
      if (isPreviewing) {
        stopPreview();
        return;
      }
      const activeSong = practiceController.getState().song;
      audioEngine.unlock();
      keyboardController.setBaseOctave(activeSong.recommendedBaseOctave);
      isPreviewing = true;
      dom.previewSongBtn.textContent = "Dừng mẫu";

      let offsetMs = 0;
      activeSong.notes.forEach(function (step) {
        const startTimer = global.setTimeout(function () {
          if (!isPreviewing) return;
          audioEngine.playNote(step.note, 0.72);
          keyboardController.triggerVisualNote(step.note, Math.max(220, step.durationMs - 60));
        }, offsetMs);

        const stopTimer = global.setTimeout(function () {
          if (!isPreviewing) return;
          audioEngine.stopNote(step.note);
        }, offsetMs + step.durationMs - 50);

        previewTimers.push(startTimer, stopTimer);
        offsetMs += step.durationMs;
      });

      previewTimers.push(global.setTimeout(stopPreview, offsetMs + 120));
    }

    dom.modeFreeBtn.addEventListener("click", function () {
      stopPreview();
      practiceController.setMode("free");
    });

    dom.modePracticeBtn.addEventListener("click", function () {
      stopPreview();
      keyboardController.setBaseOctave(defaultSong.recommendedBaseOctave);
      practiceController.setMode("practice");
    });

    dom.octaveDownBtn.addEventListener("click", function () {
      stopPreview();
      keyboardController.shiftOctave(-1);
    });

    dom.octaveUpBtn.addEventListener("click", function () {
      stopPreview();
      keyboardController.shiftOctave(1);
    });

    dom.volumeSlider.addEventListener("input", function (event) {
      const value = Number(event.target.value) / 100;
      audioEngine.setVolume(value);
      audioEngine.setMuted(value === 0);
      UserSessionAdapter.savePreferences({ volume: value, muted: value === 0 });
      updateVolumeUI();
    });

    dom.muteBtn.addEventListener("click", function () {
      const nextMuted = !audioEngine.isMuted();
      if (!nextMuted && audioEngine.getVolume() === 0) {
        audioEngine.setVolume(0.75);
      }
      audioEngine.setMuted(nextMuted);
      UserSessionAdapter.savePreferences({ volume: audioEngine.getVolume(), muted: nextMuted });
      updateVolumeUI();
    });

    dom.restartSongBtn.addEventListener("click", function () {
      stopPreview();
      const activeSong = practiceController.getState().song;
      keyboardController.setBaseOctave(activeSong.recommendedBaseOctave);
      practiceController.restart();
    });

    dom.previewSongBtn.addEventListener("click", startPreview);

    dom.scrollLowBtn.addEventListener("click", function () {
      keyboardController.scrollToSide("low");
    });

    dom.scrollHighBtn.addEventListener("click", function () {
      keyboardController.scrollToSide("high");
    });

    updateVolumeUI();
    renderPracticeState(practiceController.getState());

    global.DaKhucPiano = {
      audioEngine: audioEngine,
      keyboardController: keyboardController,
      practiceController: practiceController,
      songRepository: SongRepository,
      userSession: UserSessionAdapter,
      pwaController: pwaController
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPianoApp);
  } else {
    initPianoApp();
  }
})(window);
