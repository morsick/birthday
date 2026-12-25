// Нарезка песен для раунда «Не такие уж плохие песни» (нужен ffmpeg).
//   node scripts/cut-songs.mjs "папка с исходными треками"
// Для каждого вопроса делает два файла в public/quiz-media/songs/:
//   <id>.mp3        — отрывок, где фраза заменена писком, и ещё TAIL секунд после неё;
//   <id>-answer.mp3 — то же место без писка.
import { execFile } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const TAIL = 5 // сколько секунд играть после писка
const LEAD = 4 // за сколько секунд до фразы начинать отрывок с ответом
const OUT = 'public/quiz-media/songs'

// source — часть имени исходного файла; play — куски [с, по] до фразы; gap — запиканная фраза (в секундах трека).
const songs = [
  { id: 'fish', source: 'Рыбы', play: [[0, 60.3]], gap: [60.3, 62.4] },
  { id: 'forester-1', source: 'лесник', play: [[0, 7.3]], gap: [7.3, 10.2] },
  { id: 'forester-2', source: 'лесник', play: [[65, 74.6]], gap: [74.6, 76.9] },
  { id: 'diablo', source: 'диаблу', play: [[0, 30.4], [79.8, 99.9]], gap: [99.9, 102.4] },
  { id: 'philologists', source: 'filologicheskie', play: [[106, 121.42]], gap: [121.42, 122.25] },
  { id: 'sever', source: 'Скинули', play: [[0, 50.42]], gap: [50.42, 52.08] },
]

const dir = process.argv[2]
if (!dir) throw new Error('Укажите папку с исходными треками')
mkdirSync(OUT, { recursive: true })
const files = readdirSync(dir).map((name) => name.normalize('NFC'))

const FORMAT = 'aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo'
const encode = (inputs, filter, name) =>
  run('ffmpeg', [
    '-v', 'error', '-y', ...inputs, '-filter_complex', filter, '-map', '[out]',
    '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '160k', join(OUT, name),
  ])

await Promise.all(
  songs.map(async ({ id, source, play, gap: [from, to] }) => {
    const name = files.find((file) => file.includes(source))
    if (!name) throw new Error(`Нет трека «${source}»`)
    const input = join(dir, name)
    const end = to + TAIL

    // Склеиваем: куски до фразы → писк → хвост. Начало и стыки кусков чуть сглажены.
    const cut = (a, b, label, fades = '') =>
      `[0:a]atrim=${a}:${b},asetpts=PTS-STARTPTS,${FORMAT}${fades}[${label}]`
    const parts = play.map(([a, b], i) => {
      const out = i < play.length - 1 ? `,afade=t=out:st=${b - a - 0.6}:d=0.6` : ''
      const into = a > 0 ? ',afade=t=in:d=0.3' : ''
      return cut(a, b, `p${i}`, into + out)
    })
    parts.push(`sine=frequency=1000:sample_rate=44100:duration=${to - from},volume=2,${FORMAT}[beep]`)
    parts.push(cut(to, end, 'tail', `,afade=t=out:st=${TAIL - 0.4}:d=0.4`))
    const labels = [...play.map((_, i) => `[p${i}]`), '[beep]', '[tail]']
    parts.push(`${labels.join('')}concat=n=${labels.length}:v=0:a=1[out]`)

    const start = Math.max(0, from - LEAD)
    await Promise.all([
      encode(['-i', input], parts.join(';'), `${id}.mp3`),
      encode(
        ['-i', input],
        cut(start, end, 'out', `,afade=t=in:d=0.2,afade=t=out:st=${end - start - 0.4}:d=0.4`),
        `${id}-answer.mp3`,
      ),
    ])
    console.log(id, '←', name)
  }),
)
