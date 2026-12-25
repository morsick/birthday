// Всё наполнение квиза — здесь. Квиз ведущий показывает на экране,
// участники пишут ответы на листочках.
//
// Медиафайлы лежат в public/quiz-media/, в поле file — путь относительно этой папки.
// Для аудио можно не резать файл, а указать отрывок: start (сек) и duration (сек).
// Пустые строки '' — то, что ещё нужно заполнить; на экране они помечаются.
//
// Типы раундов:
//   plain  — обычный вопрос: text, по желанию image / audio / video;
//            ответ — либо answer, либо варианты options + correct;
//            вариант — строка или { text, image }, если под ним нужно фото;
//            answerAudio — отрывок, который можно включить после показа ответа
//   chgk   — вопрос с таймером (чтение → размышление → сигнал); ответы показываются
//            отдельным блоком после всех вопросов раунда
//   shazam — угадай исполнителя по трём отрывкам: artist, tracks[3]
//   meme   — продолжи фразу: file — видео с запиканной фразой, answerFile — то же место без писка, answer — сама фраза
//   playlist — видео подряд без остановки, в конце — все кадры под номерами: text, clips; ответ называют вслух

export const quizInfo = {
  kicker: 'Квиз',
  title: 'Испытание',
  subtitle: 'проверим, кто тут boy next door',
}

