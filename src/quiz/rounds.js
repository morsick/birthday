// Всё наполнение квиза — здесь. Квиз ведущий показывает на экране,
// участники пишут ответы на листочках.
//
// Медиафайлы лежат в public/quiz-media/, в поле file — путь относительно этой папки.
// Для аудио можно не резать файл, а указать отрывок: start (сек) и duration (сек).
// Пустые строки '' — то, что ещё нужно заполнить; на экране они помечаются.
//
// Типы раундов:
//   plain  — обычный вопрос: text, по желанию image / audio / video;
//            ответ — либо answer, либо варианты options + correct
//   chgk   — вопрос с таймером (чтение → размышление → сигнал); ответы показываются
//            отдельным блоком после всех вопросов раунда
//   shazam — угадай исполнителя по трём отрывкам: artist, tracks[3]
//   meme   — продолжи фразу: видео глохнет на секунде muteAt, lead — начало фразы, answer — продолжение
//   match  — сопоставь: pairs [{ who, phrase }], фразы на экране перемешиваются по order

export const quizInfo = {
  kicker: 'Квиз',
  title: 'Испытание',
  subtitle: 'проверим ваш дар ясновидения',
}

// Баллы за отрывки в «Шазаме»: от самой редкой песни к самой известной.
export const SHAZAM_POINTS = [1.5, 1, 0.5]

