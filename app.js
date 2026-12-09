/* ==========================================================================
   Dạ Khúc Piano v1.5 — Sprint 1 (UIUX_Core, Chế độ Bé & IndexedDB Storage)
   1. NoteCatalog        : Nhãn Đô-Rê-Mi / C-D-E và bảng màu cầu vồng 7 nốt
   2. SongRepository     : 12 bài hát (Thiếu nhi VN, Cổ điển, Quốc tế, Tự sáng tác)
   3. AudioEngine        : Web Audio API + HTML5 WAV cho iPad/iPhone
   4. KeyboardController : 2 quãng tám, đa điểm, màu cầu vồng & nhãn linh hoạt
   5. PracticeController : Chơi tự do, Tập theo bài, chấm 1-3 sao & chuyển bài
   6. StorageAdapter     : localStorage + IndexedDB (DaKhucPianoDB v1, chuẩn Cloudflare D1)
   7. PWAController      : Service Worker offline & cài đặt ứng dụng
   8. PianoApp           : Kết nối giao diện UIUX_Core
   ========================================================================== */

(function (global) {
  "use strict";

  /* ------------------------------------------------------------------------
     1. NOTE CATALOG — Đô-Rê-Mi, tần số và bảng màu cầu vồng 7 nốt
     ------------------------------------------------------------------------ */
  const NoteCatalog = (function () {
    const SEMITONES = {
      C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5,
      "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11
    };

    const SOLFEGE = {
      C: "Đô", "C#": "Đô#", D: "Rê", "D#": "Rê#", E: "Mi",
      F: "Fa", "F#": "Fa#", G: "Sol", "G#": "Sol#", A: "La", "A#": "La#", B: "Si"
    };

    const RAINBOW_COLORS = {
      C: "#ef5350",
      D: "#ff9800",
      E: "#f6c945",
      F: "#26c281",
      G: "#29b6f6",
      A: "#7c6cf6",
      B: "#e066c4"
    };

    function parse(noteId) {
      const match = /^([A-G]#?)(\d)$/.exec(noteId);
      if (!match) return { pitch: "C", baseLetter: "C", octave: 4, isSharp: false };
      return {
        pitch: match[1],
        baseLetter: match[1].charAt(0),
        octave: parseInt(match[2], 10),
        isSharp: match[1].indexOf("#") !== -1
      };
    }

    function toFrequency(noteId) {
      const info = parse(noteId);
      const midi = (info.octave + 1) * 12 + (SEMITONES[info.pitch] || 0);
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    function getRainbowColor(noteId) {
      const info = parse(noteId);
      return RAINBOW_COLORS[info.baseLetter] || "#f0c36d";
    }

    function formatLabel(noteId, mode) {
      if (mode === "hidden") return "";
      if (mode === "scientific") return noteId;
      const info = parse(noteId);
      return SOLFEGE[info.pitch] || noteId;
    }

    return {
      parse: parse,
      toFrequency: toFrequency,
      getRainbowColor: getRainbowColor,
      formatLabel: formatLabel
    };
  })();

  /* ------------------------------------------------------------------------
     2. SONG REPOSITORY — 12 bài hát (gồm 5 bài Thiếu nhi Việt Nam)
     ------------------------------------------------------------------------ */
  const SongRepository = (function () {
    function buildNotes(pairs) {
      return pairs.map(function (item) {
        return { note: item[0], durationMs: item[1] };
      });
    }

    // Bộ 10 bài V1.0 đã rà soát sạch bản quyền (100% Tự sáng tác gốc & Public Domain truyền thống/cổ điển)
    const SONGS = [
      {
        id: "kia-con-buom-vang",
        title: "Kìa Con Bướm Vàng",
        categoryKey: "dan_ca_goc",
        categoryLabel: "Dân ca · Public Domain",
        levelKey: "mam_non",
        levelLabel: "Mầm non",
        license: "Public Domain (Frère Jacques, 18th c.)",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["C4", 380], ["D4", 380], ["E4", 380], ["C4", 440],
          ["C4", 380], ["D4", 380], ["E4", 380], ["C4", 440],
          ["E4", 380], ["F4", 380], ["G4", 660],
          ["E4", 380], ["F4", 380], ["G4", 660],
          ["G4", 260], ["A4", 260], ["G4", 260], ["F4", 260], ["E4", 380], ["C4", 440],
          ["G4", 260], ["A4", 260], ["G4", 260], ["F4", 260], ["E4", 380], ["C4", 440],
          ["C4", 380], ["G4", 380], ["C4", 660],
          ["C4", 380], ["G4", 380], ["C4", 760]
        ])
      },
      {
        id: "bac-kim-thang",
        title: "Bắc Kim Thang",
        categoryKey: "dan_ca_goc",
        categoryLabel: "Dân ca Nam Bộ",
        levelKey: "mam_non",
        levelLabel: "Mầm non",
        license: "Public Domain (Vietnamese Traditional Folk)",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["G4", 340], ["A4", 340], ["G4", 480],
          ["E4", 340], ["G4", 340], ["A4", 340], ["G4", 520],
          ["E4", 360], ["D4", 360], ["C4", 540],
          ["D4", 340], ["E4", 340], ["G4", 340], ["E4", 480],
          ["D4", 340], ["C4", 340], ["D4", 480],
          ["E4", 360], ["G4", 360], ["C4", 740]
        ])
      },
      {
        id: "song-nho-cung-finney",
        title: "Sóng Nhỏ Cùng Finney",
        categoryKey: "dan_ca_goc",
        categoryLabel: "Tự sáng tác",
        levelKey: "mam_non",
        levelLabel: "Mầm non",
        license: "Original Composition (Finney Piano)",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["C4", 400], ["D4", 400], ["E4", 400], ["G4", 560],
          ["E4", 400], ["D4", 400], ["C4", 580],
          ["E4", 400], ["F4", 400], ["G4", 400], ["A4", 560],
          ["G4", 400], ["E4", 400], ["C4", 720]
        ])
      },
      {
        id: "dem-xanh-lap-lanh",
        title: "Đêm Xanh Lấp Lánh",
        categoryKey: "dan_ca_goc",
        categoryLabel: "Tự sáng tác",
        levelKey: "mam_non",
        levelLabel: "Mầm non",
        license: "Original Composition (Finney Piano)",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["C4", 420], ["E4", 420], ["G4", 420], ["C5", 620],
          ["B4", 420], ["G4", 420], ["A4", 420], ["E4", 620],
          ["F4", 420], ["A4", 420], ["G4", 420], ["D5", 620],
          ["C5", 420], ["B4", 420], ["A4", 420], ["C5", 760]
        ])
      },
      {
        id: "ngoi-sao-nho",
        title: "Ngôi Sao Nhỏ (Twinkle)",
        categoryKey: "pho_bien",
        categoryLabel: "Cổ điển thiếu nhi",
        levelKey: "mam_non",
        levelLabel: "Mầm non",
        license: "Public Domain (Traditional French melody, 1761)",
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
        id: "chuc-mung-sinh-nhat",
        title: "Chúc Mừng Sinh Nhật",
        categoryKey: "pho_bien",
        categoryLabel: "Phổ biến",
        levelKey: "de",
        levelLabel: "Dễ",
        license: "Public Domain (Hill Sisters, 1893)",
        recommendedBaseOctave: 4,
        notes: buildNotes([
          ["G4", 300], ["G4", 260], ["A4", 460], ["G4", 460], ["C5", 460], ["B4", 720],
          ["G4", 300], ["G4", 260], ["A4", 460], ["G4", 460], ["D5", 460], ["C5", 720],
          ["G4", 300], ["G4", 260], ["G5", 460], ["E5", 460], ["C5", 460], ["B4", 460], ["A4", 660],
          ["F5", 300], ["F5", 260], ["E5", 460], ["C5", 460], ["D5", 460], ["C5", 780]
        ])
      },
      {
        id: "jingle-bells",
        title: "Jingle Bells",
        categoryKey: "le_hoi",
        categoryLabel: "Lễ hội",
        levelKey: "de",
        levelLabel: "Dễ",
        license: "Public Domain (James Lord Pierpont, 1857)",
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
        id: "ode-to-joy",
        title: "Ode to Joy (Beethoven)",
        categoryKey: "co_dien",
        categoryLabel: "Cổ điển",
        levelKey: "de",
        levelLabel: "Dễ",
        license: "Public Domain (Ludwig van Beethoven, 1824)",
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
        id: "fur-elise",
        title: "Für Elise (Beethoven)",
        categoryKey: "co_dien",
        categoryLabel: "Cổ điển",
        levelKey: "trung_binh",
        levelLabel: "Trung bình",
        license: "Public Domain (Ludwig van Beethoven, 1810)",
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
        categoryKey: "co_dien",
        categoryLabel: "Cổ điển",
        levelKey: "trung_binh",
        levelLabel: "Trung bình",
        license: "Public Domain (Johann Pachelbel, c. 1680)",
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

    function filterSongs(filterKey) {
      if (!filterKey || filterKey === "all") return SONGS.slice();
      return SONGS.filter(function (song) {
        return song.categoryKey === filterKey || song.levelKey === filterKey;
      });
    }

    return {
      getAllSongs: function () { return SONGS.slice(); },
      getDefaultSong: function () { return SONGS[0]; },
      getSongById: function (id) {
        return SONGS.find(function (song) { return song.id === id; }) || null;
      },
      filterSongs: filterSongs
    };
  })();


  /* ------------------------------------------------------------------------
     2B. LESSON REPOSITORY & VOICE COACH — Giáo trình hướng dẫn Việt - Anh
     ------------------------------------------------------------------------ */
  const LessonRepository = (function () {
    const LESSONS = [
      {
        id: "bai-1-do-re-mi",
        shortTitle: "Bài 1: Đô – Rê – Mi",
        titleVi: "Bài 1 · Làm quen 3 nốt Đô – Rê – Mi",
        titleEn: "Lesson 1 · Meet C – D – E",
        steps: [
          {
            note: "C4",
            fingerVi: "Ngón 1 · Ngón cái",
            fingerEn: "Finger 1 · Thumb",
            vi: "Chào con! Đặt ngón cái (Ngón 1) bấm phím Đô màu đỏ đang sáng nhé.",
            en: "Hi! Use your thumb (Finger 1) to press the glowing red C key."
          },
          {
            note: "D4",
            fingerVi: "Ngón 2 · Ngón trỏ",
            fingerEn: "Finger 2 · Index",
            vi: "Tuyệt lắm! Giờ dùng ngón trỏ (Ngón 2) bấm phím Rê màu cam ngay bên cạnh.",
            en: "Awesome! Now use your index finger (Finger 2) to press the orange D key."
          },
          {
            note: "E4",
            fingerVi: "Ngón 3 · Ngón giữa",
            fingerEn: "Finger 3 · Middle",
            vi: "Tiếp theo dùng ngón giữa (Ngón 3) bấm phím Mi màu vàng nhé!",
            en: "Next, use your middle finger (Finger 3) to press the yellow E key!"
          },
          {
            note: "C4",
            fingerVi: "Ngón 1 · Ngón cái",
            fingerEn: "Finger 1 · Thumb",
            vi: "Giờ mình leo cầu thang âm nhạc nào! Bắt đầu từ Đô (Đỏ).",
            en: "Now let's climb the musical stairs! Start on red C."
          },
          {
            note: "D4",
            fingerVi: "Ngón 2 · Ngón trỏ",
            fingerEn: "Finger 2 · Index",
            vi: "Bước lên một bậc: bấm Rê (Cam) nào!",
            en: "Step up one note: press orange D!"
          },
          {
            note: "E4",
            fingerVi: "Ngón 3 · Ngón giữa",
            fingerEn: "Finger 3 · Middle",
            vi: "Lên đỉnh bậc 3: bấm Mi (Vàng)!",
            en: "Up to step three: press yellow E!"
          },
          {
            note: "D4",
            fingerVi: "Ngón 2 · Ngón trỏ",
            fingerEn: "Finger 2 · Index",
            vi: "Đi xuống nhẹ nhàng: quay lại Rê (Cam).",
            en: "Walk back down gently: press orange D."
          },
          {
            note: "C4",
            fingerVi: "Ngón 1 · Ngón cái",
            fingerEn: "Finger 1 · Thumb",
            vi: "Nốt cuối cùng về nhà: bấm Đô (Đỏ) nhé con!",
            en: "Last note back home: press red C!"
          }
        ]
      },
      {
        id: "bai-2-fa-sol",
        shortTitle: "Bài 2: Thêm Fa – Sol",
        titleVi: "Bài 2 · Đủ 5 ngón Đô – Rê – Mi – Fa – Sol",
        titleEn: "Lesson 2 · Five Fingers C – D – E – F – G",
        steps: [
          {
            note: "F4",
            fingerVi: "Ngón 4 · Ngón áp út",
            fingerEn: "Finger 4 · Ring",
            vi: "Làm quen bạn mới: dùng Ngón 4 bấm phím Fa màu xanh lá nhé!",
            en: "Meet a new friend: use Finger 4 to press the green F key!"
          },
          {
            note: "G4",
            fingerVi: "Ngón 5 · Ngón út",
            fingerEn: "Finger 5 · Pinky",
            vi: "Và bạn Sol màu xanh dương bằng ngón út (Ngón 5) nào!",
            en: "And press the blue G key with your pinky (Finger 5)!"
          },
          {
            note: "C4",
            fingerVi: "Ngón 1 · Ngón cái",
            fingerEn: "Finger 1 · Thumb",
            vi: "Giờ con đi đều cả 5 ngón tay nhé: 1 — Đô (Đỏ).",
            en: "Now walk all five fingers in order: 1 — red C."
          },
          {
            note: "D4",
            fingerVi: "Ngón 2 · Ngón trỏ",
            fingerEn: "Finger 2 · Index",
            vi: "Ngón 2 — bấm Rê (Cam).",
            en: "Finger 2 — press orange D."
          },
          {
            note: "E4",
            fingerVi: "Ngón 3 · Ngón giữa",
            fingerEn: "Finger 3 · Middle",
            vi: "Ngón 3 — bấm Mi (Vàng).",
            en: "Finger 3 — press yellow E."
          },
          {
            note: "F4",
            fingerVi: "Ngón 4 · Ngón áp út",
            fingerEn: "Finger 4 · Ring",
            vi: "Ngón 4 — bấm Fa (Xanh lá).",
            en: "Finger 4 — press green F."
          },
          {
            note: "G4",
            fingerVi: "Ngón 5 · Ngón út",
            fingerEn: "Finger 5 · Pinky",
            vi: "Ngón 5 — về đích ở Sol (Xanh dương)!",
            en: "Finger 5 — finish strong on blue G!"
          }
        ]
      },
      {
        id: "bai-3-phim-den-sinh-doi",
        shortTitle: "Bài 3: 2 Phím đen",
        titleVi: "Bài 3 · Tìm nhóm 2 phím đen để nhớ nốt Đô",
        titleEn: "Lesson 3 · Find the Two Black Keys",
        steps: [
          {
            note: "C#4",
            fingerVi: "Ngón 2 · Ngón trỏ",
            fingerEn: "Finger 2 · Index",
            vi: "Con nhìn thấy cặp 2 phím đen đứng gần nhau không? Bấm phím đen bên trái (Đô#) nhé!",
            en: "See the pair of two black keys? Press the left black key (C#)!"
          },
          {
            note: "D#4",
            fingerVi: "Ngón 3 · Ngón giữa",
            fingerEn: "Finger 3 · Middle",
            vi: "Giỏi quá! Giờ bấm phím đen bên phải trong cặp đôi đó (Rê#).",
            en: "Great! Now press the right black key in that pair (D#)."
          },
          {
            note: "C4",
            fingerVi: "Ngón 1 · Ngón cái",
            fingerEn: "Finger 1 · Thumb",
            vi: "Bí kíp của cô nè: ngay dưới bên trái cặp 2 phím đen luôn là nốt Đô! Con bấm Đô nào.",
            en: "Teacher's secret: right below the left of two black keys is always C! Press C now."
          },
          {
            note: "C#5",
            fingerVi: "Ngón 2 · Ngón trỏ",
            fingerEn: "Finger 2 · Index",
            vi: "Thử tìm cặp 2 phím đen ở quãng cao bên phải nhé: bấm Đô# cao!",
            en: "Find the higher pair of two black keys on the right: press high C#!"
          },
          {
            note: "D#5",
            fingerVi: "Ngón 3 · Ngón giữa",
            fingerEn: "Finger 3 · Middle",
            vi: "Bấm tiếp phím đen Rê# cao ngay bên cạnh.",
            en: "Press high D# right next to it."
          },
          {
            note: "C5",
            fingerVi: "Ngón 1 · Ngón cái",
            fingerEn: "Finger 1 · Thumb",
            vi: "Đố con nốt Đô cao ở đâu? Ngay dưới cặp 2 phím đen đó — bấm Đô cao nào!",
            en: "Where is high C? Right below those two black keys — press high C!"
          }
        ]
      },
      {
        id: "bai-4-hop-am-do-truong",
        shortTitle: "Bài 4: Hợp âm Đô",
        titleVi: "Bài 4 · Rải hợp âm Đô Trưởng vui tươi",
        titleEn: "Lesson 4 · C Major Arpeggio",
        steps: [
          {
            note: "C4",
            fingerVi: "Ngón 1 · Ngón cái",
            fingerEn: "Finger 1 · Thumb",
            vi: "Hợp âm Đô Trưởng gồm 3 nốt nhảy cách: Đô – Mi – Sol. Bắt đầu bấm Đô (Đỏ)!",
            en: "A C Major chord skips keys: C – E – G. Start by pressing red C!"
          },
          {
            note: "E4",
            fingerVi: "Ngón 3 · Ngón giữa",
            fingerEn: "Finger 3 · Middle",
            vi: "Nhảy qua Rê, bấm ngay Mi (Vàng) bằng Ngón 3.",
            en: "Skip D and press yellow E with Finger 3."
          },
          {
            note: "G4",
            fingerVi: "Ngón 5 · Ngón út",
            fingerEn: "Finger 5 · Pinky",
            vi: "Nhảy qua Fa, bấm Sol (Xanh dương) bằng Ngón 5!",
            en: "Skip F and press blue G with Finger 5!"
          },
          {
            note: "C5",
            fingerVi: "Ngón 1 hoặc 5",
            fingerEn: "Finger 1 or 5",
            vi: "Và nhảy lên nốt Đô cao (Đỏ) để tạo tiếng ngân sáng rỡ!",
            en: "Jump up to high red C for a bright finish!"
          },
          {
            note: "G4",
            fingerVi: "Ngón 5 · Ngón út",
            fingerEn: "Finger 5 · Pinky",
            vi: "Quay xuống Sol (Xanh dương).",
            en: "Come back down to blue G."
          },
          {
            note: "E4",
            fingerVi: "Ngón 3 · Ngón giữa",
            fingerEn: "Finger 3 · Middle",
            vi: "Xuống Mi (Vàng).",
            en: "Down to yellow E."
          },
          {
            note: "C4",
            fingerVi: "Ngón 1 · Ngón cái",
            fingerEn: "Finger 1 · Thumb",
            vi: "Và kết thúc êm ái ở Đô (Đỏ)!",
            en: "And land softly on red C!"
          }
        ]
      },
      {
        id: "bai-5-cau-nhac-dau-tien",
        shortTitle: "Bài 5: Câu nhạc đầu tiên",
        titleVi: "Bài 5 · Ghép câu đầu bài Kìa Con Bướm Vàng",
        titleEn: "Lesson 5 · First Melody Phrase",
        steps: [
          { note: "C4", fingerVi: "Ngón 1", fingerEn: "Finger 1", vi: "Cùng đánh câu đầu 'Kìa con bướm vàng' nào! Nốt 1: Đô (Đỏ).", en: "Let's play our first melody phrase! Note 1: red C." },
          { note: "D4", fingerVi: "Ngón 2", fingerEn: "Finger 2", vi: "Nốt 2: Rê (Cam) — 'con'.", en: "Note 2: orange D." },
          { note: "E4", fingerVi: "Ngón 3", fingerEn: "Finger 3", vi: "Nốt 3: Mi (Vàng) — 'bướm'.", en: "Note 3: yellow E." },
          { note: "C4", fingerVi: "Ngón 1", fingerEn: "Finger 1", vi: "Nốt 4: quay lại Đô (Đỏ) — 'vàng'!", en: "Note 4: back to red C!" },
          { note: "E4", fingerVi: "Ngón 3", fingerEn: "Finger 3", vi: "Câu tiếp theo 'Xòe đôi cánh': bắt đầu ở Mi (Vàng).", en: "Next phrase: start on yellow E." },
          { note: "F4", fingerVi: "Ngón 4", fingerEn: "Finger 4", vi: "Lên Fa (Xanh lá) bằng Ngón 4.", en: "Step up to green F with Finger 4." },
          { note: "G4", fingerVi: "Ngón 5", fingerEn: "Finger 5", vi: "Và ngân dài ở Sol (Xanh dương) bằng Ngón 5! Giỏi lắm!", en: "And hold blue G with Finger 5! Well done!" }
        ]
      }
    ];

    return {
      getAllLessons: function () { return LESSONS.slice(); },
      getDefaultLesson: function () { return LESSONS[0]; },
      getLessonById: function (id) {
        return LESSONS.find(function (l) { return l.id === id; }) || null;
      }
    };
  })();

  /* Giọng cô giáo Cá chất lượng studio (file MP3 thu sẵn, chạy mượt offline trên iPad) */
  const VoiceCoach = (function () {
    const VOICE_FILES = {
      c: "audio/voice/cue_c.mp3",
      d: "audio/voice/cue_d.mp3",
      e: "audio/voice/cue_e.mp3",
      f: "audio/voice/cue_f.mp3",
      g: "audio/voice/cue_g.mp3",
      black: "audio/voice/cue_black.mp3",
      wrong: "audio/voice/cue_wrong.mp3",
      win: "audio/voice/cue_win.mp3",
      praise_1: "audio/voice/praise_1.mp3",
      praise_2: "audio/voice/praise_2.mp3",
      praise_3: "audio/voice/praise_3.mp3"
    };

    let enabled = true;
    let currentAudio = null;
    let onSpeakingChange = null;

    function setSpeaking(flag) {
      if (typeof onSpeakingChange === "function") {
        onSpeakingChange(Boolean(flag));
      }
    }

    function stop() {
      if (currentAudio) {
        try {
          currentAudio.pause();
          currentAudio.currentTime = 0;
        } catch (err) {}
        currentAudio = null;
      }
      setSpeaking(false);
    }

    function playCue(cueKey) {
      stop();
      if (!enabled) return;
      const srcUrl = VOICE_FILES[cueKey];
      if (!srcUrl) return;
      try {
        const el = new global.Audio(srcUrl);
        el.setAttribute("playsinline", "true");
        el.volume = 0.95;
        currentAudio = el;
        setSpeaking(true);
        el.addEventListener("ended", function () {
          if (currentAudio === el) {
            currentAudio = null;
            setSpeaking(false);
          }
        });
        el.addEventListener("error", function () {
          if (currentAudio === el) {
            currentAudio = null;
            setSpeaking(false);
          }
        });
        const p = el.play();
        if (p && typeof p.catch === "function") {
          p.catch(function () { setSpeaking(false); });
        }
      } catch (err) {
        setSpeaking(false);
      }
    }

    function noteToCueKey(noteId) {
      if (!noteId) return null;
      if (noteId.indexOf("#") !== -1) return "black";
      const letter = noteId.charAt(0).toLowerCase();
      return VOICE_FILES[letter] ? letter : "c";
    }

    return {
      setEnabled: function (val) {
        enabled = Boolean(val);
        if (!enabled) stop();
      },
      isEnabled: function () { return enabled; },
      setSpeakingListener: function (fn) { onSpeakingChange = fn; },
      playForNote: function (noteId) { playCue(noteToCueKey(noteId)); },
      playCue: playCue,
      stop: stop,
      speakStep: function (noteId) { playCue(noteToCueKey(noteId)); }
    };
  })();

  /* ------------------------------------------------------------------------
     3. AUDIO ENGINE — Web Audio API + HTML5 WAV cho iPad/iPhone
     ------------------------------------------------------------------------ */
  function isAppleTouchDevice() {
    const ua = (global.navigator && global.navigator.userAgent) || "";
    const platform = (global.navigator && global.navigator.platform) || "";
    const touchPoints = (global.navigator && global.navigator.maxTouchPoints) || 0;
    return /iPad|iPhone|iPod/i.test(ua) || (platform === "MacIntel" && touchPoints > 1);
  }

  function createHtmlAudioEngine(options) {
    let volume = (options && typeof options.initialVolume === "number") ? options.initialVolume : 0.75;
    let muted = Boolean(options && options.initialMuted);
    let unlocked = false;
    const wavCache = new Map();
    const activePlayers = new Map();
    const unlockListeners = [];

    function generatePianoWavUrl(frequency) {
      const sampleRate = 22050;
      const durationSec = 1.45;
      const numSamples = Math.floor(sampleRate * durationSec);
      const buffer = new ArrayBuffer(44 + numSamples * 2);
      const view = new DataView(buffer);

      function writeStr(offset, str) {
        for (let i = 0; i < str.length; i += 1) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      }

      writeStr(0, "RIFF");
      view.setUint32(4, 36 + numSamples * 2, true);
      writeStr(8, "WAVE");
      writeStr(12, "fmt ");
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeStr(36, "data");
      view.setUint32(40, numSamples * 2, true);

      const twoPiF = 2 * Math.PI * frequency;
      for (let i = 0; i < numSamples; i += 1) {
        const t = i / sampleRate;
        const attack = t < 0.008 ? t / 0.008 : 1;
        const decay = Math.exp(-2.6 * t);
        const h1 = Math.sin(twoPiF * t);
        const h2 = 0.32 * Math.sin(twoPiF * 2 * t) * Math.exp(-4.2 * t);
        const h3 = 0.14 * Math.sin(twoPiF * 3 * t) * Math.exp(-6.5 * t);
        const h4 = 0.05 * Math.sin(twoPiF * 4 * t) * Math.exp(-9.0 * t);
        let sample = (h1 + h2 + h3 + h4) * attack * decay * 0.62;
        if (sample > 1) sample = 1;
        if (sample < -1) sample = -1;
        view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
      }

      const blob = new Blob([buffer], { type: "audio/wav" });
      return global.URL.createObjectURL(blob);
    }

    function getWavUrl(noteId) {
      if (!wavCache.has(noteId)) {
        wavCache.set(noteId, generatePianoWavUrl(NoteCatalog.toFrequency(noteId)));
      }
      return wavCache.get(noteId);
    }

    function notifyUnlocked() {
      if (unlocked) return;
      unlocked = true;
      unlockListeners.forEach(function (cb) { cb(); });
    }

    function configureSession() {
      try {
        if (global.navigator && global.navigator.audioSession) {
          global.navigator.audioSession.type = "playback";
        }
      } catch (err) {}
    }

    function stopPlayer(entry) {
      if (!entry) return;
      if (entry.fadeTimer) {
        global.clearInterval(entry.fadeTimer);
        entry.fadeTimer = null;
      }
      const el = entry.el;
      let step = 0;
      const startVol = el.volume;
      entry.fadeTimer = global.setInterval(function () {
        step += 1;
        try { el.volume = startVol * Math.max(0, 1 - step / 5); } catch (err) {}
        if (step >= 5) {
          global.clearInterval(entry.fadeTimer);
          entry.fadeTimer = null;
          try { el.pause(); el.currentTime = 0; } catch (err) {}
        }
      }, 28);
    }

    function playNote(noteId, velocity) {
      configureSession();
      const url = getWavUrl(noteId);
      const vel = typeof velocity === "number" ? velocity : 0.9;
      const el = new global.Audio(url);
      el.setAttribute("playsinline", "true");
      el.volume = muted ? 0 : Math.max(0, Math.min(1, volume * vel));

      if (activePlayers.has(noteId)) {
        stopPlayer(activePlayers.get(noteId));
        activePlayers.delete(noteId);
      }

      const entry = { el: el, fadeTimer: null };
      activePlayers.set(noteId, entry);

      try {
        const p = el.play();
        if (p && typeof p.then === "function") {
          p.then(notifyUnlocked).catch(function () {});
        } else {
          notifyUnlocked();
        }
      } catch (err) {}
    }

    return {
      unlock: function () { configureSession(); return true; },
      playNote: playNote,
      stopNote: function (noteId) {
        const entry = activePlayers.get(noteId);
        if (!entry) return;
        stopPlayer(entry);
        activePlayers.delete(noteId);
      },
      stopAll: function () {
        activePlayers.forEach(function (entry) { stopPlayer(entry); });
        activePlayers.clear();
      },
      setVolume: function (nextVolume) {
        volume = Math.max(0, Math.min(1, nextVolume));
        if (volume > 0 && muted) muted = false;
      },
      setMuted: function (nextMuted) {
        muted = Boolean(nextMuted);
        if (muted) {
          activePlayers.forEach(function (entry) { stopPlayer(entry); });
          activePlayers.clear();
        }
      },
      getVolume: function () { return volume; },
      isMuted: function () { return muted; },
      isUnlocked: function () { return unlocked; },
      setProvider: function () {},
      onUnlock: function (listener) { unlockListeners.push(listener); }
    };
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
        filter.frequency.setValueAtTime(Math.min(frequency * 7.5, 9000), now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(Math.min(frequency * 2.6, 2600), 260), now + 0.55);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.36 * vel, now + 0.012);
        env.gain.exponentialRampToValueAtTime(0.18 * vel, now + 0.24);
        env.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);

        const osc1 = ctx.createOscillator();
        osc1.type = "triangle";
        osc1.frequency.setValueAtTime(frequency, now);

        const osc2 = ctx.createOscillator();
        osc2.type = "sine";
        osc2.frequency.setValueAtTime(frequency * 2, now);
        osc2.detune.setValueAtTime(2.5, now);

        const osc3 = ctx.createOscillator();
        osc3.type = "sine";
        osc3.frequency.setValueAtTime(frequency * 3, now);
        osc3.detune.setValueAtTime(-2, now);

        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.22, now);
        const g3 = ctx.createGain();
        g3.gain.setValueAtTime(0.07, now);

        osc1.connect(filter);
        osc2.connect(g2); g2.connect(filter);
        osc3.connect(g3); g3.connect(filter);
        filter.connect(env);
        env.connect(destination);

        osc1.start(now);
        osc2.start(now);
        osc3.start(now);

        let stopped = false;
        return {
          stop: function (customRelease) {
            if (stopped) return;
            stopped = true;
            const rel = typeof customRelease === "number" ? customRelease : 0.22;
            const t = ctx.currentTime;
            try {
              env.gain.cancelScheduledValues(t);
              env.gain.setValueAtTime(Math.max(env.gain.value, 0.0001), t);
              env.gain.exponentialRampToValueAtTime(0.0001, t + rel);
              const endAt = t + rel + 0.03;
              osc1.stop(endAt); osc2.stop(endAt); osc3.stop(endAt);
            } catch (err) {}
          }
        };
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

    function ensureContext() {
      if (!ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        try { ctx = new AudioCtx({ latencyHint: "interactive" }); } catch (err) { ctx = new AudioCtx(); }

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
      if (audioCtx.state !== "running") {
        try {
          const res = audioCtx.resume();
          if (res && typeof res.then === "function") {
            res.then(function () { if (audioCtx.state === "running") notifyUnlocked(); }).catch(function () {});
          }
        } catch (err) {}
      } else {
        notifyUnlocked();
      }
      return true;
    }

    function applyGain() {
      if (!masterGain || !ctx) return;
      masterGain.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, 0.015);
    }

    return {
      unlock: unlock,
      playNote: function (noteId, velocity) {
        const audioCtx = ensureContext();
        if (!audioCtx) return;
        if (audioCtx.state !== "running") {
          try {
            const res = audioCtx.resume();
            if (res && typeof res.then === "function") {
              res.then(notifyUnlocked).catch(function () {});
            }
          } catch (err) {}
        } else {
          notifyUnlocked();
        }
        if (activeVoices.has(noteId)) {
          activeVoices.get(noteId).stop(0.05);
          activeVoices.delete(noteId);
        }
        const voice = provider.startVoice(audioCtx, compressor, noteId, NoteCatalog.toFrequency(noteId), velocity);
        activeVoices.set(noteId, voice);
      },
      stopNote: function (noteId) {
        const voice = activeVoices.get(noteId);
        if (!voice) return;
        voice.stop(0.24);
        activeVoices.delete(noteId);
      },
      stopAll: function () {
        activeVoices.forEach(function (voice) { voice.stop(0.08); });
        activeVoices.clear();
      },
      setVolume: function (nextVolume) {
        volume = Math.max(0, Math.min(1, nextVolume));
        if (volume > 0 && muted) muted = false;
        applyGain();
      },
      setMuted: function (nextMuted) {
        muted = Boolean(nextMuted);
        applyGain();
      },
      getVolume: function () { return volume; },
      isMuted: function () { return muted; },
      isUnlocked: function () { return unlocked; },
      setProvider: function (nextProvider) {
        activeVoices.forEach(function (v) { v.stop(0.08); });
        activeVoices.clear();
        provider = nextProvider;
      },
      onUnlock: function (listener) { unlockListeners.push(listener); }
    };
  }

  /* ------------------------------------------------------------------------
     4. KEYBOARD CONTROLLER — 2 quãng tám, đa điểm, nhãn Đô-Rê-Mi & cầu vồng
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
    let noteLabelMode = config.initialNoteLabelMode || "solfege"; // 'solfege' | 'scientific' | 'hidden'
    let rainbowEnabled = config.initialRainbow !== false;
    let layoutMode = "standard"; // 'standard' (24 phím) | 'toddler' (7 phím lớn)

    const noteToElement = new Map();
    const shortcutToNote = new Map();
    const noteToShortcut = new Map();
    const activeSourcesByNote = new Map();
    const pointerToNote = new Map();
    const pressedComputerKeys = new Set();

    function buildKeySpecs(startOctave) {
      const specs = [];
      if (layoutMode === "toddler") {
        OCTAVE_WHITE_NOTES.forEach(function (noteName, idx) {
          specs.push({ noteId: noteName + startOctave, isBlack: false, shortcut: LOWER_WHITE_KEYS[idx] });
        });
        return specs;
      }
      for (let octIndex = 0; octIndex < 2; octIndex += 1) {
        const octave = startOctave + octIndex;
        const whiteShortcuts = octIndex === 0 ? LOWER_WHITE_KEYS : UPPER_WHITE_KEYS;
        const blackShortcuts = octIndex === 0 ? LOWER_BLACK_KEYS : UPPER_BLACK_KEYS;

        OCTAVE_WHITE_NOTES.forEach(function (noteName, idx) {
          specs.push({ noteId: noteName + octave, isBlack: false, shortcut: whiteShortcuts[idx] });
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
      btn.style.setProperty("--key-color", NoteCatalog.getRainbowColor(spec.noteId));
      btn.setAttribute("aria-label", "Nốt " + NoteCatalog.formatLabel(spec.noteId, "solfege") + " " + spec.noteId);

      const shortcutEl = document.createElement("span");
      shortcutEl.className = "key-shortcut";
      shortcutEl.textContent = spec.shortcut;

      const noteEl = document.createElement("span");
      noteEl.className = "key-note-label";
      const labelText = NoteCatalog.formatLabel(spec.noteId, noteLabelMode);
      noteEl.textContent = labelText;
      noteEl.classList.toggle("is-hidden", noteLabelMode === "hidden");

      btn.appendChild(shortcutEl);
      btn.appendChild(noteEl);

      if (!spec.isBlack) {
        const rainbowBar = document.createElement("span");
        rainbowBar.className = "key-rainbow-bar";
        rainbowBar.setAttribute("aria-hidden", "true");
        btn.appendChild(rainbowBar);
      }

      noteToElement.set(spec.noteId, btn);
      shortcutToNote.set(spec.shortcut.toLowerCase(), spec.noteId);
      noteToShortcut.set(spec.noteId, spec.shortcut);
      return btn;
    }

    function refreshLabels() {
      noteToElement.forEach(function (btn, noteId) {
        const noteEl = btn.querySelector(".key-note-label");
        if (!noteEl) return;
        noteEl.textContent = NoteCatalog.formatLabel(noteId, noteLabelMode);
        noteEl.classList.toggle("is-hidden", noteLabelMode === "hidden");
      });
    }

    function render() {
      releaseAllNotes();
      container.innerHTML = "";
      container.classList.toggle("has-rainbow", rainbowEnabled || layoutMode === "toddler");
      container.classList.toggle("is-toddler", layoutMode === "toddler");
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
        onNoteStart(noteId, Array.from(activeSourcesByNote.keys()));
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
          onNoteEnd(noteId, Array.from(activeSourcesByNote.keys()));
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
        if (typeof onNoteEnd === "function") onNoteEnd(noteId, []);
      });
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

    function ensureKeyVisible(keyEl) {
      if (!scrollArea || !keyEl || scrollArea.scrollWidth <= scrollArea.clientWidth + 4) return;
      const areaRect = scrollArea.getBoundingClientRect();
      const keyRect = keyEl.getBoundingClientRect();
      if (keyRect.left < areaRect.left + 20 || keyRect.right > areaRect.right - 20) {
        const targetLeft = keyEl.offsetLeft - scrollArea.clientWidth / 2 + keyEl.offsetWidth / 2;
        scrollArea.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
      }
    }

    container.addEventListener("pointerdown", function (event) {
      const keyEl = event.target.closest("[data-note]");
      if (!keyEl || !container.contains(keyEl)) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const noteId = keyEl.dataset.note;
      pointerToNote.set(event.pointerId, noteId);
      pressNote(noteId, "ptr:" + event.pointerId);
    });

    function handlePointerEnd(event) {
      const noteId = pointerToNote.get(event.pointerId);
      if (!noteId) return;
      pointerToNote.delete(event.pointerId);
      releaseNote(noteId, "ptr:" + event.pointerId);
    }
    global.addEventListener("pointerup", handlePointerEnd);
    global.addEventListener("pointercancel", handlePointerEnd);

    global.addEventListener("keydown", function (event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.key === "-" || event.key === "_") { event.preventDefault(); setBaseOctave(baseOctave - 1); return; }
      if (event.key === "=" || event.key === "+") { event.preventDefault(); setBaseOctave(baseOctave + 1); return; }

      const keyChar = event.key.toLowerCase();
      const noteId = shortcutToNote.get(keyChar);
      if (!noteId || event.repeat || pressedComputerKeys.has(keyChar)) return;
      event.preventDefault();
      pressedComputerKeys.add(keyChar);
      pressNote(noteId, "kbd:" + keyChar);
    });

    global.addEventListener("keyup", function (event) {
      const keyChar = event.key.toLowerCase();
      if (!pressedComputerKeys.has(keyChar)) return;
      pressedComputerKeys.delete(keyChar);
      const noteId = shortcutToNote.get(keyChar);
      if (noteId) releaseNote(noteId, "kbd:" + keyChar);
    });
    global.addEventListener("blur", releaseAllNotes);
    global.addEventListener("pagehide", releaseAllNotes);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) releaseAllNotes();
    });

    render();

    return {
      shiftOctave: function (delta) { return setBaseOctave(baseOctave + delta); },
      setBaseOctave: setBaseOctave,
      getOctaveRange: getOctaveRange,
      setNoteLabelMode: function (mode) {
        noteLabelMode = mode;
        refreshLabels();
      },
      setRainbowEnabled: function (enabled) {
        rainbowEnabled = Boolean(enabled);
        container.classList.toggle("has-rainbow", rainbowEnabled || layoutMode === "toddler");
      },
      setLayoutMode: function (nextLayout) {
        const normalized = nextLayout === "toddler" ? "toddler" : "standard";
        if (normalized === layoutMode) return;
        layoutMode = normalized;
        render();
      },
      setTargetNote: function (noteId) {
        noteToElement.forEach(function (el) { el.classList.remove("is-target"); });
        if (!noteId) return false;
        const el = noteToElement.get(noteId);
        if (!el) return false;
        el.classList.add("is-target");
        ensureKeyVisible(el);
        return true;
      },
      flashWrongNote: function (noteId) {
        const el = noteToElement.get(noteId);
        if (!el) return;
        el.classList.add("is-wrong");
        global.setTimeout(function () { el.classList.remove("is-wrong"); }, 280);
      },
      getShortcutForNote: function (noteId) { return noteToShortcut.get(noteId) || ""; },
      hasNote: function (noteId) { return noteToElement.has(noteId); },
      scrollToSide: function (side) {
        if (!scrollArea) return;
        scrollArea.scrollTo({ left: side === "high" ? scrollArea.scrollWidth : 0, behavior: "smooth" });
      },
      triggerVisualNote: function (noteId, durationMs) {
        const el = noteToElement.get(noteId);
        if (!el) return;
        el.classList.add("is-active");
        global.setTimeout(function () {
          if (!activeSourcesByNote.has(noteId)) el.classList.remove("is-active");
        }, durationMs);
      }
    };
  }

  /* ------------------------------------------------------------------------
     5. PRACTICE CONTROLLER — Chơi tự do, Tập theo bài & chấm 1-3 sao
     ------------------------------------------------------------------------ */
  function calculateStars(accuracy) {
    if (accuracy >= 95) return 3;
    if (accuracy >= 80) return 2;
    return 1;
  }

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
      const attempts = correctCount + wrongCount;
      const accuracy = attempts > 0 ? Math.round((correctCount / attempts) * 100) : 100;
      return {
        mode: mode,
        song: song,
        currentIndex: currentIndex,
        totalNotes: total,
        expectedNote: expectedStep ? expectedStep.note : null,
        correctCount: correctCount,
        wrongCount: wrongCount,
        accuracy: accuracy,
        starsEarned: completed ? calculateStars(accuracy) : 0,
        completed: completed,
        lastFeedback: lastFeedback
      };
    }

    function emit() {
      if (typeof onStateChange === "function") onStateChange(getState());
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
        if (nextMode !== "free" && nextMode !== "practice" && nextMode !== "lesson" && nextMode !== "toddler") return;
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
          const st = getState();
          return { matched: true, completed: completed, accuracy: st.accuracy, starsEarned: st.starsEarned };
        }
        wrongCount += 1;
        lastFeedback = { type: "wrong", played: noteId, expected: expected };
        emit();
        return { matched: false, expected: expected };
      }
    };
  }

  /* ------------------------------------------------------------------------
     6. STORAGE ADAPTER — localStorage (prefs) + IndexedDB (DaKhucPianoDB v1)
        Thiết kế 1-1 với Cloudflare D1 (profiles, practice_progress, daily_streaks, recordings)
     ------------------------------------------------------------------------ */
  const StorageAdapter = (function () {
    const PREFS_KEY = "finney_piano_prefs_v1";
    const LEGACY_PREFS_KEYS = ["da_khuc_piano_prefs_v2", "da_khuc_piano_local_v1"];
    const FALLBACK_DATA_KEY = "finney_piano_data_v1";
    const LEGACY_DATA_KEY = "da_khuc_piano_data_v2";
    const PROFILE_ID = "local-default";
    const DB_NAME = "FinneyPianoDB";
    const LEGACY_DB_NAME = "DaKhucPianoDB";
    const DB_VERSION = 1;

    let db = null;
    const readyListeners = [];
    const memory = {
      prefs: {
        volume: 0.75,
        muted: false,
        baseOctave: 4,
        noteLabelMode: "solfege",
        rainbowKeys: true,
        previewSpeed: 1
      },
      progress: {},
      streaks: {}
    };

    function getLocalDateStr(dateObj) {
      const d = dateObj || new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return y + "-" + m + "-" + day;
    }

    function loadPrefsSync() {
      try {
        if (global.localStorage) {
          let raw = global.localStorage.getItem(PREFS_KEY);
          if (!raw) {
            for (let i = 0; i < LEGACY_PREFS_KEYS.length; i += 1) {
              const legacyRaw = global.localStorage.getItem(LEGACY_PREFS_KEYS[i]);
              if (legacyRaw) {
                const legacyParsed = JSON.parse(legacyRaw);
                const migratedPrefs = legacyParsed.prefs || legacyParsed;
                memory.prefs = Object.assign({}, memory.prefs, migratedPrefs);
                global.localStorage.setItem(PREFS_KEY, JSON.stringify(memory.prefs));
                raw = "migrated";
                break;
              }
            }
          } else {
            memory.prefs = Object.assign({}, memory.prefs, JSON.parse(raw));
          }

          let rawData = global.localStorage.getItem(FALLBACK_DATA_KEY);
          if (!rawData) {
            const legacyDataRaw = global.localStorage.getItem(LEGACY_DATA_KEY);
            if (legacyDataRaw) {
              rawData = legacyDataRaw;
              global.localStorage.setItem(FALLBACK_DATA_KEY, legacyDataRaw);
            }
          }
          if (rawData) {
            const parsed = JSON.parse(rawData);
            if (parsed.progress) memory.progress = parsed.progress;
            if (parsed.streaks) memory.streaks = parsed.streaks;
          }
        }
      } catch (err) {}
      return Object.assign({}, memory.prefs);
    }

    function persistFallbackData() {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(FALLBACK_DATA_KEY, JSON.stringify({
            progress: memory.progress,
            streaks: memory.streaks
          }));
        }
      } catch (err) {}
    }

    function savePreferences(partial) {
      memory.prefs = Object.assign({}, memory.prefs, partial);
      try {
        if (global.localStorage) {
          global.localStorage.setItem(PREFS_KEY, JSON.stringify(memory.prefs));
        }
      } catch (err) {}
    }

    function openIndexedDB() {
      if (!global.indexedDB) return;
      try {
        const req = global.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = function (event) {
          const idb = event.target.result;
          if (!idb.objectStoreNames.contains("profiles")) {
            idb.createObjectStore("profiles", { keyPath: "id" });
          }
          if (!idb.objectStoreNames.contains("practice_progress")) {
            const pStore = idb.createObjectStore("practice_progress", { keyPath: "id" });
            pStore.createIndex("by_profile", "profile_id", { unique: false });
          }
          if (!idb.objectStoreNames.contains("daily_streaks")) {
            const sStore = idb.createObjectStore("daily_streaks", { keyPath: "id" });
            sStore.createIndex("by_profile", "profile_id", { unique: false });
          }
          if (!idb.objectStoreNames.contains("recordings")) {
            const rStore = idb.createObjectStore("recordings", { keyPath: "id" });
            rStore.createIndex("by_profile", "profile_id", { unique: false });
          }
        };
        req.onsuccess = function (event) {
          db = event.target.result;
          hydrateFromIndexedDB();
        };
      } catch (err) {}
    }

    function hydrateFromIndexedDB() {
      if (!db) return;
      try {
        const tx = db.transaction(["practice_progress", "daily_streaks"], "readonly");
        const pReq = tx.objectStore("practice_progress").getAll();
        const sReq = tx.objectStore("daily_streaks").getAll();
        tx.oncomplete = function () {
          (pReq.result || []).forEach(function (row) {
            if (row.profile_id === PROFILE_ID) {
              memory.progress[row.song_id] = row;
            }
          });
          (sReq.result || []).forEach(function (row) {
            if (row.profile_id === PROFILE_ID) {
              memory.streaks[row.practice_date] = row;
            }
          });
          migrateLegacyIndexedDB(function () {
            readyListeners.forEach(function (cb) { cb(); });
          });
        };
      } catch (err) {}
    }

    function migrateLegacyIndexedDB(done) {
      if (!global.indexedDB || !db) { done(); return; }
      try {
        const req = global.indexedDB.open(LEGACY_DB_NAME);
        req.onsuccess = function (event) {
          const legacyDb = event.target.result;
          const stores = ["practice_progress", "daily_streaks"].filter(function (s) {
            return legacyDb.objectStoreNames.contains(s);
          });
          if (stores.length === 0) {
            legacyDb.close();
            done();
            return;
          }
          const tx = legacyDb.transaction(stores, "readonly");
          const pReq = stores.indexOf("practice_progress") !== -1 ? tx.objectStore("practice_progress").getAll() : null;
          const sReq = stores.indexOf("daily_streaks") !== -1 ? tx.objectStore("daily_streaks").getAll() : null;
          tx.oncomplete = function () {
            let changed = false;
            if (pReq && pReq.result) {
              pReq.result.forEach(function (row) {
                if (row.profile_id === PROFILE_ID && !memory.progress[row.song_id]) {
                  memory.progress[row.song_id] = row;
                  putIDB("practice_progress", row);
                  changed = true;
                }
              });
            }
            if (sReq && sReq.result) {
              sReq.result.forEach(function (row) {
                if (row.profile_id === PROFILE_ID && !memory.streaks[row.practice_date]) {
                  memory.streaks[row.practice_date] = row;
                  putIDB("daily_streaks", row);
                  changed = true;
                }
              });
            }
            if (changed) persistFallbackData();
            legacyDb.close();
            done();
          };
          tx.onerror = function () { legacyDb.close(); done(); };
        };
        req.onerror = function () { done(); };
      } catch (err) {
        done();
      }
    }

    function putIDB(storeName, record) {
      if (!db) return;
      try {
        const tx = db.transaction([storeName], "readwrite");
        tx.objectStore(storeName).put(record);
      } catch (err) {}
    }

    function savePracticeResult(summary) {
      const nowIso = new Date().toISOString();
      const prev = memory.progress[summary.songId] || {
        id: PROFILE_ID + ":" + summary.songId,
        profile_id: PROFILE_ID,
        song_id: summary.songId,
        completions: 0,
        best_accuracy: 0,
        best_stars: 0
      };

      const accuracy = typeof summary.accuracy === "number" ? summary.accuracy : 100;
      const stars = calculateStars(accuracy);
      const updated = {
        id: PROFILE_ID + ":" + summary.songId,
        profile_id: PROFILE_ID,
        song_id: summary.songId,
        completions: prev.completions + 1,
        best_accuracy: Math.max(prev.best_accuracy || 0, accuracy),
        best_stars: Math.max(prev.best_stars || 0, stars),
        last_played_at: nowIso,
        updated_at: nowIso,
        sync_status: "local"
      };
      memory.progress[summary.songId] = updated;
      putIDB("practice_progress", updated);

      // Ghi nhận chuỗi ngày tập (daily_streaks)
      const today = getLocalDateStr();
      const prevStreak = memory.streaks[today] || {
        id: PROFILE_ID + ":" + today,
        profile_id: PROFILE_ID,
        practice_date: today,
        songs_completed: 0,
        notes_played: 0
      };
      const updatedStreak = {
        id: PROFILE_ID + ":" + today,
        profile_id: PROFILE_ID,
        practice_date: today,
        songs_completed: prevStreak.songs_completed + 1,
        notes_played: prevStreak.notes_played + (summary.correct || 0),
        updated_at: nowIso,
        sync_status: "local"
      };
      memory.streaks[today] = updatedStreak;
      putIDB("daily_streaks", updatedStreak);

      persistFallbackData();
      return updated;
    }

    function getCurrentStreakDays() {
      let count = 0;
      const cursor = new Date();
      for (let i = 0; i < 365; i += 1) {
        const key = getLocalDateStr(cursor);
        if (memory.streaks[key] && memory.streaks[key].songs_completed > 0) {
          count += 1;
        } else if (i === 0) {
          // Chưa tập hôm nay: kiểm tra xem hôm qua có đang giữ chuỗi không
          cursor.setDate(cursor.getDate() - 1);
          continue;
        } else {
          break;
        }
        cursor.setDate(cursor.getDate() - 1);
      }
      return count;
    }

    loadPrefsSync();
    openIndexedDB();

    return {
      loadPreferences: function () { return Object.assign({}, memory.prefs); },
      savePreferences: savePreferences,
      getSongRecord: function (songId) { return memory.progress[songId] || null; },
      savePracticeResult: savePracticeResult,
      getCurrentStreakDays: getCurrentStreakDays,
      onHydrated: function (cb) { readyListeners.push(cb); }
    };
  })();

  /* ------------------------------------------------------------------------
     7. PWA CONTROLLER — Service Worker offline & cài đặt ứng dụng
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
        dom.pwaOfflineBadge.textContent = "Đang chạy chế độ App";
      } else if (global.location.protocol === "https:" || global.location.hostname === "localhost" || global.location.hostname === "127.0.0.1") {
        dom.pwaOfflineBadge.textContent = "Sẵn sàng chạy offline";
      } else {
        dom.pwaOfflineBadge.textContent = "Chạy trực tiếp cục bộ";
      }
    }

    function updateInstallBtn() {
      if (!dom.installAppBtn) return;
      if (isStandalone()) {
        dom.installAppBtn.classList.add("is-hidden");
        return;
      }
      dom.installAppBtn.classList.remove("is-hidden");
      dom.installAppLabel.textContent = deferredPrompt ? "Cài ngay lên máy" : "Cài ứng dụng";
    }

    function openModal() { if (dom.installModal) dom.installModal.classList.remove("is-hidden"); }
    function closeModal() { if (dom.installModal) dom.installModal.classList.add("is-hidden"); }

    const canSW = "serviceWorker" in global.navigator &&
      (global.location.protocol === "https:" || global.location.hostname === "localhost" || global.location.hostname === "127.0.0.1");
    if (canSW) {
      global.navigator.serviceWorker.register("./sw.js").then(updateOfflineBadge).catch(function () {});
    }

    global.addEventListener("beforeinstallprompt", function (event) {
      event.preventDefault();
      deferredPrompt = event;
      updateInstallBtn();
    });
    global.addEventListener("appinstalled", function () {
      deferredPrompt = null;
      updateInstallBtn();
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
            updateInstallBtn();
          }).catch(function () {});
        } else {
          openModal();
        }
      });
    }
    if (dom.closeInstallModalBtn) dom.closeInstallModalBtn.addEventListener("click", closeModal);
    if (dom.confirmInstallModalBtn) dom.confirmInstallModalBtn.addEventListener("click", closeModal);
    if (dom.installModal) {
      dom.installModal.addEventListener("click", function (e) { if (e.target === dom.installModal) closeModal(); });
    }

    updateInstallBtn();
    updateOfflineBadge();
    return { isStandalone: isStandalone };
  }

  /* ------------------------------------------------------------------------
     8. PIANO APP — Kết nối toàn bộ giao diện UIUX_Core
     ------------------------------------------------------------------------ */
  function initPianoApp() {
    const dom = {
      streakBadge: document.getElementById("streak-badge"),
      kidModeBtn: document.getElementById("kid-mode-btn"),
      audioStatus: document.getElementById("audio-status"),
      audioStatusText: document.getElementById("audio-status-text"),
      ipadMuteHint: document.getElementById("ipad-mute-hint"),
      dismissMuteHintBtn: document.getElementById("dismiss-mute-hint-btn"),
      installAppBtn: document.getElementById("install-app-btn"),
      installAppLabel: document.getElementById("install-app-label"),
      installModal: document.getElementById("install-modal"),
      closeInstallModalBtn: document.getElementById("close-install-modal-btn"),
      confirmInstallModalBtn: document.getElementById("confirm-install-modal-btn"),
      pwaOfflineBadge: document.getElementById("pwa-offline-badge"),
      openPrivacyBtn: document.getElementById("open-privacy-btn"),
      privacyModal: document.getElementById("privacy-modal"),
      closePrivacyModalBtn: document.getElementById("close-privacy-modal-btn"),
      confirmPrivacyModalBtn: document.getElementById("confirm-privacy-modal-btn"),
      modeFreeBtn: document.getElementById("mode-free-btn"),
      modePracticeBtn: document.getElementById("mode-practice-btn"),
      modeLessonBtn: document.getElementById("mode-lesson-btn"),
      modeToddlerBtn: document.getElementById("mode-toddler-btn"),
      toddlerPanel: document.getElementById("toddler-panel"),
      toddlerFinneyImg: document.getElementById("toddler-finney-img"),
      toddlerMessage: document.getElementById("toddler-message"),
      toddlerNotePill: document.getElementById("toddler-note-pill"),
      lessonPanel: document.getElementById("lesson-panel"),
      lessonSelector: document.getElementById("lesson-selector"),
      langButtons: Array.from(document.querySelectorAll(".lang-btn")),
      voiceCoachBtn: document.getElementById("voice-coach-btn"),
      coachAvatarBtn: document.getElementById("coach-avatar-btn"),
      coachAvatarImg: document.getElementById("coach-avatar-img"),
      finneySparkles: document.getElementById("finney-sparkles"),
      coachPraisePill: document.getElementById("coach-praise-pill"),
      listenHintBtn: document.getElementById("listen-hint-btn"),
      restartLessonBtn: document.getElementById("restart-lesson-btn"),
      lessonTitleLabel: document.getElementById("lesson-title-label"),
      lessonProgressBadge: document.getElementById("lesson-progress-badge"),
      lessonFingerBadge: document.getElementById("lesson-finger-badge"),
      coachPromptVi: document.getElementById("coach-prompt-vi"),
      coachPromptEn: document.getElementById("coach-prompt-en"),
      coachFeedback: document.getElementById("coach-feedback"),
      lessonProgressBar: document.getElementById("lesson-progress-bar"),
      labelModeBtn: document.getElementById("label-mode-btn"),
      rainbowToggleBtn: document.getElementById("rainbow-toggle-btn"),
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
      filterButtons: Array.from(document.querySelectorAll(".filter-pill")),
      songSelector: document.getElementById("song-selector"),
      songCategoryLabel: document.getElementById("song-category-label"),
      songTitle: document.getElementById("song-title"),
      songProgressText: document.getElementById("song-progress-text"),
      practiceRecord: document.getElementById("practice-record"),
      speedButtons: Array.from(document.querySelectorAll(".speed-btn")),
      previewSongBtn: document.getElementById("preview-song-btn"),
      restartSongBtn: document.getElementById("restart-song-btn"),
      practiceInstruction: document.getElementById("practice-instruction"),
      practiceStats: document.getElementById("practice-stats"),
      practiceProgressBar: document.getElementById("practice-progress-bar"),
      songNotesStrip: document.getElementById("song-notes-strip"),
      pianoScrollArea: document.getElementById("piano-scroll-area"),
      pianoKeyboard: document.getElementById("piano-keyboard"),
      scrollLowBtn: document.getElementById("scroll-low-btn"),
      scrollHighBtn: document.getElementById("scroll-high-btn"),
      celebrationModal: document.getElementById("celebration-modal"),
      confettiLayer: document.getElementById("confetti-layer"),
      celebrationStars: document.getElementById("celebration-stars"),
      celebrationTitle: document.getElementById("celebration-title"),
      celebrationSubtitle: document.getElementById("celebration-subtitle"),
      celebrationReplayBtn: document.getElementById("celebration-replay-btn"),
      celebrationNextBtn: document.getElementById("celebration-next-btn")
    };

    const prefs = StorageAdapter.loadPreferences();
    let noteLabelMode = prefs.noteLabelMode || "solfege";
    let rainbowKeys = prefs.rainbowKeys !== false;
    let previewSpeed = Number(prefs.previewSpeed) || 1;
    let currentFilter = "all";
    let lessonLang = prefs.lessonLang || "both";
    let voiceCoachEnabled = prefs.voiceCoach !== false;
    VoiceCoach.setEnabled(voiceCoachEnabled);
    let activeLesson = LessonRepository.getDefaultLesson();
    let lessonStepIndex = 0;
    let lessonWrongCount = 0;
    let lessonCompleted = false;
    let lessonFeedbackState = null;
    let previewTimers = [];
    let isPreviewing = false;
    let audioStatusTapTimes = [];

    const audioOptions = {
      initialVolume: typeof prefs.volume === "number" && prefs.volume > 0 ? prefs.volume : 0.75,
      initialMuted: false
    };
    const activeEngineName = isAppleTouchDevice() ? "html5-wav-ios" : "web-audio-synth";
    const audioEngine = isAppleTouchDevice()
      ? createHtmlAudioEngine(audioOptions)
      : createAudioEngine(audioOptions);

    const diagnostics = (function () {
      const samples = [];
      return {
        recordLatency: function (ms) {
          if (typeof ms !== "number" || !isFinite(ms)) return;
          samples.push(ms);
          if (samples.length > 50) samples.shift();
        },
        getStats: function () {
          const avg = samples.length
            ? samples.reduce(function (a, b) { return a + b; }, 0) / samples.length
            : 0;
          return {
            build: "finney-piano-v14",
            audioEngine: activeEngineName,
            sampleCount: samples.length,
            lastDispatchMs: samples.length ? Number(samples[samples.length - 1].toFixed(2)) : 0,
            avgDispatchMs: Number(avg.toFixed(2))
          };
        }
      };
    })();
    const pwaController = createPWAController(dom);

    function stopPreview() {
      previewTimers.forEach(function (id) { global.clearTimeout(id); });
      previewTimers = [];
      if (isPreviewing) {
        isPreviewing = false;
        audioEngine.stopAll();
        dom.previewSongBtn.textContent = "Nghe mẫu";
      }
    }

    function updateStreakUI() {
      const days = StorageAdapter.getCurrentStreakDays();
      if (days > 0) {
        dom.streakBadge.classList.remove("is-hidden");
        dom.streakBadge.textContent = "🔥 " + days + " ngày";
      } else {
        dom.streakBadge.classList.add("is-hidden");
      }
    }

    function updateDisplayControlsUI() {
      const labels = { solfege: "Đô Rê Mi", scientific: "C D E", hidden: "Ẩn nhãn" };
      dom.labelModeBtn.textContent = labels[noteLabelMode] || "Đô Rê Mi";
      dom.labelModeBtn.classList.toggle("is-active", noteLabelMode !== "hidden");
      dom.rainbowToggleBtn.classList.toggle("is-active", rainbowKeys);
      dom.rainbowToggleBtn.setAttribute("aria-pressed", String(rainbowKeys));
      const isKidActive = noteLabelMode === "solfege" && rainbowKeys;
      dom.kidModeBtn.classList.toggle("is-active", isKidActive);
      dom.kidModeBtn.setAttribute("aria-pressed", String(isKidActive));
    }

    function updateSpeedButtonsUI() {
      dom.speedButtons.forEach(function (btn) {
        btn.classList.toggle("is-active", Number(btn.dataset.speed) === previewSpeed);
      });
    }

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
      const mode = noteLabelMode === "hidden" ? "scientific" : noteLabelMode;
      dom.activeNotesDisplay.textContent = activeNotes.map(function (n) {
        return NoteCatalog.formatLabel(n, mode);
      }).join(" · ");
    }

    function showCelebration(state) {
      const stars = state.starsEarned || 1;
      dom.celebrationStars.innerHTML = "";
      for (let i = 1; i <= 3; i += 1) {
        const span = document.createElement("span");
        span.className = "star-item" + (i <= stars ? " is-earned" : "");
        span.style.animationDelay = (i * 0.12) + "s";
        span.textContent = "★";
        dom.celebrationStars.appendChild(span);
      }

      const titles = {
        3: "Xuất sắc! Đạt trọn 3 sao!",
        2: "Giỏi lắm! Đạt 2 sao!",
        1: "Hoàn thành bài hát rồi!"
      };
      dom.celebrationTitle.textContent = titles[stars] || "Tuyệt vời quá!";
      dom.celebrationSubtitle.textContent =
        "Bài \"" + state.song.title + "\" · Độ chính xác " + state.accuracy + "%";

      // Pháo hoa giấy nhẹ bằng CSS thuần
      dom.confettiLayer.innerHTML = "";
      const colors = ["#ef5350", "#ff9800", "#f6c945", "#26c281", "#29b6f6", "#7c6cf6", "#e066c4"];
      for (let j = 0; j < 22; j += 1) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = Math.round((j / 22) * 96 + 2) + "%";
        piece.style.background = colors[j % colors.length];
        piece.style.animationDelay = ((j % 6) * 0.08) + "s";
        dom.confettiLayer.appendChild(piece);
      }

      dom.celebrationModal.classList.remove("is-hidden");
    }

    function closeCelebration() {
      dom.celebrationModal.classList.add("is-hidden");
    }

    const practiceController = createPracticeController({
      song: SongRepository.getDefaultSong(),
      onStateChange: renderPracticeState
    });

    let keyboardController = null;
    keyboardController = createKeyboardController({
      container: dom.pianoKeyboard,
      scrollArea: dom.pianoScrollArea,
      initialBaseOctave: typeof prefs.baseOctave === "number" ? prefs.baseOctave : 4,
      initialNoteLabelMode: noteLabelMode,
      initialRainbow: rainbowKeys,
      onNoteStart: function (noteId, activeNotes) {
        const t0 = global.performance ? global.performance.now() : Date.now();
        stopPreview();
        audioEngine.playNote(noteId);
        const dt = (global.performance ? global.performance.now() : Date.now()) - t0;
        diagnostics.recordLatency(dt);
        updateActiveNotesUI(activeNotes);

        const activeMode = practiceController.getState().mode;
        if (activeMode === "toddler") {
          handleToddlerNotePlayed(noteId);
          return;
        }
        if (activeMode === "lesson") {
          handleLessonNotePlayed(noteId);
          return;
        }

        const result = practiceController.handleNotePlayed(noteId);
        if (result && !result.ignored && !result.matched) {
          keyboardController.flashWrongNote(noteId);
        }
        if (result && result.completed) {
          const st = practiceController.getState();
          StorageAdapter.savePracticeResult({
            songId: st.song.id,
            correct: st.correctCount,
            wrong: st.wrongCount,
            accuracy: st.accuracy
          });
          updateStreakUI();
          renderPracticeState(st);
          showCelebration(st);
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
        StorageAdapter.savePreferences({ baseOctave: range.baseOctave });
        if (keyboardController && practiceController) {
          renderPracticeState(practiceController.getState());
        }
      }
    });

    function renderSongSelector(activeSongId) {
      dom.songSelector.innerHTML = "";
      const songs = SongRepository.filterSongs(currentFilter);
      songs.forEach(function (song) {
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
        levelSpan.textContent = song.levelLabel;

        chip.appendChild(titleSpan);
        chip.appendChild(levelSpan);

        const rec = StorageAdapter.getSongRecord(song.id);
        if (rec && rec.best_stars > 0) {
          const starsSpan = document.createElement("span");
          starsSpan.className = "song-chip-stars";
          starsSpan.textContent = "★".repeat(rec.best_stars);
          chip.appendChild(starsSpan);
        }

        chip.addEventListener("click", function () {
          stopPreview();
          closeCelebration();
          keyboardController.setBaseOctave(song.recommendedBaseOctave);
          practiceController.setSong(song);
        });

        dom.songSelector.appendChild(chip);
      });
    }

    function renderSongNotesStrip(state) {
      dom.songNotesStrip.innerHTML = "";
      const displayMode = noteLabelMode === "hidden" ? "scientific" : noteLabelMode;
      state.song.notes.forEach(function (step, index) {
        const pill = document.createElement("div");
        pill.className = "note-pill";
        if (rainbowKeys) {
          pill.style.borderBottomColor = NoteCatalog.getRainbowColor(step.note);
        }
        if (index < state.currentIndex) {
          pill.classList.add("is-done");
        } else if (index === state.currentIndex && !state.completed) {
          pill.classList.add("is-current");
        }

        const noteSpan = document.createElement("span");
        noteSpan.className = "note-pill-note";
        noteSpan.textContent = NoteCatalog.formatLabel(step.note, displayMode);

        const keySpan = document.createElement("span");
        keySpan.className = "note-pill-key";
        keySpan.textContent = keyboardController.getShortcutForNote(step.note) || "—";

        pill.appendChild(noteSpan);
        pill.appendChild(keySpan);
        dom.songNotesStrip.appendChild(pill);
      });
    }

    function renderLessonSelector() {
      if (!dom.lessonSelector) return;
      dom.lessonSelector.innerHTML = "";
      LessonRepository.getAllLessons().forEach(function (lesson) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "song-chip" + (lesson.id === activeLesson.id ? " is-selected" : "");
        chip.dataset.lessonId = lesson.id;
        chip.setAttribute("role", "option");
        chip.setAttribute("aria-selected", String(lesson.id === activeLesson.id));

        const titleSpan = document.createElement("span");
        titleSpan.textContent = lesson.shortTitle;
        chip.appendChild(titleSpan);

        const rec = StorageAdapter.getSongRecord("lesson:" + lesson.id);
        if (rec && rec.best_stars > 0) {
          const starSpan = document.createElement("span");
          starSpan.className = "song-chip-stars";
          starSpan.textContent = "★".repeat(rec.best_stars);
          chip.appendChild(starSpan);
        }

        chip.addEventListener("click", function () {
          closeCelebration();
          selectLesson(lesson, true);
        });
        dom.lessonSelector.appendChild(chip);
      });
    }

    function updateLessonControlsUI() {
      dom.langButtons.forEach(function (btn) {
        btn.classList.toggle("is-active", btn.dataset.lang === lessonLang);
      });
      if (dom.voiceCoachBtn) {
        dom.voiceCoachBtn.classList.toggle("is-active", voiceCoachEnabled);
        dom.voiceCoachBtn.setAttribute("aria-pressed", String(voiceCoachEnabled));
        dom.voiceCoachBtn.textContent = voiceCoachEnabled ? "🔊 Giọng cô Finney" : "🔇 Tắt giọng cô";
      }
    }

    function renderLessonState(shouldSpeak) {
      renderLessonSelector();
      updateLessonControlsUI();

      const total = activeLesson.steps.length;
      const step = !lessonCompleted && lessonStepIndex < total ? activeLesson.steps[lessonStepIndex] : null;
      const pct = Math.round((lessonStepIndex / total) * 100);
      dom.lessonProgressBar.style.width = pct + "%";

      if (lessonLang === "en") {
        dom.lessonTitleLabel.textContent = activeLesson.titleEn;
      } else if (lessonLang === "vi") {
        dom.lessonTitleLabel.textContent = activeLesson.titleVi;
      } else {
        dom.lessonTitleLabel.textContent = activeLesson.titleVi + " · " + activeLesson.titleEn;
      }

      dom.lessonProgressBadge.textContent = lessonCompleted
        ? total + " / " + total + " ✓"
        : "Bước " + (lessonStepIndex + 1) + " / " + total;

      if (lessonCompleted || !step) {
        keyboardController.setTargetNote(null);
        dom.lessonFingerBadge.textContent = "🎉 Hoàn thành · Complete!";
        dom.coachPromptVi.textContent = "Cô Finney tự hào về con lắm! Đã học xong " + activeLesson.shortTitle + " rồi!";
        dom.coachPromptEn.textContent = "Teacher Finney is so proud of you! You're a piano star!";
        dom.coachPromptVi.classList.toggle("is-hidden", lessonLang === "en");
        dom.coachPromptEn.classList.toggle("is-hidden", lessonLang === "vi");
        dom.coachFeedback.classList.add("is-hidden");
        return;
      }

      keyboardController.setTargetNote(step.note);
      if (lessonLang === "en") {
        dom.lessonFingerBadge.textContent = "🖐 " + step.fingerEn;
      } else if (lessonLang === "vi") {
        dom.lessonFingerBadge.textContent = "🖐 " + step.fingerVi;
      } else {
        dom.lessonFingerBadge.textContent = "🖐 " + step.fingerVi + " / " + step.fingerEn;
      }

      dom.coachPromptVi.textContent = step.vi;
      dom.coachPromptEn.textContent = step.en;
      dom.coachPromptVi.classList.toggle("is-hidden", lessonLang === "en");
      dom.coachPromptEn.classList.toggle("is-hidden", lessonLang === "vi");

      if (lessonFeedbackState && lessonFeedbackState.type === "wrong") {
        dom.coachFeedback.classList.remove("is-hidden");
        dom.coachFeedback.classList.add("is-wrong");
        const viMsg = "Gần đúng rồi! Con bấm phím đang sáng màu xanh ngọc nhé.";
        const enMsg = "Almost! Press the glowing mint key.";
        dom.coachFeedback.textContent = lessonLang === "vi" ? viMsg : (lessonLang === "en" ? enMsg : viMsg + " · " + enMsg);
      } else if (lessonFeedbackState && lessonFeedbackState.type === "right") {
        dom.coachFeedback.classList.remove("is-hidden", "is-wrong");
        const viOk = "Giỏi lắm!";
        const enOk = "Great job!";
        dom.coachFeedback.textContent = lessonLang === "vi" ? viOk : (lessonLang === "en" ? enOk : viOk + " · " + enOk);
      } else {
        dom.coachFeedback.classList.add("is-hidden");
      }

      if (shouldSpeak) {
        VoiceCoach.playForNote(step.note);
      }
    }

    const FINNEY_POSES = {
      idle: "icons/finney-teacher.webp",
      clap: "icons/finney-clap.webp",
      think: "icons/finney-think.webp",
      celebrate: "icons/finney-celebrate.webp"
    };

    function setFinneyPose(poseKey) {
      if (!dom.coachAvatarImg) return;
      const nextSrc = FINNEY_POSES[poseKey] || FINNEY_POSES.idle;
      if (dom.coachAvatarImg.dataset.pose !== poseKey) {
        dom.coachAvatarImg.src = nextSrc;
        dom.coachAvatarImg.dataset.pose = poseKey;
      }
    }

    const FINNEY_PRAISES = [
      { en: "Awesome job!", vi: "Tuyệt vời quá!", clip: "praise_1" },
      { en: "You're a piano star!", vi: "Con là ngôi sao piano!", clip: "praise_1" },
      { en: "Way to go! Beautiful note!", vi: "Quá đỉnh! Nốt nhạc hay quá!", clip: "praise_2" },
      { en: "Keep shining!", vi: "Tiếp tục tỏa sáng nhé!", clip: "praise_3" },
      { en: "Bravo! Super playing!", vi: "Hoan hô! Đánh siêu quá!", clip: "praise_2" },
      { en: "You did it! Amazing!", vi: "Con làm được rồi! Giỏi quá!", clip: "praise_3" }
    ];

    const FINNEY_ENCOURAGES = [
      { en: "You've got this! Try the glowing key!", vi: "Con làm được mà! Thử phím sáng nhé!" },
      { en: "So close! You're doing great!", vi: "Gần đúng rồi! Con đang làm rất tốt!" },
      { en: "Nice try! Look for the bright key!", vi: "Cố gắng lắm! Nhìn phím đang sáng nha!" }
    ];

    let finneyPraiseIndex = 0;
    let finneyEncourageIndex = 0;
    let finneyAnimTimer = null;

    function spawnFinneySparkles() {
      if (!dom.finneySparkles) return;
      dom.finneySparkles.innerHTML = "";
      const icons = ["✨", "🎵", "⭐", "💖", "🎶", "🌟"];
      const offsets = [
        { left: "12%", top: "24%", dx: "-22px", dy: "-30px" },
        { left: "78%", top: "18%", dx: "24px", dy: "-34px" },
        { left: "48%", top: "8%", dx: "4px", dy: "-38px" },
        { left: "10%", top: "64%", dx: "-26px", dy: "-14px" },
        { left: "82%", top: "58%", dx: "26px", dy: "-18px" },
        { left: "46%", top: "72%", dx: "-6px", dy: "-24px" }
      ];
      offsets.forEach(function (pos, i) {
        const el = document.createElement("span");
        el.className = "finney-sparkle";
        el.textContent = icons[i % icons.length];
        el.style.left = pos.left;
        el.style.top = pos.top;
        el.style.setProperty("--dx", pos.dx);
        el.style.setProperty("--dy", pos.dy);
        el.style.animationDelay = (i * 0.05) + "s";
        dom.finneySparkles.appendChild(el);
      });
    }

    function triggerFinneyReaction(type, playVoicePraise) {
      if (finneyAnimTimer) global.clearTimeout(finneyAnimTimer);
      if (dom.coachAvatarBtn) {
        dom.coachAvatarBtn.classList.remove("is-praising", "is-encouraging");
        void dom.coachAvatarBtn.offsetWidth;
        dom.coachAvatarBtn.classList.add(type === "encourage" ? "is-encouraging" : "is-praising");
      }

      if (type === "celebrate") {
        setFinneyPose("celebrate");
        spawnFinneySparkles();
        return;
      }

      if (type === "praise") {
        setFinneyPose("clap");
        const item = FINNEY_PRAISES[finneyPraiseIndex % FINNEY_PRAISES.length];
        finneyPraiseIndex += 1;
        spawnFinneySparkles();
        if (dom.coachPraisePill) {
          dom.coachPraisePill.classList.remove("is-hidden", "is-encourage");
          dom.coachPraisePill.textContent = "⭐ " + item.en + (lessonLang === "en" ? "" : " · " + item.vi);
        }
        if (playVoicePraise) {
          VoiceCoach.playCue(item.clip);
        }
      } else {
        setFinneyPose("think");
        const enc = FINNEY_ENCOURAGES[finneyEncourageIndex % FINNEY_ENCOURAGES.length];
        finneyEncourageIndex += 1;
        if (dom.coachPraisePill) {
          dom.coachPraisePill.classList.remove("is-hidden");
          dom.coachPraisePill.classList.add("is-encourage");
          dom.coachPraisePill.textContent = "💛 " + enc.en + (lessonLang === "en" ? "" : " · " + enc.vi);
        }
      }

      finneyAnimTimer = global.setTimeout(function () {
        if (dom.coachAvatarBtn) {
          dom.coachAvatarBtn.classList.remove("is-praising", "is-encouraging");
        }
        if (!lessonCompleted) {
          setFinneyPose("idle");
        }
      }, type === "encourage" ? 1150 : 950);
    }

    function selectLesson(lesson, shouldSpeak) {
      activeLesson = lesson;
      lessonStepIndex = 0;
      lessonWrongCount = 0;
      lessonCompleted = false;
      lessonFeedbackState = null;
      setFinneyPose("idle");
      if (dom.coachPraisePill) dom.coachPraisePill.classList.add("is-hidden");
      keyboardController.setBaseOctave(4);
      renderLessonState(shouldSpeak);
    }

    function handleLessonNotePlayed(noteId) {
      if (lessonCompleted) return;
      const step = activeLesson.steps[lessonStepIndex];
      if (!step) return;
      if (noteId === step.note) {
        lessonStepIndex += 1;
        lessonFeedbackState = { type: "right" };
        if (lessonStepIndex >= activeLesson.steps.length) {
          lessonCompleted = true;
          const total = activeLesson.steps.length;
          const attempts = total + lessonWrongCount;
          const accuracy = attempts > 0 ? Math.round((total / attempts) * 100) : 100;
          const starsEarned = calculateStars(accuracy);
          StorageAdapter.savePracticeResult({
            songId: "lesson:" + activeLesson.id,
            correct: total,
            wrong: lessonWrongCount,
            accuracy: accuracy
          });
          updateStreakUI();
          renderLessonState(false);
          triggerFinneyReaction("celebrate", false);
          playCelebrationChime();
          global.setTimeout(function () { VoiceCoach.playCue("win"); }, 450);
          showCelebration({
            song: { title: activeLesson.shortTitle },
            accuracy: accuracy,
            starsEarned: starsEarned,
            isLesson: true
          });
        } else {
          const shouldVoiceCheer = lessonStepIndex % 2 === 0;
          renderLessonState(!shouldVoiceCheer);
          triggerFinneyReaction("praise", shouldVoiceCheer);
        }
      } else {
        lessonWrongCount += 1;
        lessonFeedbackState = { type: "wrong" };
        keyboardController.flashWrongNote(noteId);
        triggerFinneyReaction("encourage", false);
        VoiceCoach.playCue("wrong");
        renderLessonState(false);
      }
    }

    let toddlerAnimTimer = null;
    const TODDLER_CHEERS = [
      "You made music! · Bé vừa tạo ra âm nhạc đấy!",
      "Yay! Beautiful sound! · Âm thanh hay quá!",
      "Let's play together! · Cùng chơi đàn nào!",
      "Great job! · Giỏi quá!"
    ];
    let toddlerCheerIdx = 0;

    function handleToddlerNotePlayed(noteId) {
      const label = NoteCatalog.formatLabel(noteId, "solfege");
      if (dom.toddlerNotePill) {
        dom.toddlerNotePill.textContent = "🎵 " + label;
        dom.toddlerNotePill.style.background = NoteCatalog.getRainbowColor(noteId);
        dom.toddlerNotePill.style.color = "#ffffff";
      }
      if (dom.toddlerMessage) {
        dom.toddlerMessage.textContent = TODDLER_CHEERS[toddlerCheerIdx % TODDLER_CHEERS.length];
        toddlerCheerIdx += 1;
      }
      if (dom.toddlerFinneyImg) {
        dom.toddlerFinneyImg.src = FINNEY_POSES.clap;
        dom.toddlerFinneyImg.classList.remove("is-happy");
        void dom.toddlerFinneyImg.offsetWidth;
        dom.toddlerFinneyImg.classList.add("is-happy");
        if (toddlerAnimTimer) global.clearTimeout(toddlerAnimTimer);
        toddlerAnimTimer = global.setTimeout(function () {
          dom.toddlerFinneyImg.src = FINNEY_POSES.idle;
          dom.toddlerFinneyImg.classList.remove("is-happy");
        }, 700);
      }
    }

    function renderPracticeState(state) {
      const isFree = state.mode === "free";
      const isPractice = state.mode === "practice";
      const isLesson = state.mode === "lesson";
      const isToddler = state.mode === "toddler";

      dom.modeFreeBtn.classList.toggle("is-active", isFree);
      dom.modeFreeBtn.setAttribute("aria-selected", String(isFree));
      dom.modePracticeBtn.classList.toggle("is-active", isPractice);
      dom.modePracticeBtn.setAttribute("aria-selected", String(isPractice));
      if (dom.modeToddlerBtn) {
      dom.modeToddlerBtn.addEventListener("click", function () {
        stopPreview();
        closeCelebration();
        VoiceCoach.stop();
        noteLabelMode = "solfege";
        rainbowKeys = true;
        keyboardController.setNoteLabelMode("solfege");
        keyboardController.setRainbowEnabled(true);
        keyboardController.setBaseOctave(4);
        updateDisplayControlsUI();
        practiceController.setMode("toddler");
      });
    }

    if (dom.modeLessonBtn) {
        dom.modeLessonBtn.classList.toggle("is-active", isLesson);
        dom.modeLessonBtn.setAttribute("aria-selected", String(isLesson));
      }
      if (dom.modeToddlerBtn) {
        dom.modeToddlerBtn.classList.toggle("is-active", isToddler);
        dom.modeToddlerBtn.setAttribute("aria-selected", String(isToddler));
      }

      dom.freePanel.classList.toggle("is-hidden", !isFree);
      dom.practicePanel.classList.toggle("is-hidden", !isPractice);
      if (dom.lessonPanel) dom.lessonPanel.classList.toggle("is-hidden", !isLesson);
      if (dom.toddlerPanel) dom.toddlerPanel.classList.toggle("is-hidden", !isToddler);

      keyboardController.setLayoutMode(isToddler ? "toddler" : "standard");

      if (isToddler) {
        VoiceCoach.stop();
        keyboardController.setTargetNote(null);
        return;
      }

      if (isLesson) {
        renderLessonState(false);
        return;
      }

      if (!isPractice) {
        VoiceCoach.stop();
        keyboardController.setTargetNote(null);
        return;
      }

      renderSongSelector(state.song.id);
      dom.songCategoryLabel.textContent = state.song.categoryLabel + " · " + state.song.levelLabel;
      dom.songTitle.textContent = state.song.title;
      dom.songProgressText.textContent = state.currentIndex + " / " + state.totalNotes + " nốt";
      dom.practiceStats.textContent = "Đúng: " + state.correctCount + " · Nhầm: " + state.wrongCount;

      const rec = StorageAdapter.getSongRecord(state.song.id);
      if (rec && rec.completions > 0) {
        dom.practiceRecord.classList.remove("is-hidden");
        dom.practiceRecord.textContent = "★".repeat(rec.best_stars || 1) + " · Kỷ lục " + rec.best_accuracy + "%";
      } else {
        dom.practiceRecord.classList.add("is-hidden");
      }

      dom.practiceProgressBar.style.width = Math.round((state.currentIndex / state.totalNotes) * 100) + "%";
      dom.practiceInstruction.classList.remove("is-wrong", "is-complete");

      const displayMode = noteLabelMode === "hidden" ? "scientific" : noteLabelMode;
      if (state.completed) {
        keyboardController.setTargetNote(null);
        dom.practiceInstruction.classList.add("is-complete");
        dom.practiceInstruction.textContent =
          "Hoàn thành \"" + state.song.title + "\" (" + state.accuracy + "% · " + state.starsEarned + " sao)!";
      } else {
        const expected = state.expectedNote;
        const label = NoteCatalog.formatLabel(expected, displayMode);
        const shortcut = keyboardController.getShortcutForNote(expected);
        const keyHint = shortcut ? " (phím " + shortcut + ")" : "";
        const isVisible = keyboardController.hasNote(expected);
        keyboardController.setTargetNote(expected);

        if (!isVisible) {
          dom.practiceInstruction.classList.add("is-wrong");
          dom.practiceInstruction.textContent = "Nốt tiếp theo là " + label + " — hãy chuyển về quãng C4 – B5.";
        } else if (state.lastFeedback && state.lastFeedback.type === "wrong") {
          const playedLabel = NoteCatalog.formatLabel(state.lastFeedback.played, displayMode);
          dom.practiceInstruction.classList.add("is-wrong");
          dom.practiceInstruction.textContent = "Chưa đúng (" + playedLabel + "). Bấm nốt " + label + keyHint + " đang sáng nhé.";
        } else {
          dom.practiceInstruction.textContent = "Bấm nốt tiếp theo: " + label + keyHint;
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
        const scaledMs = Math.round(step.durationMs / previewSpeed);
        const startId = global.setTimeout(function () {
          if (!isPreviewing) return;
          audioEngine.playNote(step.note, 0.78);
          keyboardController.triggerVisualNote(step.note, Math.max(180, scaledMs - 50));
        }, offsetMs);
        const stopId = global.setTimeout(function () {
          if (!isPreviewing) return;
          audioEngine.stopNote(step.note);
        }, offsetMs + scaledMs - 40);
        previewTimers.push(startId, stopId);
        offsetMs += scaledMs;
      });
      previewTimers.push(global.setTimeout(stopPreview, offsetMs + 120));
    }

    function goToNextSong() {
      closeCelebration();
      if (practiceController.getState().mode === "lesson") {
        const lessons = LessonRepository.getAllLessons();
        const idx = lessons.findIndex(function (l) { return l.id === activeLesson.id; });
        const nextLesson = lessons[(idx + 1) % lessons.length] || LessonRepository.getDefaultLesson();
        selectLesson(nextLesson, true);
        return;
      }
      const list = SongRepository.filterSongs(currentFilter);
      const currentId = practiceController.getState().song.id;
      const idx = list.findIndex(function (s) { return s.id === currentId; });
      const nextSong = list[(idx + 1) % list.length] || SongRepository.getDefaultSong();
      keyboardController.setBaseOctave(nextSong.recommendedBaseOctave);
      practiceController.setSong(nextSong);
    }

    // Sự kiện âm thanh & nhắc Chuông Im lặng iPad
    audioEngine.onUnlock(function () {
      dom.audioStatus.classList.remove("status-idle");
      dom.audioStatus.classList.add("status-ready");
      dom.audioStatusText.textContent = "Âm thanh đã sẵn sàng";
    });

    ["touchstart", "touchend", "click", "keydown"].forEach(function (evtName) {
      global.addEventListener(evtName, function () { audioEngine.unlock(); }, { passive: true, capture: true });
    });

    dom.audioStatus.addEventListener("click", function () {
      if (audioEngine.isMuted() || audioEngine.getVolume() === 0) {
        audioEngine.setVolume(0.75);
        audioEngine.setMuted(false);
        updateVolumeUI();
      }
      audioEngine.unlock();
      audioEngine.playNote("C5", 0.85);
      global.setTimeout(function () { audioEngine.stopNote("C5"); }, 420);

      const now = Date.now();
      audioStatusTapTimes = audioStatusTapTimes.filter(function (t) { return now - t < 6000; });
      audioStatusTapTimes.push(now);
      if (audioStatusTapTimes.length >= 2 && dom.ipadMuteHint) {
        dom.ipadMuteHint.classList.remove("is-hidden");
      }
    });

    if (dom.dismissMuteHintBtn) {
      dom.dismissMuteHintBtn.addEventListener("click", function () {
        dom.ipadMuteHint.classList.add("is-hidden");
      });
    }

    // Chế độ Bé (1 chạm bật/tắt Đô Rê Mi + Màu cầu vồng)
    dom.kidModeBtn.addEventListener("click", function () {
      const currentlyKid = noteLabelMode === "solfege" && rainbowKeys;
      if (currentlyKid) {
        noteLabelMode = "scientific";
        rainbowKeys = false;
      } else {
        noteLabelMode = "solfege";
        rainbowKeys = true;
      }
      keyboardController.setNoteLabelMode(noteLabelMode);
      keyboardController.setRainbowEnabled(rainbowKeys);
      StorageAdapter.savePreferences({ noteLabelMode: noteLabelMode, rainbowKeys: rainbowKeys });
      updateDisplayControlsUI();
      renderPracticeState(practiceController.getState());
    });

    dom.labelModeBtn.addEventListener("click", function () {
      const order = ["solfege", "scientific", "hidden"];
      noteLabelMode = order[(order.indexOf(noteLabelMode) + 1) % order.length];
      keyboardController.setNoteLabelMode(noteLabelMode);
      StorageAdapter.savePreferences({ noteLabelMode: noteLabelMode });
      updateDisplayControlsUI();
      renderPracticeState(practiceController.getState());
    });

    dom.rainbowToggleBtn.addEventListener("click", function () {
      rainbowKeys = !rainbowKeys;
      keyboardController.setRainbowEnabled(rainbowKeys);
      StorageAdapter.savePreferences({ rainbowKeys: rainbowKeys });
      updateDisplayControlsUI();
      renderPracticeState(practiceController.getState());
    });

    // Bộ lọc bài hát
    dom.filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentFilter = btn.dataset.filter || "all";
        dom.filterButtons.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        const filtered = SongRepository.filterSongs(currentFilter);
        const currentSongId = practiceController.getState().song.id;
        if (filtered.length > 0 && !filtered.some(function (s) { return s.id === currentSongId; })) {
          stopPreview();
          practiceController.setSong(filtered[0]);
        } else {
          renderSongSelector(currentSongId);
        }
      });
    });

    // Tốc độ nghe mẫu
    dom.speedButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        previewSpeed = Number(btn.dataset.speed) || 1;
        StorageAdapter.savePreferences({ previewSpeed: previewSpeed });
        updateSpeedButtonsUI();
      });
    });

    dom.modeFreeBtn.addEventListener("click", function () { stopPreview(); closeCelebration(); practiceController.setMode("free"); });
    dom.modePracticeBtn.addEventListener("click", function () {
      stopPreview();
      const activeSong = practiceController.getState().song;
      keyboardController.setBaseOctave(activeSong.recommendedBaseOctave);
      practiceController.setMode("practice");
    });

    dom.octaveDownBtn.addEventListener("click", function () { stopPreview(); keyboardController.shiftOctave(-1); });
    dom.octaveUpBtn.addEventListener("click", function () { stopPreview(); keyboardController.shiftOctave(1); });

    dom.volumeSlider.addEventListener("input", function (event) {
      const value = Number(event.target.value) / 100;
      audioEngine.setVolume(value);
      audioEngine.setMuted(value === 0);
      StorageAdapter.savePreferences({ volume: value, muted: value === 0 });
      updateVolumeUI();
    });

    dom.muteBtn.addEventListener("click", function () {
      const nextMuted = !audioEngine.isMuted();
      if (!nextMuted && audioEngine.getVolume() === 0) audioEngine.setVolume(0.75);
      audioEngine.setMuted(nextMuted);
      StorageAdapter.savePreferences({ volume: audioEngine.getVolume(), muted: nextMuted });
      updateVolumeUI();
    });

    dom.restartSongBtn.addEventListener("click", function () {
      stopPreview();
      closeCelebration();
      keyboardController.setBaseOctave(practiceController.getState().song.recommendedBaseOctave);
      practiceController.restart();
    });
    dom.previewSongBtn.addEventListener("click", startPreview);

    dom.celebrationReplayBtn.addEventListener("click", function () {
      closeCelebration();
      if (practiceController.getState().mode === "lesson") {
        selectLesson(activeLesson, true);
      } else {
        practiceController.restart();
      }
    });

    // Sự kiện chế độ Học cùng cô
    if (dom.modeLessonBtn) {
      dom.modeLessonBtn.addEventListener("click", function () {
        stopPreview();
        closeCelebration();
        // Tự bật Chế độ Bé (Đô Rê Mi + Cầu vồng) để khớp màu lời cô hướng dẫn
        noteLabelMode = "solfege";
        rainbowKeys = true;
        keyboardController.setNoteLabelMode(noteLabelMode);
        keyboardController.setRainbowEnabled(rainbowKeys);
        keyboardController.setBaseOctave(4);
        StorageAdapter.savePreferences({ noteLabelMode: noteLabelMode, rainbowKeys: rainbowKeys });
        updateDisplayControlsUI();
        practiceController.setMode("lesson");
        renderLessonState(true);
      });
    }

    dom.langButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        lessonLang = btn.dataset.lang || "both";
        StorageAdapter.savePreferences({ lessonLang: lessonLang });
        renderLessonState(true);
      });
    });

    function playCelebrationChime() {
      const notes = ["C5", "E5", "G5", "C5"];
      notes.forEach(function (n, idx) {
        global.setTimeout(function () {
          audioEngine.playNote(n, 0.55);
          global.setTimeout(function () { audioEngine.stopNote(n); }, 220);
        }, idx * 120);
      });
    }

    VoiceCoach.setSpeakingListener(function (speaking) {
      if (dom.coachAvatarBtn) {
        dom.coachAvatarBtn.classList.toggle("is-speaking", speaking);
      }
    });

    if (dom.voiceCoachBtn) {
      dom.voiceCoachBtn.addEventListener("click", function () {
        voiceCoachEnabled = !voiceCoachEnabled;
        VoiceCoach.setEnabled(voiceCoachEnabled);
        StorageAdapter.savePreferences({ voiceCoach: voiceCoachEnabled });
        updateLessonControlsUI();
        if (voiceCoachEnabled && practiceController.getState().mode === "lesson" && !lessonCompleted) {
          const step = activeLesson.steps[lessonStepIndex];
          if (step) VoiceCoach.playForNote(step.note);
        }
      });
    }

    if (dom.coachAvatarBtn) {
      dom.coachAvatarBtn.addEventListener("click", function () {
        if (lessonCompleted) {
          VoiceCoach.playCue("win");
          return;
        }
        const step = activeLesson.steps[lessonStepIndex];
        if (step) VoiceCoach.playForNote(step.note);
      });
    }

    if (dom.listenHintBtn) {
      dom.listenHintBtn.addEventListener("click", function () {
        if (lessonCompleted) return;
        const step = activeLesson.steps[lessonStepIndex];
        if (!step) return;
        audioEngine.unlock();
        audioEngine.playNote(step.note, 0.8);
        keyboardController.triggerVisualNote(step.note, 380);
        global.setTimeout(function () { audioEngine.stopNote(step.note); }, 420);
      });
    }

    if (dom.restartLessonBtn) {
      dom.restartLessonBtn.addEventListener("click", function () {
        closeCelebration();
        selectLesson(activeLesson, true);
      });
    }
    dom.celebrationNextBtn.addEventListener("click", goToNextSong);
    dom.celebrationModal.addEventListener("click", function (e) {
      if (e.target === dom.celebrationModal) closeCelebration();
    });

    function closePrivacyModal() {
      if (dom.privacyModal) dom.privacyModal.classList.add("is-hidden");
    }
    if (dom.openPrivacyBtn) {
      dom.openPrivacyBtn.addEventListener("click", function () {
        if (dom.privacyModal) dom.privacyModal.classList.remove("is-hidden");
      });
    }
    if (dom.closePrivacyModalBtn) dom.closePrivacyModalBtn.addEventListener("click", closePrivacyModal);
    if (dom.confirmPrivacyModalBtn) dom.confirmPrivacyModalBtn.addEventListener("click", closePrivacyModal);
    if (dom.privacyModal) {
      dom.privacyModal.addEventListener("click", function (e) { if (e.target === dom.privacyModal) closePrivacyModal(); });
    }

    dom.scrollLowBtn.addEventListener("click", function () { keyboardController.scrollToSide("low"); });
    dom.scrollHighBtn.addEventListener("click", function () { keyboardController.scrollToSide("high"); });

    StorageAdapter.onHydrated(function () {
      updateStreakUI();
      renderPracticeState(practiceController.getState());
    });

    updateVolumeUI();
    updateDisplayControlsUI();
    updateSpeedButtonsUI();
    updateStreakUI();
    renderPracticeState(practiceController.getState());

    global.FinneyPiano = {
      noteCatalog: NoteCatalog,
      songRepository: SongRepository,
      lessonRepository: LessonRepository,
      audioEngine: audioEngine,
      keyboardController: keyboardController,
      practiceController: practiceController,
      storageAdapter: StorageAdapter,
      pwaController: pwaController,
      diagnostics: diagnostics
    };
    global.DaKhucPiano = global.FinneyPiano;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPianoApp);
  } else {
    initPianoApp();
  }
})(window);
