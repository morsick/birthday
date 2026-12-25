import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { quizFinal, quizInfo, rounds, SHAZAM_POINTS } from './rounds'

const POSITION_KEY = 'quiz-slide'
const LETTERS = 'АБВГДЕЖЗ'

const mediaUrl = (file) => `${import.meta.env.BASE_URL}quiz-media/${file}`
const formatPoints = (points) => String(points).replace('.', ',')

// Все экраны подряд: оглавление, для каждого раунда — заставка и вопросы, в конце — финал.
function buildSlides() {
  const slides = [{ kind: 'home' }]
  rounds.forEach((round, roundIndex) => {
    slides.push({ kind: 'intro', round, roundIndex })
    round.questions.forEach((question, questionIndex) => {
      slides.push({ kind: 'question', round, roundIndex, question, questionIndex })
    })
    // У «ЧГК»-раунда ответы идут отдельным блоком после всех вопросов.
    if (round.type === 'chgk' && round.questions.length) {
      slides.push({ kind: 'answersIntro', round, roundIndex })
      round.questions.forEach((question, questionIndex) => {
        slides.push({ kind: 'answer', round, roundIndex, question, questionIndex })
      })
    }
  })
  slides.push({ kind: 'final' })
  return slides
}

function readPosition(max) {
  try {
    const saved = Number(sessionStorage.getItem(POSITION_KEY))
    return Number.isInteger(saved) && saved >= 0 && saved <= max ? saved : 0
  } catch {
    return 0
  }
}

export default function Quiz({ onSignOut }) {
  const slides = useMemo(buildSlides, [])
  const [index, setIndex] = useState(() => readPosition(slides.length - 1))
  const [revealed, setRevealed] = useState(false)
  // Режим подготовки: видны названия треков и кнопки перестановки.
  const [prep, setPrep] = useState(false)
  const slide = slides[index]

  const go = useCallback(
    (target) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, target))
      setIndex(clamped)
      setRevealed(false)
      try {
        sessionStorage.setItem(POSITION_KEY, String(clamped))
      } catch {
        // позиция просто не запомнится
      }
    },
    [slides.length],
  )

  // Стрелки и кликер (PageUp/PageDown) листают экраны.
  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.('video, audio, input')) return
      // Режим подготовки спрятан: включается и выключается сочетанием Shift+P.
      if (event.shiftKey && event.code === 'KeyP') setPrep((v) => !v)
      else if (event.key === 'ArrowRight' || event.key === 'PageDown') go(index + 1)
      else if (event.key === 'ArrowLeft' || event.key === 'PageUp') go(index - 1)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index])

  let body
  if (slide.kind === 'home') {
    body = <Home onPick={(roundIndex) => go(slides.findIndex((s) => s.kind === 'intro' && s.roundIndex === roundIndex))} />
  } else if (slide.kind === 'intro') {
    body = <Intro round={slide.round} number={slide.roundIndex + 1} />
  } else if (slide.kind === 'answersIntro') {
    body = (
      <>
        <p className="kicker">
          ✦ Раунд {slide.roundIndex + 1} · {slide.round.title} ✦
        </p>
        <h1 className="quiz-round-heading">Ответы</h1>
        <p className="quiz-text">Сдаём листочки — разбираем правильные ответы.</p>
      </>
    )
  } else if (slide.kind === 'final') {
    body = (
      <>
        <p className="kicker">✦ Финал ✦</p>
        <h1 className="quiz-round-heading">{quizFinal.title}</h1>
        <p className="quiz-text quiz-toast">{quizFinal.text}</p>
      </>
    )
  } else if (slide.kind === 'answer') {
    body = <ChgkAnswer slide={slide} />
  } else {
    body = <Question slide={slide} revealed={revealed} prep={prep} />
  }
  const canReveal = slide.kind === 'question' && !['chgk', 'playlist'].includes(slide.round.type)

  return (
    <section className="quiz-card quiz-stage panel">
      <div className="quiz-slide" key={index}>
        {body}
      </div>

      <nav className="quiz-nav">
        <button type="button" className="action" onClick={() => go(index - 1)} disabled={index === 0}>
          ← Назад
        </button>
        {canReveal ? (
          <button type="button" className="action action-filled" onClick={() => setRevealed((v) => !v)}>
            {revealed ? 'Скрыть ответ' : 'Показать ответ'}
          </button>
        ) : null}
        <button
          type="button"
          className="action"
          onClick={() => go(index + 1)}
          disabled={index === slides.length - 1}
        >
          Далее →
        </button>
      </nav>

      <div className="quiz-links">
        {slide.kind !== 'home' ? (
          <button type="button" className="quiz-link" onClick={() => go(0)}>
            К раундам
          </button>
        ) : null}
        <button type="button" className="quiz-link" onClick={onSignOut}>
          Выйти
        </button>
      </div>
    </section>
  )
}

