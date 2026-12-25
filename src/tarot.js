import { predictions } from './predictions'

// Старшие арканы без мрачных («Смерть», «Повешенный») — у нас всё-таки праздник.
export const CARDS = [
  { id: 'fool', numeral: '0', name: 'Шут' },
  { id: 'magician', numeral: 'I', name: 'Маг' },
  { id: 'priestess', numeral: 'II', name: 'Верховная Жрица' },
  { id: 'empress', numeral: 'III', name: 'Императрица' },
  { id: 'emperor', numeral: 'IV', name: 'Император' },
  { id: 'hierophant', numeral: 'V', name: 'Иерофант' },
  { id: 'lovers', numeral: 'VI', name: 'Влюблённые' },
  { id: 'chariot', numeral: 'VII', name: 'Колесница' },
  { id: 'strength', numeral: 'VIII', name: 'Сила' },
  { id: 'hermit', numeral: 'IX', name: 'Отшельник' },
  { id: 'wheel', numeral: 'X', name: 'Колесо Фортуны' },
  { id: 'justice', numeral: 'XI', name: 'Справедливость' },
  { id: 'temperance', numeral: 'XIV', name: 'Умеренность' },
  { id: 'devil', numeral: 'XV', name: 'Дьявол' },
  { id: 'tower', numeral: 'XVI', name: 'Башня' },
  { id: 'star', numeral: 'XVII', name: 'Звезда' },
  { id: 'moon', numeral: 'XVIII', name: 'Луна' },
  { id: 'sun', numeral: 'XIX', name: 'Солнце' },
  { id: 'judgement', numeral: 'XX', name: 'Суд' },
  { id: 'world', numeral: 'XXI', name: 'Мир' },
]

const shuffle = (list) => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function drawCard(previous) {
  const pool = CARDS.filter((card) => card !== previous)
  return pool[Math.floor(Math.random() * pool.length)]
}

// Колода предсказаний: тянем по очереди, перемешиваем заново, когда кончится.
let deck = []

export function nextPrediction() {
  if (deck.length === 0) deck = shuffle(predictions)
  return deck.pop()
}