export const rounds = [
  {
    type: 'plain',
    title: 'Разминка',
    description:
      'Кино и музыка по очереди. Кино: угадайте фильм по кадру. ' +
      'Музыка: звучит 5 секунд хита нулевых — угадайте песню. В каждом вопросе четыре варианта.',
    // options — варианты ответа, correct — номер правильного (с нуля).
    // audio.autoplay — отрывок включается сам, когда открывается вопрос;
    // start — с какой секунды файла играть, duration — сколько секунд.
    questions: [
      {
        text: 'Из какого фильма этот кадр?',
        image: 'warmup/film-1.jpg',
        options: ['Шестое чувство', 'Другие', 'Знаки', 'Звонок'],
        correct: 0,
      },
      {
        text: 'Что это за песня?',
        audio: { file: 'warmup/song-1.mp3', start: 82, duration: 5, autoplay: true },
        options: [
          't.A.T.u. — «Нас не догонят»',
          't.A.T.u. — «Я сошла с ума»',
          'Reflex — «Сойти с ума»',
          'Глюк’oZa — «Невеста»',
        ],
        correct: 0,
      },
      {
        text: 'Из какого фильма этот кадр?',
        image: 'warmup/film-2.jpg',
        options: ['Мизери', 'Сияние', 'Кэрри', 'Оно'],
        correct: 1,
      },
      {
        text: 'Что это за песня?',
        audio: { file: 'warmup/song-2.mp3', start: 67, duration: 5, autoplay: true },
        options: [
          'Звери — «Всё, что тебя касается»',
          'Танцы Минус — «Половинка»',
          'Звери — «Районы-кварталы»',
          'Корни — «С днём рождения, Вика»',
        ],
        correct: 2,
      },
      {
        text: 'Из какого фильма этот кадр?',
        image: 'warmup/film-3.jpg',
        options: ['Город ангелов', 'Грязные танцы', 'Красотка', 'Привидение'],
        correct: 3,
      },
      {
        text: 'Что это за песня?',
        audio: { file: 'warmup/song-3.mp3', start: 88, duration: 5, autoplay: true },
        options: [
          'Каста — «Вокруг шум»',
          'Серёга — «Чёрный бумер»',
          'Дискотека Авария — «Небо»',
          'Банд’Эрос — «Коламбия Пикчерз не представляет»',
        ],
        correct: 1,
      },
      {
        text: 'Из какого фильма этот кадр?',
        image: 'warmup/film-4.jpg',
        options: ['Чего хотят женщины', 'Лжец, лжец', 'Брюс Всемогущий', 'Правила съёма: Метод Хитча'],
        correct: 0,
      },
      {
        text: 'Что это за песня?',
        audio: { file: 'warmup/song-4.mp3', start: 87, duration: 5, autoplay: true },
        options: [
          'МакSим — «Отпускаю»',
          'Алсу — «Зимний сон»',
          'Юлия Савичева — «Привет»',
          'МакSим — «Знаешь ли ты»',
        ],
        correct: 3,
      },
      {
        text: 'Из какого фильма этот кадр?',
        image: 'warmup/film-5.jpg',
        options: ['Я, робот', 'Вспомнить всё', 'Особое мнение', 'Матрица'],
        correct: 2,
      },
      {
        text: 'Что это за песня?',
        audio: { file: 'warmup/song-5.mp3', start: 50, duration: 5, autoplay: true },
        options: [
          'Сергей Лазарев — «Даже если ты уйдёшь»',
          'Дима Билан — «Невозможное возможно»',
          'Дима Билан — «Never Let You Go»',
          'Влад Топалов — «За любовь»',
        ],
        correct: 1,
      },
    ],
  },

  {
    type: 'chgk',
    title: 'Квиздец',
    description:
      'Шесть вопросов в духе «Что? Где? Когда?». 30 секунд на чтение вопроса, затем минута на размышление — ' +
      'ответ пишем на листочке. Правильные ответы разберём после раунда.',
    // Таймер на каждом вопросе: сначала чтение, потом размышление, в конце — сигнал.
    readSeconds: 30,
    thinkSeconds: 60,
    // Музыка, которая играет всё время размышления.
    thinkMusic: 'chgk/think.mp3',
    // accept — что ещё засчитывается, comment — пояснение. Показываются только в блоке ответов после раунда.
    questions: [
      {
        text:
          'В средние века нечистоты выливали из окон домов. По одной из версий, отсюда происходит традиция ' +
          'ДЕЛАТЬ ЭТО при приветствии. Ответьте двумя словами, что такое ДЕЛАТЬ ЭТО.',
        answer: 'Снимать шляпу',
        accept: 'снимать шапку',
        comment: 'Шляпа могла пахнуть плохо, и наклонять её в сторону того, кому кланяешься, было не комильфо.',
      },
      {
        text:
          'Группировка, орудовавшая в XXI веке, останавливала автомобили и вытаскивала из них людей. ' +
          'В народе её прозвали «Банда ПРОПУСК». Заполните ПРОПУСК трёхбуквенной аббревиатурой.',
        answer: 'ГТА',
        accept: 'GTA',
        comment:
          'Вытаскивание водителей при краже автомобиля — один из самых запоминающихся приёмов в серии игр Grand Theft Auto.',
      },
      {
        text:
          'Примерно до второго века китайцы использовали в известной триаде «ткань» вместо НЕЁ. Назовите ЕЁ.',
        answer: 'Бумага',
        comment:
          '«Камень, ножницы, бумага» — очень древняя игра, зародившаяся в Китае. ' +
          'До изобретения в Китае же бумаги игра называлась «камень, ножницы, ткань».',
      },
      {
        text:
          'На необычном фото Синди Кэрол девушка держит на руках чёрного кота, стоит под НЕЙ, ' +
          'а перед её ногами лежат осколки зеркала. Назовите ЕЁ одним словом.',
        answer: 'Лестница',
        comment:
          'Фото посвящено тематике суеверий. Кроме того, на голове у девушки шляпка с числом 13. ' +
          'Ходить под лестницей — плохая примета.',
      },
      {
        text:
          'Героине романа, глядевшей на дым горящих хлопковых плантаций, представлялись ТАКИЕ деньги. ' +
          'Ответьте двумя словами: какие?',
        answer: 'Унесённые ветром',
        comment: 'Янки подожгли хлопковые плантации О’Хара, лишив Скарлетт основного источника доходов.',
      },
      {
        text:
          'Журналистка Рита Ски́тер — персонаж серии книг о Гарри Поттере. Согласно одной версии фанатов, ' +
          'Риту изгнали из мира волшебников, и она стала... кем?',
        answer: 'Джоан Роулинг',
        accept: 'Роулинг; автором книг о Гарри Поттере',
        comment: 'Якобы Рита, не понаслышке зная все эти события, и написала серию книг.',
      },
    ],
  },

  {
    type: 'shazam',
    title: 'Шазам',
    description:
      'Угадайте исполнителя по трём отрывкам — от самой редкой песни к самой известной. ' +
      'Угадали по первому — 1,5 балла, по второму — 1, по третьему — 0,5.',
    // Треки идут от самой редкой песни к самой известной. Порядок можно поменять прямо на странице
    // (режим «Подготовка») — он запоминается в этом браузере; чтобы закрепить для всех, переставьте строки здесь.
    // Чтобы играл только отрывок, добавьте треку start и duration (в секундах).
    questions: [
      {
        artist: 'Mylène Farmer',
        tracks: [
          { title: 'Rolling Stone', file: 'shazam/mylene-farmer-rolling-stone.mp3', duration: 18 },
          { title: 'Je te rends ton amour', file: 'shazam/mylene-farmer-je-te-rends-ton-amour.mp3', duration: 28 },
          { title: 'Fuck Them All', file: 'shazam/mylene-farmer-fuck-them-all.mp3', duration: 22 },
        ],
      },
      {
        artist: 'Браво',
        tracks: [
          { title: 'Блюз прошлого лета', file: 'shazam/bravo-blyuz-proshlogo-leta.mp3', duration: 21 },
          { title: 'Чудесная страна', file: 'shazam/bravo-chudesnaya-strana.mp3', duration: 23 },
          { title: 'Этот город', file: 'shazam/bravo-etot-gorod.mp3', duration: 22 },
        ],
      },
      {
        artist: 'Depeche Mode',
        tracks: [
          { title: 'Freelove', file: 'shazam/depeche-mode-freelove.mp3', duration: 25 },
          { title: 'Precious', file: 'shazam/depeche-mode-precious.mp3', duration: 18 },
          { title: 'Enjoy the Silence', file: 'shazam/depeche-mode-enjoy-the-silence.mp3', duration: 16 },
        ],
      },
      {
        artist: 'Lady Gaga',
        tracks: [
          { title: 'Teeth', file: 'shazam/lady-gaga-teeth.mp3', duration: 20 },
          { title: 'Garden of Eden', file: 'shazam/lady-gaga-garden-of-eden.mp3', duration: 22 },
          { title: 'Judas', file: 'shazam/lady-gaga-judas.mp3', duration: 22 },
        ],
      },
      {
        artist: 'Fall Out Boy',
        tracks: [
          { title: 'My Songs Know What You Did in the Dark (Light Em Up)', file: 'shazam/fall-out-boy-my-songs.mp3', duration: 18 },
          { title: 'The Take Over, the Breaks Over', file: 'shazam/fall-out-boy-take-over.mp3', duration: 12 },
          { title: 'Dance, Dance', file: 'shazam/fall-out-boy-dance-dance.mp3', duration: 29 },
        ],
      },
      {
        artist: 'Shakira',
        tracks: [
          { title: 'Chantaje', file: 'shazam/shakira-chantaje.mp3', duration: 21 },
          { title: 'Addicted to You', file: 'shazam/shakira-addicted-to-you.mp3', duration: 23 },
          { title: 'La Tortura', file: 'shazam/shakira-la-tortura.mp3', duration: 19 },
        ],
      },
      {
        artist: 'БиС',
        tracks: [
          { title: 'Не молчи', file: 'shazam/bis-ne-molchi.mp3', duration: 25 },
          { title: 'Живой цветок', file: 'shazam/bis-zhivoy-tsvetok.mp3', duration: 23 },
          { title: 'Катя', file: 'shazam/bis-katya.mp3', duration: 29 },
        ],
      },
    ],
  },

  {
    type: 'meme',
    title: 'Продолжи фразу из мема',
    description: 'Смотрим мем. В какой-то момент звук пропадает — допишите, что прозвучало дальше.',
    // muteAt — секунда, на которой пропадает звук; lead — начало фразы на экране; answer — продолжение.
    questions: [
      { title: 'Кандибобер', file: 'memes/kandibober.mp4', muteAt: null, lead: '', answer: '' },
      { title: 'Amazing: сколько details в этом пиджаке', file: 'memes/amazing.mp4', muteAt: null, lead: '', answer: '' },
      { title: 'Можете сделать экспертизу', file: 'memes/expertiza.mp4', muteAt: null, lead: '', answer: '' },
      { title: 'Наталья, морская пехота', file: 'memes/natalya.mp4', muteAt: null, lead: '', answer: '' },
      { title: 'Ящерица', file: 'memes/lizard.mp4', muteAt: null, lead: '', answer: '' },
      { title: 'Эх, распаковочка', file: 'memes/raspakovka.mp4', muteAt: null, lead: '', answer: '' },
      { title: 'Антон, капуста должна дать сок', file: 'memes/kapusta.mp4', muteAt: null, lead: '', answer: '' },
    ],
  },

  {
    type: 'match',
    title: 'Экстрасенс и фраза',
    description:
      'Четыре экстрасенса из «Битвы экстрасенсов», «Битвы сильнейших» и «Экстрасенсы. Реванш» — ' +
      'и четыре цитаты. Сопоставьте, кто что сказал.',
    questions: [
      {
        // who — кто сказал фразу. order — в каком порядке фразы показываются на экране.
        pairs: [
          { who: '', phrase: 'Ребят, ну какие вы сильнейшие?' },
          { who: '', phrase: 'Иди ищи зелёный забор' },
          { who: '', phrase: 'Срочно позовите Олега!' },
          { who: '', phrase: '' }, // TODO: четвёртая фраза (в надиктовке не разобрать)
        ],
        order: [2, 0, 3, 1],
      },
    ],
  },

  {
    type: 'plain',
    title: 'Не такие уж плохие песни',
    description: 'Правила объясним позже.',
    questions: [],
  },
]