function Home({ onPick }) {
  return (
    <>
      <p className="kicker">✦ {quizInfo.kicker} ✦</p>
      <h1>{quizInfo.title}</h1>
      <p className="subtitle">{quizInfo.subtitle}</p>
      <ol className="quiz-rounds">
        {rounds.map((round, i) => (
          <li key={round.title}>
            <button type="button" className="quiz-round" onClick={() => onPick(i)}>
              <span className="quiz-round-number">{i + 1}</span>
              <span className="quiz-round-title">{round.title}</span>
              <span className="quiz-round-count">
                {round.questions.length ? `вопросов: ${round.questions.length}` : 'пока пусто'}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}

function Intro({ round, number }) {
  return (
    <>
      <p className="kicker">✦ Раунд {number} ✦</p>
      <h1 className="quiz-round-heading">{round.title}</h1>
      <p className="quiz-text">{round.description}</p>
      {round.questions.length === 0 ? <p className="quiz-todo">Вопросы пока не добавлены</p> : null}
    </>
  )
}

function Question({ slide, revealed, prep }) {
  const { round, roundIndex, question, questionIndex } = slide
  const View = { plain: PlainQuestion, chgk: ChgkQuestion, shazam: ShazamQuestion, meme: MemeQuestion, playlist: PlaylistQuestion }[round.type]
  return (
    <>
      <p className="kicker">
        Раунд {roundIndex + 1} · {round.title} · {questionIndex + 1} из {round.questions.length}
      </p>
      <View question={question} round={round} number={questionIndex + 1} revealed={revealed} prep={prep} />
    </>
  )
}

// Ответ под вопросом; пустое значение помечается как незаполненное.
function Answer({ label = 'Ответ', value, accept, comment }) {
  return (
    <div className="quiz-answer">
      <p className="detail-label">{label}</p>
      <p className="quiz-answer-value">{value || <Todo />}</p>
      {accept ? <p className="quiz-answer-accept">Зачёт: {accept}</p> : null}
      {comment ? <p className="quiz-answer-comment">{comment}</p> : null}
    </div>
  )
}

function Todo() {
  return <span className="quiz-todo">не заполнено</span>
}

function PlainQuestion({ question, revealed }) {
  const withPhotos = question.options?.some((option) => option.image)
  return (
    <>
      <h2 className={`quiz-heading${withPhotos ? ' quiz-quote' : ''}`}>{question.text}</h2>
      {question.image ? <QuizImage file={question.image} /> : null}
      {question.audio ? (
        <AudioClip
          {...question.audio}
          label={question.audio.autoplay ? 'Послушать ещё раз' : 'Включить отрывок'}
          showTime={!question.audio.autoplay}
        />
      ) : null}
      {question.video ? <QuizVideo file={question.video} /> : null}
      {question.options ? (
        <ol className={`quiz-options${withPhotos ? ' has-photos' : ''}`}>
          {question.options.map((option, i) => (
            <li key={i} className={revealed && i === question.correct ? 'is-correct' : revealed ? 'is-dimmed' : ''}>
              <span className="quiz-option-label">
                <span className="quiz-option-mark">{LETTERS[i]}</span>
                {option.text ?? option}
              </span>
              {option.image ? <QuizImage file={option.image} /> : null}
            </li>
          ))}
        </ol>
      ) : null}
      {revealed && question.answerAudio ? (
        <div className="quiz-answer-clip">
          <AudioClip {...question.answerAudio} label="Послушать без писка" />
        </div>
      ) : null}
      {revealed && !question.options ? <Answer value={question.answer} comment={question.comment} /> : null}
      {revealed && question.options && question.comment ? (
        <p className="quiz-text">{question.comment}</p>
      ) : null}
    </>
  )
}

function ChgkQuestion({ question, round }) {
  return (
    <>
      <p className="quiz-question">{question.text}</p>
      <Countdown
        readSeconds={round.readSeconds ?? 60}
        thinkSeconds={round.thinkSeconds ?? 60}
        music={round.thinkMusic}
      />
    </>
  )
}

function ChgkAnswer({ slide }) {
  const { round, roundIndex, question, questionIndex } = slide
  return (
    <>
      <p className="kicker">
        Раунд {roundIndex + 1} · {round.title} · ответ {questionIndex + 1} из {round.questions.length}
      </p>
      <p className="quiz-question quiz-question-small">{question.text}</p>
      <Answer value={question.answer} accept={question.accept} comment={question.comment} />
    </>
  )
}

// Звуковой сигнал без файлов — через Web Audio.
let audioContext = null
function beep({ count = 1, frequency = 880, length = 0.18, gap = 0.12 } = {}) {
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)()
    audioContext.resume()
    for (let i = 0; i < count; i += 1) {
      const startAt = audioContext.currentTime + i * (length + gap)
      const oscillator = audioContext.createOscillator()
      const gain = audioContext.createGain()
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, startAt)
      gain.gain.exponentialRampToValueAtTime(0.5, startAt + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + length)
      oscillator.connect(gain).connect(audioContext.destination)
      oscillator.start(startAt)
      oscillator.stop(startAt + length + 0.05)
    }
  } catch {
    // без звука, если браузер не дал
  }
}

const formatClock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// Таймер вопроса: чтение → размышление → сигнал. Запускается сам при открытии слайда.
function Countdown({ readSeconds, thinkSeconds, music }) {
  const musicRef = useRef(null)
  const [phase, setPhase] = useState('read') // read | think | done
  const [left, setLeft] = useState(readSeconds)
  const deadline = useRef(Date.now() + readSeconds * 1000)

  const begin = (nextPhase, seconds) => {
    deadline.current = Date.now() + seconds * 1000
    setLeft(seconds)
    setPhase(nextPhase)
  }

  const startThinking = () => {
    beep({ count: 1, frequency: 660 })
    begin('think', thinkSeconds)
  }

  useEffect(() => {
    if (phase === 'done') return undefined
    const id = setInterval(() => {
      const ms = deadline.current - Date.now()
      if (ms > 0) {
        setLeft(Math.ceil(ms / 1000))
      } else if (phase === 'read') {
        startThinking()
      } else {
        beep({ count: 3, frequency: 880, length: 0.35 })
        setLeft(0)
        setPhase('done')
      }
    }, 200)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  // Музыка играет, пока идёт размышление, и замолкает вместе с таймером или при уходе со слайда.
  useEffect(() => {
    const audio = musicRef.current
    if (!audio || phase !== 'think') return undefined
    pauseOthers(audio)
    audio.currentTime = 0
    audio.play().catch(() => {})
    return () => audio.pause()
  }, [phase])

  const label = { read: 'Читаем вопрос', think: 'Время на размышление', done: 'Время вышло' }[phase]

  return (
    <div className={`quiz-timer is-${phase}`}>
      <p className="detail-label">{label}</p>
      <p className="quiz-timer-clock" role="timer">
        {formatClock(left)}
      </p>
      <div className="quiz-timer-actions">
        {phase === 'read' ? (
          <button type="button" className="quiz-link" onClick={startThinking}>
            Запустить минуту сейчас
          </button>
        ) : null}
        <button type="button" className="quiz-link" onClick={() => begin('read', readSeconds)}>
          Заново
        </button>
      </div>
      {music ? <audio ref={musicRef} src={mediaUrl(music)} preload="auto" /> : null}
    </div>
  )
}

// Порядок треков, переставленный в режиме подготовки, хранится в браузере: { исполнитель: [файлы] }.
const ORDER_KEY = 'quiz-shazam-order'

function readSavedOrders() {
  try {
    return JSON.parse(localStorage.getItem(ORDER_KEY)) || {}
  } catch {
    return {}
  }
}

function writeSavedOrders(orders) {
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(orders))
  } catch {
    // порядок просто не запомнится
  }
}

function orderedTracks(question, files) {
  const known = (files || []).map((file) => question.tracks.find((t) => t.file === file)).filter(Boolean)
  return known.length === question.tracks.length ? known : question.tracks
}

function ShazamQuestion({ question, number, revealed, prep }) {
  const [files, setFiles] = useState(() => readSavedOrders()[question.artist])
  const tracks = orderedTracks(question, files)
  const changed = tracks.some((track, i) => track !== question.tracks[i])

  const save = (next) => {
    const orders = readSavedOrders()
    if (next) orders[question.artist] = next
    else delete orders[question.artist]
    writeSavedOrders(orders)
    setFiles(next)
  }

  const move = (from, to) => {
    const next = tracks.map((t) => t.file)
    ;[next[from], next[to]] = [next[to], next[from]]
    save(next)
  }

  return (
    <>
      <h2 className="quiz-heading">
        {revealed || prep ? question.artist || <Todo /> : `Исполнитель №${number}`}
      </h2>
      <div className="quiz-tracks">
        {tracks.map((track, i) => (
          <div className="quiz-track" key={track.file}>
            <AudioClip
              {...track}
              label={`Отрывок ${i + 1}`}
              badge={`${formatPoints(SHAZAM_POINTS[i])} балла`}
              caption={revealed || prep ? track.title || <Todo /> : null}
              showTime
            />
            {prep ? (
              <div className="quiz-track-move">
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => move(i, i - 1)}
                  disabled={i === 0}
                  aria-label="Поставить раньше"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => move(i, i + 1)}
                  disabled={i === tracks.length - 1}
                  aria-label="Поставить позже"
                >
                  →
                </button>
              </div>
            ) : null}
          </div>
        ))}
      </div>
      {prep && changed ? (
        <button type="button" className="quiz-link" onClick={() => save(undefined)}>
          Вернуть исходный порядок
        </button>
      ) : null}
    </>
  )
}

