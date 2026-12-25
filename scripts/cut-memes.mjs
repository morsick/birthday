// Нарезка видео для раунда «Продолжи фразу из мема» (нужен ffmpeg).
//   node scripts/cut-memes.mjs "папка с исходными видео"
// Для каждого мема делает два файла в public/quiz-media/memes/:
//   <id>.mp4        — видео, где фраза заменена писком (и замылен текст-подсказка);
//   <id>-answer.mp4 — момент с фразой, без писка и размытия.
import { execFile } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const LEAD = 3 // за сколько секунд до фразы начинать видео с ответом
const TAIL = 2 // сколько секунд показывать после неё
const PARALLEL = 3
const OUT = 'public/quiz-media/memes'

// source — часть имени исходного файла; gap — запиканная фраза (в секундах видео);
// end — где закончить видео, если нужно не целиком;
// blur — замыленные полосы на всю ширину: y и h в пикселях исходника, from/to — секунды.
const memes = [
  { id: 'kandibober', source: 'kandibober', gap: [28.85, 33.1] },
  { id: 'fabric', source: 'fabric', gap: [44.53, 46.94], end: 54.3 },
  { id: 'expertise', source: '4163747842672', gap: [5.35, 8.95], blur: [{ y: 790, h: 290 }] },
  { id: 'natalya', source: 'natalya', gap: [20.5, 22.45], end: 28.8 },
  { id: 'lizard', source: 'Ваня', gap: [33.05, 36] },
  {
    id: 'unpacking',
    source: 'utsenenka',
    gap: [5.1, 9.15],
    // Строка «УЦЕНЁНКА», а затем вся надпись, пока она уменьшается и исчезает.
    blur: [
      { y: 776, h: 144, from: 0, to: 8.4 },
      { y: 570, h: 350, from: 8.4, to: 10.6 },
    ],
  },
  { id: 'cabbage', source: 'КАПУСТА', gap: [1, 4.36] },
]

const dir = process.argv[2]
if (!dir) throw new Error('Укажите папку с исходными видео')
mkdirSync(OUT, { recursive: true })
const files = readdirSync(dir)

const SCALE = "fps=30,scale='if(gt(iw,ih),-2,min(iw,540))':'if(gt(iw,ih),min(ih,720),-2)',format=yuv420p"
const encode = (args, name) =>
  run('ffmpeg', [
    '-v', 'error', '-y', ...args, '-map_metadata', '-1',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '24',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-ac', '2',
    '-movflags', '+faststart', join(OUT, name),
  ])

function blurred(strips = []) {
  let last = '0:v'
  const parts = strips.map(({ y, h, from = 0, to = 1e5 }, i) => {
    const step =
      `[${last}]split[a${i}][b${i}];[b${i}]crop=iw:${h}:0:${y},gblur=sigma=45:steps=3[c${i}];` +
      `[a${i}][c${i}]overlay=0:${y}:enable='gte(t,${from})*lt(t,${to})'[v${i}]`
    last = `v${i}`
    return step
  })
  return [...parts, `[${last}]${SCALE}[v]`].join(';')
}

async function build({ id, source, gap: [from, to], end, blur }) {
  const name = files.find((file) => file.normalize('NFC').includes(source))
  if (!name) throw new Error(`Нет видео «${source}»`)
  const input = join(dir, name)

  const audio =
    `[0:a]aresample=44100,asetnsamples=64,volume=0:enable='between(t,${from},${to})'[voice];` +
    `sine=frequency=1000:sample_rate=44100:duration=${to - from},volume=2,` +
    `adelay=${Math.round(from * 1000)}:all=1[beep];` +
    '[voice][beep]amix=inputs=2:duration=first:normalize=0[a]'
  await encode(
    ['-i', input, '-filter_complex', `${blurred(blur)};${audio}`, '-map', '[v]', '-map', '[a]',
      ...(end ? ['-t', String(end)] : [])],
    `${id}.mp4`,
  )

  const start = Math.max(0, from - LEAD)
  await encode(
    ['-ss', String(start), '-t', String(to + TAIL - start), '-i', input, '-vf', SCALE],
    `${id}-answer.mp4`,
  )
  console.log(id, '←', name)
}

const queue = [...memes]
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    while (queue.length) await build(queue.shift())
  }),
)