// Последний экран, после всех раундов.
export const quizFinal = {
  title: 'Спасибо за квиз!',
  text: 'А теперь от всех гостей ждём по тосту в честь именинницы',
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
    description: 'Смотрим мем. Одну фразу в нём запикали — напишите на листочке, что там прозвучало.',
    // Видео уже запиканы, таймкоды и размытие — в scripts/cut-memes.mjs. title виден только вместе с ответом.
    questions: [
      {
        title: 'Кандибобер',
        file: 'memes/kandibober.mp4',
        answerFile: 'memes/kandibober-answer.mp4',
        answer: 'Если я ношу кандибобер на голове, это ещё не значит, что я женщина или балерина',
      },
      {
        title: 'Смотря какой fabric',
        file: 'memes/fabric.mp4',
        answerFile: 'memes/fabric-answer.mp4',
        answer: 'Смотря сколько details в этом пиджаке',
      },
      {
        title: 'Экстриптиза',
        file: 'memes/expertise.mp4',
        answerFile: 'memes/expertise-answer.mp4',
        answer: 'Можете сделать экстриптизу',
      },
      {
        title: 'Наталья, морская пехота',
        file: 'memes/natalya.mp4',
        answerFile: 'memes/natalya-answer.mp4',
        answer: 'В другом культурном городе',
      },
      {
        title: 'Ящерица',
        file: 'memes/lizard.mp4',
        answerFile: 'memes/lizard-answer.mp4',
        answer: 'Вань, тебя вообще никто не спрашивает',
      },
      {
        title: 'Эх, распаковочка',
        file: 'memes/unpacking.mp4',
        answerFile: 'memes/unpacking-answer.mp4',
        answer: 'Уценёнка! Эх, уценёночка!',
      },
      {
        title: 'Антон и капуста',
        file: 'memes/cabbage.mp4',
        answerFile: 'memes/cabbage-answer.mp4',
        answer: 'Капуста должна дать сок',
      },
    ],
  },

  {
    type: 'plain',
    title: 'Экстрасенс и фраза',
    description: 'Звучит цитата из «Битвы экстрасенсов» — угадайте, кто это сказал. В каждом вопросе четыре варианта.',
    questions: [
      {
        text: '— Красное и белое. Красное и белое.\n— Ваш любимый магазин?',
        options: [
          { text: 'Александр Шепс', image: 'psychics/aleksandr-sheps.jpg' },
          { text: 'Марьяна Романова', image: 'psychics/maryana-romanova.jpg' },
          { text: 'Виктория Райдос', image: 'psychics/viktoriya-raidos.jpg' },
          { text: 'Артём Краснов', image: 'psychics/artem-krasnov.jpg' },
        ],
        correct: 3,
      },
      {
        text: '«Спрашивает, кто был лучше, кто на первом месте. Да если бы не кол, я была бы сейчас первая!»',
        options: [
          { text: 'Марьяна Романова', image: 'psychics/maryana-romanova.jpg' },
          { text: 'Надежда Шевченко', image: 'psychics/nadezhda-shevchenko.jpg' },
          { text: 'Джулия Ванг', image: 'psychics/julia-wang.jpg' },
          { text: 'Лиза Петрова', image: 'psychics/liza-petrova.jpg' },
        ],
        correct: 1,
      },
      {
        text: '«Это бесы были. Это бесы! Это сущность бесов! Неважно, это бесы были!»',
        options: [
          { text: 'Виктория Райдос', image: 'psychics/viktoriya-raidos.jpg' },
          { text: 'Александр Шепс', image: 'psychics/aleksandr-sheps.jpg' },
          { text: 'Влад Череватый', image: 'psychics/vlad-cherevaty.jpg' },
          { text: 'Максим Левин', image: 'psychics/maksim-levin.jpg' },
        ],
        correct: 2,
      },
      {
        text: '«Вот эти практики бить друг друга, вот это садамазабдсм, или что там…»',
        options: [
          { text: 'Надежда Шевченко', image: 'psychics/nadezhda-shevchenko.jpg' },
          { text: 'Юлий Котов', image: 'psychics/yuliy-kotov.jpg' },
          { text: 'Олег Шепс', image: 'psychics/oleg-sheps.jpg' },
          { text: 'Влад Череватый', image: 'psychics/vlad-cherevaty.jpg' },
        ],
        correct: 0,
      },
      {
        text: '«Где Олег? Где мой брат? Позовите Олега! Олега позовите! Сходите, пожалуйста, за Олегом»',
        options: [
          { text: 'Артём Краснов', image: 'psychics/artem-krasnov.jpg' },
          { text: 'Максим Левин', image: 'psychics/maksim-levin.jpg' },
          { text: 'Александр Шепс', image: 'psychics/aleksandr-sheps.jpg' },
          { text: 'Константин Гецати', image: 'psychics/konstantin-getsati.jpg' },
        ],
        correct: 2,
      },
      {
        text: '«Мы едем куда-то в ад»',
        options: [
          { text: 'Юлий Котов', image: 'psychics/yuliy-kotov.jpg' },
          { text: 'Марьяна Романова', image: 'psychics/maryana-romanova.jpg' },
          { text: 'Олег Шепс', image: 'psychics/oleg-sheps.jpg' },
          { text: 'Надежда Шевченко', image: 'psychics/nadezhda-shevchenko.jpg' },
        ],
        correct: 3,
      },
    ],
  },

  {
    type: 'plain',
    title: 'Не такие уж плохие песни',
    description:
      'Звучит песня, но одну фразу запикали. После писка песня играет ещё 5 секунд. ' +
      'Угадайте, что под ним спрятано: в каждом вопросе четыре варианта.',
    // Отрывки уже нарезаны и запиканы, таймкоды — в scripts/cut-songs.mjs.
    // answerAudio — то же место без писка, кнопка появляется вместе с ответом.
    questions: [
      {
        text: 'Сатана Печёт Блины — «Как какают рыбы»',
        audio: { file: 'songs/fish.mp3' },
        answerAudio: { file: 'songs/fish-answer.mp3' },
        options: [
          'кровь стынет в жилах',
          'волосы дыбом',
          'мурашки по телу',
          'ужас в глазах',
        ],
        correct: 1,
      },
      {
        text: 'Сатана Печёт Блины — «Логичный лесник»',
        audio: { file: 'songs/forester-1.mp3' },
        answerAudio: { file: 'songs/forester-1-answer.mp3' },
        options: [
          'ведь я логичный',
          'ведь так и есть',
          'ведь я лесник',
          'ведь так называется песня',
        ],
        correct: 2,
      },
      {
        text: 'Сатана Печёт Блины — «Логичный лесник», часть вторая',
        audio: { file: 'songs/forester-2.mp3' },
        answerAudio: { file: 'songs/forester-2-answer.mp3' },
        options: [
          'ведь об этом первый куплет',
          'ведь я лесник',
          'ведь я логичный лесник',
          'ведь я об этом спел',
        ],
        correct: 0,
      },
      {
        text: 'AlexDarkstalker98 — «Мамка не купила дьяблу 3»',
        audio: { file: 'songs/diablo.mp3' },
        answerAudio: { file: 'songs/diablo-answer.mp3' },
        options: [
          'перестать быть второсортным человеком',
          'жить полной жизнью нормально',
          'иметь счастливое детство полноценное',
          'не играть больше в CS как лох',
        ],
        correct: 2,
      },
      {
        text: 'Денис Голиков — «Филологические девушки»',
        audio: { file: 'songs/philologists.mp3' },
        answerAudio: { file: 'songs/philologists-answer.mp3' },
        options: [
          'нож',
          'язык',
          'кинжал',
          'меч',
        ],
        correct: 1,
      },
      {
        text: 'Север.17 — «Скинули»',
        audio: { file: 'songs/sever.mp3' },
        answerAudio: { file: 'songs/sever-answer.mp3' },
        options: [
          'спасибо зарядке',
          'на стильные тряпки',
          'куплю шоколадки',
          'куплю себе тапки',
        ],
        correct: 3,
      },
    ],
  },

  {
    type: 'playlist',
    title: 'Супер-раунд',
    description: 'Смотрим мемы один за другим и отвечаем на один-единственный вопрос.',
    // Видео идут подряд сами; clips — сколько их: super/1.mp4, super/2.mp4… (готовит scripts/cut-super.mjs).
    questions: [{ text: 'С какого мема Катя больше всего разъёбывается?', clips: 8 }],
  },
]
