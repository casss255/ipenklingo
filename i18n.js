/* App language (the interface only: buttons, menus, messages). Lesson titles, notes and the meanings of words stay in Indonesian.
   T('key', { n: 3 }) fills {n}. A missing English text falls back to Indonesian, a missing key shows the key. */
const STR = {
  id: {
    'tab.learn': 'Belajar', 'tab.vocab': 'Kosakata', 'tab.profile': 'Profil', 'aria.menu': 'Menu utama',
    'aria.course': 'Ganti kursus', 'aria.listen': 'Dengarkan {x}', 'aria.listenPlain': 'Dengarkan', 'aria.back': 'Kembali', 'aria.exit': 'Keluar', 'aria.play': 'Putar suara', 'aria.playSlow': 'Putar pelan', 'aria.example': 'Dengarkan contoh', 'aria.search': 'Cari kata', 'aria.lang': 'Bahasa aplikasi',
    'meta.desc': 'Belajar bahasa Inggris dan Mandarin dengan kurikulum bertahap, suara contoh, dan latihan berbicara.',
    'course.en.name': 'Bahasa Inggris', 'course.en.short': 'Inggris', 'course.en.speak': 'bahasa Inggris',
    'course.zh.name': 'Bahasa Mandarin', 'course.zh.short': 'Mandarin', 'course.zh.speak': 'bahasa Mandarin',
    'course.ja.name': 'Bahasa Jepang', 'course.ja.short': 'Jepang', 'course.ja.speak': 'bahasa Jepang',
    'write.title': 'Latihan menulis', 'write.animate': 'Lihat urutan goresan', 'write.restart': 'Ulangi', 'write.clear': 'Hapus', 'write.check': 'Periksa tulisan', 'write.draw': 'Tulis goresan demi goresan dengan jarimu. Garis bantu muncul kalau salah.', 'write.trace': 'Ikuti garis samar dengan jarimu.', 'write.noData': 'Urutan goresan aksara ini tidak tersedia. Ikuti garis samar.', 'write.again': 'Belum mirip. Coba lagi.', 'write.progress': 'Aksara {a} dari {b}', 'write.close': 'Selesai', 'write.skip': 'Tidak bisa menulis sekarang', 'write.skipped': 'Latihan menulis dilewati', 'write.skippedText': 'Latihan menulis dimatikan selama 15 menit.', 'write.good': 'Tulisan bagus', 'write.rough': 'Belum rapi', 'write.roughText': 'Banyak goresan yang salah. Lihat urutan goresannya, lalu coba lagi nanti.', 'ex.write': 'Menulis', 'ex.writeQ': 'Tulis kata ini dengan jarimu', 'aria.write': 'Latihan menulis {x}',
    'review.title': 'Ulasan kata', 'review.text': '{n} kata siap diulang hari ini. Mengulang tepat waktu membuat kata tidak mudah lupa.', 'core.title': 'Kosakata inti', 'core.sub': 'Kata yang paling sering dipakai, 10 kata per set. Kata yang sudah dipelajari diulang otomatis lewat Ulasan kata.', 'core.set': 'Set {n}', 'core.range': 'Kata {a}–{b}', 'core.level': 'Level {n}', 'core.progress': '{a} dari {b} set',
    'daily.title': 'Latihan harian', 'daily.text': 'Soal acak dari semua pelajaran yang sudah kamu selesaikan. Selalu berbeda, tidak ada habisnya.',
    'welcome.title': 'Belajar bahasa dengan kurikulum yang terarah', 'welcome.text': 'Pelajaran bertahap dari dasar sampai percakapan kerja, lengkap dengan suara contoh dan latihan berbicara.',
    'counts': '{lessons} pelajaran · {words} kata · {sentences} kalimat',
    'stat.streak': 'Hari beruntun', 'stat.xp': 'Total XP', 'stat.hearts': 'Hati',
    'hero.doneEyebrow': 'Kursus selesai', 'hero.doneTitle': 'Semua pelajaran sudah kamu selesaikan', 'hero.doneText': 'Ulangi pelajaran mana saja untuk latihan dan tambahan XP.',
    'hero.continue': 'Lanjutkan belajar', 'hero.start': 'Mulai belajar', 'hero.progress': '{done} dari {total} pelajaran · {p}%', 'hero.meta': '{unit} · {desc} · {w} kata · {s} kalimat',
    'btn.continue': 'Lanjutkan', 'btn.start': 'Mulai', 'goal': '{a}/{b} XP hari ini',
    'row.done': 'Selesai', 'row.meta': '{w} kata · {s} kalimat',
    'pv.finished': ' · sudah selesai', 'pv.note': 'Catatan', 'pv.vocab': 'Kosakata', 'pv.sentences': 'Contoh kalimat', 'pv.again': 'Latihan lagi', 'pv.begin': 'Mulai latihan',
    'vocab.empty': 'Belum ada kosakata. Selesaikan pelajaran pertama, lalu kata-katanya muncul di sini.', 'vocab.none': 'Tidak ada kata yang cocok.', 'vocab.title': 'Kosakata', 'vocab.sub': '{n} kata dari pelajaran yang sudah selesai', 'vocab.search': 'Cari kata atau arti',
    'prof.title': 'Profil', 'prof.lessons': 'Pelajaran {short}', 'prof.words': 'Kata dipelajari', 'prof.hearts': 'Hati: {a}/{b}', 'prof.refill': ' (terisi 1 setiap 30 menit)',
    'prof.course': 'Bahasa yang dipelajari', 'prof.courseDone': '{a} dari {b} pelajaran selesai', 'prof.look': 'Tampilan', 'theme.auto': 'Otomatis', 'theme.light': 'Terang', 'theme.dark': 'Gelap',
    'prof.rate': 'Kecepatan suara', 'rate.slow': 'Pelan', 'rate.normal': 'Normal', 'rate.fast': 'Cepat', 'prof.mic': 'Mikrofon',
    'mic.on': 'Latihan bicara aktif. Kalau mikrofon tidak merespons di app Home Screen, buka lewat Safari.', 'mic.off': 'Browser ini belum mendukung pengenalan suara. Latihan bicara dilewati otomatis. Coba buka di Safari (iPhone) atau Chrome.',
    'mic.enable': 'Aktifkan lagi latihan bicara', 'prof.reset': 'Hapus progres {short}', 'prof.appLang': 'Bahasa aplikasi',
    'ex.meaning': 'Arti kata', 'ex.meaningQ': 'Apa arti kata ini?', 'ex.translate': 'Terjemahkan', 'ex.say': 'Bagaimana mengatakan "{w}"?', 'ex.pair': 'Pasangkan', 'ex.pairQ': 'Pasangkan kata dengan artinya',
    'ex.cloze': 'Lengkapi kalimat', 'ex.clozeQ': 'Pilih kata yang hilang', 'ex.build': 'Susun kalimat', 'ex.translateTo': 'Terjemahkan ke {lang}', 'ex.listen': 'Menyimak', 'ex.listenQ': 'Susun kalimat yang kamu dengar', 'ex.slow': 'Pelan',
    'ex.speak': 'Berbicara', 'ex.speakQ': 'Ucapkan kalimat ini', 'ex.speakIn': 'Ucapkan dalam {lang}',
    'mic.listening': 'Mendengarkan... bicara sekarang', 'mic.denied': 'Izin mikrofon ditolak. Aktifkan di pengaturan browser, lalu coba lagi.', 'mic.silent': 'Suara tidak terdengar. Tekan dan coba lagi.', 'mic.error': 'Mikrofon bermasalah. Coba lagi atau lewati.',
    'mic.btnListening': 'Mendengarkan...', 'mic.btnAgain': 'Coba ucapkan lagi', 'mic.btnPress': 'Tekan untuk bicara', 'mic.heard': 'Terdengar:', 'mic.skip': 'Tidak bisa bicara sekarang',
    'praise.0': 'Benar', 'praise.1': 'Tepat', 'praise.2': 'Bagus', 'praise.3': 'Sempurna',
    'fb.check': 'Periksa', 'fb.right': 'Jawaban yang benar', 'fb.retry': 'Coba lagi', 'fb.next': 'Lanjut',
    'res.perfect': 'Tanpa kesalahan', 'res.done': 'Pelajaran selesai', 'res.heart': ' · +1 hati', 'res.acc': 'Akurasi', 'res.time': 'Waktu', 'res.review': 'Perlu diulang',
    'sp.perfect': 'Pengucapan sempurna', 'sp.good': 'Bagus, sudah jelas', 'sp.match': 'Kecocokan {s}%', 'sp.watch': '. Perhatikan: ', 'sp.notExact': 'Belum tepat', 'sp.unclear': 'Belum jelas', 'sp.fix': 'Bagian yang perlu diperbaiki: ', 'sp.correct': 'Contoh yang benar: ',
    'all.match': 'Semua cocok', 'sp.skipped': 'Latihan bicara dilewati', 'sp.skippedText': 'Latihan bicara dimatikan selama 15 menit.', 'sp.on': 'Latihan bicara aktif lagi',
    'confirm.reset': 'Hapus semua progres {short}? XP dan hari beruntun tetap.', 'confirm.quit': 'Keluar sekarang? Progres pelajaran ini akan hilang.', 'toast.locked': 'Selesaikan pelajaran sebelumnya dulu',
    'hearts.out': 'Hati kamu habis', 'hearts.text': '1 hati terisi lagi dalam {m} menit. Sambil menunggu, ulangi pelajaran yang sudah selesai untuk mendapat 1 hati.', 'ok': 'Oke',
  },
  en: {
    'tab.learn': 'Learn', 'tab.vocab': 'Vocabulary', 'tab.profile': 'Profile', 'aria.menu': 'Main menu',
    'aria.course': 'Switch course', 'aria.listen': 'Listen to {x}', 'aria.listenPlain': 'Listen', 'aria.back': 'Back', 'aria.exit': 'Exit', 'aria.play': 'Play audio', 'aria.playSlow': 'Play slowly', 'aria.example': 'Listen to the example', 'aria.search': 'Search words', 'aria.lang': 'App language',
    'meta.desc': 'Learn English and Mandarin with a step-by-step curriculum, sample audio and speaking practice.',
    'course.en.name': 'English', 'course.en.short': 'English', 'course.en.speak': 'English',
    'course.zh.name': 'Mandarin', 'course.zh.short': 'Mandarin', 'course.zh.speak': 'Mandarin',
    'course.ja.name': 'Japanese', 'course.ja.short': 'Japanese', 'course.ja.speak': 'Japanese',
    'write.title': 'Writing practice', 'write.animate': 'Show stroke order', 'write.restart': 'Restart', 'write.clear': 'Clear', 'write.check': 'Check writing', 'write.draw': 'Write stroke by stroke with your finger. A hint appears when you slip.', 'write.trace': 'Follow the faint character with your finger.', 'write.noData': 'No stroke order is available for this character. Follow the faint lines.', 'write.again': 'Not close enough. Try again.', 'write.progress': 'Character {a} of {b}', 'write.close': 'Done', 'write.skip': 'I cannot write right now', 'write.skipped': 'Writing practice skipped', 'write.skippedText': 'Writing practice is off for 15 minutes.', 'write.good': 'Nice writing', 'write.rough': 'Not tidy yet', 'write.roughText': 'Many strokes were wrong. Watch the stroke order, then try again later.', 'ex.write': 'Writing', 'ex.writeQ': 'Write this word with your finger', 'aria.write': 'Writing practice for {x}',
    'review.title': 'Word review', 'review.text': '{n} words are ready to review today. Reviewing on time keeps words from fading.', 'core.title': 'Core vocabulary', 'core.sub': 'The most frequently used words, 10 per set. Words you learn come back automatically in Word review.', 'core.set': 'Set {n}', 'core.range': 'Words {a}–{b}', 'core.level': 'Level {n}', 'core.progress': '{a} of {b} sets',
    'daily.title': 'Daily practice', 'daily.text': 'Random questions from every lesson you have finished. Always different, never runs out.',
    'welcome.title': 'Learn a language with a clear curriculum', 'welcome.text': 'Step-by-step lessons from the basics to workplace conversation, with sample audio and speaking practice.',
    'counts': '{lessons} lessons · {words} words · {sentences} sentences',
    'stat.streak': 'Day streak', 'stat.xp': 'Total XP', 'stat.hearts': 'Hearts',
    'hero.doneEyebrow': 'Course complete', 'hero.doneTitle': 'You have finished every lesson', 'hero.doneText': 'Repeat any lesson to practise and earn more XP.',
    'hero.continue': 'Keep learning', 'hero.start': 'Start learning', 'hero.progress': '{done} of {total} lessons · {p}%', 'hero.meta': '{unit} · {desc} · {w} words · {s} sentences',
    'btn.continue': 'Continue', 'btn.start': 'Start', 'goal': '{a}/{b} XP today',
    'row.done': 'Done', 'row.meta': '{w} words · {s} sentences',
    'pv.finished': ' · completed', 'pv.note': 'Notes', 'pv.vocab': 'Vocabulary', 'pv.sentences': 'Example sentences', 'pv.again': 'Practise again', 'pv.begin': 'Start practice',
    'vocab.empty': 'No vocabulary yet. Finish your first lesson and its words will appear here.', 'vocab.none': 'No matching words.', 'vocab.title': 'Vocabulary', 'vocab.sub': '{n} words from completed lessons', 'vocab.search': 'Search a word or meaning',
    'prof.title': 'Profile', 'prof.lessons': '{short} lessons', 'prof.words': 'Words learned', 'prof.hearts': 'Hearts: {a}/{b}', 'prof.refill': ' (1 refills every 30 minutes)',
    'prof.course': 'Language you are learning', 'prof.courseDone': '{a} of {b} lessons completed', 'prof.look': 'Appearance', 'theme.auto': 'Automatic', 'theme.light': 'Light', 'theme.dark': 'Dark',
    'prof.rate': 'Voice speed', 'rate.slow': 'Slow', 'rate.normal': 'Normal', 'rate.fast': 'Fast', 'prof.mic': 'Microphone',
    'mic.on': 'Speaking practice is on. If the microphone does not respond in the Home Screen app, open it in Safari.', 'mic.off': 'This browser does not support speech recognition. Speaking practice is skipped automatically. Try Safari (iPhone) or Chrome.',
    'mic.enable': 'Turn speaking practice back on', 'prof.reset': 'Reset {short} progress', 'prof.appLang': 'App language',
    'ex.meaning': 'Meaning', 'ex.meaningQ': 'What does this word mean?', 'ex.translate': 'Translate', 'ex.say': 'How do you say "{w}"?', 'ex.pair': 'Match', 'ex.pairQ': 'Match each word with its meaning',
    'ex.cloze': 'Complete the sentence', 'ex.clozeQ': 'Choose the missing word', 'ex.build': 'Build the sentence', 'ex.translateTo': 'Translate into {lang}', 'ex.listen': 'Listening', 'ex.listenQ': 'Build the sentence you hear', 'ex.slow': 'Slow',
    'ex.speak': 'Speaking', 'ex.speakQ': 'Say this sentence', 'ex.speakIn': 'Say it in {lang}',
    'mic.listening': 'Listening... speak now', 'mic.denied': 'Microphone permission was denied. Turn it on in your browser settings, then try again.', 'mic.silent': 'No sound was heard. Tap and try again.', 'mic.error': 'The microphone has a problem. Try again or skip.',
    'mic.btnListening': 'Listening...', 'mic.btnAgain': 'Try saying it again', 'mic.btnPress': 'Tap to speak', 'mic.heard': 'Heard:', 'mic.skip': "I can't speak right now",
    'praise.0': 'Correct', 'praise.1': 'Exactly', 'praise.2': 'Nice', 'praise.3': 'Perfect',
    'fb.check': 'Check', 'fb.right': 'Correct answer', 'fb.retry': 'Try again', 'fb.next': 'Continue',
    'res.perfect': 'No mistakes', 'res.done': 'Lesson complete', 'res.heart': ' · +1 heart', 'res.acc': 'Accuracy', 'res.time': 'Time', 'res.review': 'Needs review',
    'sp.perfect': 'Perfect pronunciation', 'sp.good': 'Good, clear enough', 'sp.match': 'Match {s}%', 'sp.watch': '. Watch: ', 'sp.notExact': 'Not quite', 'sp.unclear': 'Not clear yet', 'sp.fix': 'Parts to improve: ', 'sp.correct': 'Correct example: ',
    'all.match': 'All matched', 'sp.skipped': 'Speaking practice skipped', 'sp.skippedText': 'Speaking practice is off for 15 minutes.', 'sp.on': 'Speaking practice is back on',
    'confirm.reset': 'Reset all {short} progress? XP and streak are kept.', 'confirm.quit': 'Leave now? Progress in this lesson will be lost.', 'toast.locked': 'Finish the previous lesson first',
    'hearts.out': 'You are out of hearts', 'hearts.text': '1 heart refills in {m} minutes. While you wait, repeat a completed lesson to earn 1 heart.', 'ok': 'OK',
  },
};
/* Unit labels shown on the Learn tab (their Indonesian text is the key in courses-*.js) */
const UNIT_EN = {
  'Dasar-dasar': 'The basics', 'Sehari-hari': 'Everyday life', 'Tata bahasa inti': 'Core grammar', 'Keluarga dan rumah': 'Family and home', 'Bepergian': 'Travelling', 'Kesehatan dan pekerjaan': 'Health and work',
  'Pemula': 'Beginner', 'Dasar': 'Elementary', 'Menengah awal': 'Lower intermediate', 'Menengah': 'Intermediate',
};
const appLang = () => (typeof S !== 'undefined' && S.lang === 'en' ? 'en' : 'id');
function T(key, p) {
  const s = STR[appLang()][key] ?? STR.id[key] ?? key;
  return p ? s.replace(/\{(\w+)\}/g, (m, k) => (p[k] == null ? '' : p[k])) : s;
}
const UT = s => (appLang() === 'en' && UNIT_EN[s]) || s;
/* New units carry their own English labels (descEn, levelEn); the first six use the table above */
const unitDesc = u => (appLang() === 'en' && u.descEn) || UT(u.desc);
const unitLevel = u => (appLang() === 'en' && u.levelEn) || UT(u.level);
const cname = c => T(`course.${c}.name`), cshort = c => T(`course.${c}.short`), cspeak = c => T(`course.${c}.speak`);
/* Keeps the page's own language tag, the menu label and the description in step with the chosen language */
function applyLang() {
  document.documentElement.lang = appLang();
  const tabs = $('#tabs'); if (tabs) tabs.setAttribute('aria-label', T('aria.menu'));
  const d = document.querySelector('meta[name="description"]'); if (d) d.setAttribute('content', T('meta.desc'));
}