function MemeQuestion({ question, number, revealed }) {
  return (
    <>
      <h2 className="quiz-heading">{revealed ? question.title : `Мем №${number}`}</h2>
      {revealed ? (
        <QuizVideo key="answer" file={question.answerFile} autoPlay />
      ) : (
        <QuizVideo key="question" file={question.file} />
      )}
      {revealed ? <Answer label="Пропущенная фраза" value={question.answer} /> : null}
    </>
  )
}

// Видео подряд: заставка → все ролики → кадры под номерами, по клику ролик можно пересмотреть.
function PlaylistQuestion({ question }) {
  const count = question.clips
  const [current, setCurrent] = useState(0) // 0 — ещё не начали, count + 1 — конец
  const [replay, setReplay] = useState(false)
  const playing = current >= 1 && current <= count

  const next = () => {
    setCurrent(replay ? count + 1 : current + 1)
    setReplay(false)
  }

  return (
    <>
      <h2 className="quiz-heading">{question.text}</h2>
      {current === 0 ? (
        <button type="button" className="action action-filled" onClick={() => setCurrent(1)}>
          ▶ Включить мемы
        </button>
      ) : null}
      {playing ? (
        <>
          <QuizVideo key={current} file={`super/${current}.mp4`} autoPlay onEnded={next} />
          <p className="quiz-text">
            Мем {current} из {count}
          </p>
          {/* Следующий ролик подгружаем заранее, чтобы не было паузы. */}
          {!replay && current < count ? (
            <video key={`next-${current}`} src={mediaUrl(`super/${current + 1}.mp4`)} preload="auto" muted hidden />
          ) : null}
        </>
      ) : null}
      {current > count ? (
        <ol className="quiz-clips">
          {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
            <li key={n}>
              <button
                type="button"
                className="quiz-clip-tile"
                onClick={() => {
                  setReplay(true)
                  setCurrent(n)
                }}
                aria-label={`Пересмотреть мем ${n}`}
              >
                <img src={mediaUrl(`super/${n}.jpg`)} alt="" />
                <span className="quiz-option-mark">{n}</span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </>
  )
}

function MissingFile({ file }) {
  return (
    <p className="quiz-missing">
      {file ? (
        <>
          Нет файла <code>public/quiz-media/{file}</code>
        </>
      ) : (
        'Файл не указан'
      )}
    </p>
  )
}

function QuizImage({ file }) {
  const [missing, setMissing] = useState(false)
  if (missing) return <MissingFile file={file} />
  return <img className="quiz-media" src={mediaUrl(file)} alt="" onError={() => setMissing(true)} />
}

function pauseOthers(current) {
  document.querySelectorAll('audio, video').forEach((el) => {
    if (el !== current) el.pause()
  })
}

// Кнопка-плеер: играет отрывок с секунды start длиной duration (или файл целиком).
function AudioClip({ file, start = 0, duration, autoplay = false, label, badge, caption, showTime = false }) {
  const [time, setTime] = useState(0)
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [missing, setMissing] = useState(!file)

  // Пауза и повторное нажатие продолжают с того же места; доигравший отрывок начинается заново.
  const playClip = (restart = false) => {
    const audio = ref.current
    if (!audio) return
    pauseOthers(audio)
    const finished = audio.ended || (duration && audio.currentTime >= start + duration)
    if (restart || finished || audio.currentTime < start) audio.currentTime = start
    // Браузер может запретить звук, если на странице ещё не было ни одного клика.
    audio.play().catch(() => {})
  }

  const toggle = () => {
    if (playing) ref.current?.pause()
    else playClip()
  }

  // Автозапуск при открытии вопроса; при уходе с экрана звук останавливается.
  useEffect(() => {
    const audio = ref.current
    if (autoplay) playClip(true)
    return () => audio?.pause()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const onTimeUpdate = () => {
    const audio = ref.current
    setTime(audio.currentTime)
    if (duration && audio.currentTime >= start + duration) audio.pause()
  }

  return (
    <div className="quiz-clip">
      <button type="button" className="quiz-clip-button" onClick={toggle} disabled={missing}>
        <span className="quiz-clip-icon" aria-hidden="true">
          {playing ? '❚❚' : '▶'}
        </span>
        <span>{label}</span>
        {badge ? <span className="quiz-clip-badge">{badge}</span> : null}
      </button>
      {showTime && !missing ? (
        <p className="quiz-clip-time">
          {formatClock(Math.floor(time))}
          <button type="button" className="quiz-link" onClick={() => playClip(true)}>
            сначала
          </button>
        </p>
      ) : null}
      {caption ? <p className="quiz-clip-caption">{caption}</p> : null}
      {missing ? <MissingFile file={file} /> : null}
      {file ? (
        <audio
          ref={ref}
          src={mediaUrl(file)}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={onTimeUpdate}
          onError={() => setMissing(true)}
        />
      ) : null}
    </div>
  )
}

function QuizVideo({ file, autoPlay = false, onEnded }) {
  const [missing, setMissing] = useState(!file)
  if (missing) return <MissingFile file={file} />
  return (
    <video
      className="quiz-media"
      src={mediaUrl(file)}
      controls
      playsInline
      autoPlay={autoPlay}
      preload="auto"
      onPlay={(e) => pauseOthers(e.currentTarget)}
      onEnded={onEnded}
      onError={() => setMissing(true)}
    />
  )
}
