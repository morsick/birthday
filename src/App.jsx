import { useCallback, useEffect, useRef, useState } from 'react'
import { invite, oracle } from './content'
import { drawCard, nextPrediction } from './tarot'

// Все картинки из папки дресс-кода, по порядку имён файлов.
const imageModules = import.meta.glob('./assets/dresscode/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})
const dressCodeImages = Object.keys(imageModules)
  .sort()
  .map((key) => imageModules[key])

export default function App() {
  const [dressOpen, setDressOpen] = useState(false)
  const [oracleOpen, setOracleOpen] = useState(false)
  const dressButtonRef = useRef(null)
  const oracleButtonRef = useRef(null)

  const closeDress = useCallback(() => {
    setDressOpen(false)
    dressButtonRef.current?.focus()
  }, [])

  const closeOracle = useCallback(() => {
    setOracleOpen(false)
    oracleButtonRef.current?.focus()
  }, [])

  return (
    <div className="page-shell">
      <div className="stars" aria-hidden="true" />
      <div className="stars stars-twinkle" aria-hidden="true" />
      <div className="glow glow-left" aria-hidden="true" />
      <div className="glow glow-right" aria-hidden="true" />

      <main className="layout">
        <section className="invite panel">
          <Sigil />

          <p className="kicker">✦ {invite.kicker} ✦</p>
          <h1>{invite.title}</h1>
          <p className="subtitle">{invite.subtitle}</p>

          <button
            ref={oracleButtonRef}
            type="button"
            className="oracle-button"
            onClick={() => setOracleOpen(true)}
            aria-haspopup="dialog"
          >
            <span className="oracle-button-star" aria-hidden="true">
              ✦
            </span>
            {oracle.button}
          </button>

          <div className="details">
            {invite.details.map((item) => (
              <div className="detail" key={item.label}>
                <p className="detail-label">{item.label}</p>
                <p className="detail-value">{item.value}</p>
                {item.extra ? <p className="detail-extra">{item.extra}</p> : null}
              </div>
            ))}

            <div className="detail">
              <p className="detail-label">{invite.dressCode.label}</p>
              <p className="detail-value">{invite.dressCode.value}</p>
              <button
                ref={dressButtonRef}
                type="button"
                className="action"
                onClick={() => setDressOpen(true)}
                aria-haspopup="dialog"
              >
                {invite.dressCode.button}
              </button>
            </div>

            <div className="detail">
              <p className="detail-label">{invite.wishlist.label}</p>
              <p className="detail-value">{invite.wishlist.value}</p>
              <a className="action" href={invite.wishlist.url} target="_blank" rel="noreferrer">
                {invite.wishlist.button} ↗
              </a>
            </div>
          </div>

          <div className="about">
            {invite.about.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <p className="closing">{invite.closing}</p>
        </section>
      </main>

      {dressOpen ? (
        <DressCodeModal
          images={dressCodeImages}
          title={invite.dressCode.title}
          hint={invite.dressCode.hint}
          onClose={closeDress}
        />
      ) : null}

      {oracleOpen ? <OracleModal onClose={closeOracle} /> : null}
    </div>
  )
}

// Общее для окон: блокируем прокрутку страницы и ставим фокус на «Закрыть».
function useDialog(closeRef) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previous
    }
  }, [closeRef])
}

const FLIP_MS = 900
const MIN_SUSPENSE_MS = 1800

function OracleModal({ onClose }) {
  const [card, setCard] = useState(() => drawCard())
  const [prediction, setPrediction] = useState('')
  // loading — карта рубашкой вверх и «думает», revealed — перевёрнута, hiding — переворачивается обратно.
  const [phase, setPhase] = useState('loading')
  const [phrase, setPhrase] = useState(0)
  const closeRef = useRef(null)
  const timer = useRef(null)

  useDialog(closeRef)

  // Немного интриги перед тем, как карта перевернётся.
  const reveal = useCallback(() => {
    timer.current = setTimeout(() => {
      setPrediction(nextPrediction())
      setPhase('revealed')
    }, MIN_SUSPENSE_MS)
  }, [])

  useEffect(() => {
    reveal()
    return () => clearTimeout(timer.current)
  }, [reveal])

  useEffect(() => {
    if (phase !== 'loading') return undefined
    setPhrase(0)
    const timer = setInterval(() => setPhrase((i) => (i + 1) % oracle.loading.length), 1400)
    return () => clearInterval(timer)
  }, [phase])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const drawAgain = () => {
    const next = drawCard(card)
    setPhase('hiding')
    timer.current = setTimeout(() => {
      setCard(next)
      setPrediction('')
      setPhase('loading')
      reveal()
    }, FLIP_MS)
  }

  const revealed = phase === 'revealed'

  return (
    <div
      className="modal-backdrop oracle-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="oracle" role="dialog" aria-modal="true" aria-label="Предсказание на карте Таро">
        <button
          ref={closeRef}
          type="button"
          className="icon-button oracle-close"
          onClick={onClose}
          aria-label={oracle.close}
        >
          ✕
        </button>

        <div className={`tarot tarot-${phase}`}>
          <div className="tarot-glow" aria-hidden="true" />
          <div className="tarot-inner">
            <div className="tarot-face tarot-back" aria-hidden="true">
              <span className="tarot-back-stars">✦ ✦ ✦</span>
              <Sigil />
              <span className="tarot-back-moons">☽ ○ ☾</span>
            </div>
            <div className="tarot-face tarot-front" aria-hidden={!revealed}>
              <p className="tarot-numeral">{card.numeral}</p>
              <p className="tarot-ornament">✦ ☾ ✦</p>
              <p className={`tarot-text${prediction.length > 170 ? ' tarot-text-long' : ''}`}>
                {prediction}
              </p>
              <p className="tarot-name">{card.name}</p>
            </div>
          </div>
        </div>

        <p className="oracle-status" aria-live="polite">
          {revealed ? (
            <span className="visually-hidden">
              {card.name}. {prediction}
            </span>
          ) : (
            oracle.loading[phrase]
          )}
        </p>

        <div className="oracle-actions">
          <button type="button" className="action action-filled" onClick={drawAgain} disabled={!revealed}>
            {oracle.again}
          </button>
          <button type="button" className="action" onClick={onClose}>
            {oracle.close}
          </button>
        </div>
      </div>
    </div>
  )
}

function DressCodeModal({ images, title, hint, onClose }) {
  const [active, setActive] = useState(null)
  const closeRef = useRef(null)
  const touchX = useRef(null)
  const count = images.length

  const show = useCallback(
    (step) => setActive((index) => (index + step + count) % count),
    [count],
  )

  useDialog(closeRef)

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') {
        if (active !== null) setActive(null)
        else onClose()
      } else if (active !== null && event.key === 'ArrowRight') {
        show(1)
      } else if (active !== null && event.key === 'ArrowLeft') {
        show(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, onClose, show])

  const onTouchStart = (event) => {
    touchX.current = event.touches[0].clientX
  }
  const onTouchEnd = (event) => {
    if (touchX.current === null) return
    const dx = event.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) > 50) show(dx < 0 ? 1 : -1)
  }

  return (
    <div
      className="modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className={`modal panel${active !== null ? ' is-viewing' : ''}`}
        role="dialog" aria-modal="true" aria-labelledby="dress-title">
        <header className="modal-head">
          <div>
            <h2 id="dress-title">{title}</h2>
            {hint ? <p className="modal-hint">{hint}</p> : null}
          </div>
          <button
            ref={closeRef}
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Закрыть"
          >
            ✕
          </button>
        </header>

        <div className="modal-body">
          {active === null ? (
            <div className="gallery">
              {images.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  className="gallery-item"
                  onClick={() => setActive(index)}
                  aria-label={`Открыть образ ${index + 1} из ${count}`}
                >
                  <img src={src} alt="" loading="lazy" decoding="async" />
                </button>
              ))}
            </div>
          ) : (
            <div className="viewer" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <img
                className="viewer-image"
                src={images[active]}
                alt={`Образ ${active + 1} из ${count}`}
              />
              <div className="viewer-controls">
                <button type="button" className="icon-button" onClick={() => show(-1)} aria-label="Предыдущий образ">
                  ←
                </button>
                <button type="button" className="action" onClick={() => setActive(null)}>
                  Все образы · {active + 1}/{count}
                </button>
                <button type="button" className="icon-button" onClick={() => show(1)} aria-label="Следующий образ">
                  →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Всевидящее око: декоративный знак над заголовком.
function Sigil() {
  const rays = Array.from({ length: 16 }, (_, i) => (i * 360) / 16)
  return (
    <svg className="sigil" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" className="sigil-ring" />
      <circle cx="60" cy="60" r="49" className="sigil-ring sigil-dashed" />
      {rays.map((angle) => (
        <line
          key={angle}
          x1="60"
          y1="18"
          x2="60"
          y2={angle % 45 === 0 ? 30 : 25}
          transform={`rotate(${angle} 60 60)`}
          className="sigil-ray"
        />
      ))}
      <path d="M30 60 Q60 36 90 60 Q60 84 30 60 Z" className="sigil-eye" />
      <circle cx="60" cy="60" r="10" className="sigil-iris" />
      <circle cx="60" cy="60" r="4.5" className="sigil-pupil" />
      <circle cx="63" cy="57" r="1.6" className="sigil-glint" />
    </svg>
  )
}
