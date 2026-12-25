// Подготовка видео для супер-раунда (нужен ffmpeg).
//   node scripts/cut-super.mjs "папка с записями экрана"
// Обрезает интерфейс телефона, выравнивает громкость и делает картинку для финального экрана.
// Порядок показа — по имени исходного файла: public/quiz-media/super/1.mp4, 1.jpg, 2.mp4…
import { execFile } from 'node:child_process'
import { mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)
const PARALLEL = 3
const OUT = 'public/quiz-media/super'

// Область самого видео на записи экрана 566×1280: ширина:высота:x:y.
const CROP = '566:816:0:128'
const CROPS = { 1: '566:428:0:412' } // горизонтальное видео
// Секунда для картинки, если автоматически выбранный кадр неудачный.
const POSTER_AT = { 6: 8.2, 8: 9.4 }

const dir = process.argv[2]
if (!dir) throw new Error('Укажите папку с исходными видео')
mkdirSync(OUT, { recursive: true })

const queue = readdirSync(dir)
  .filter((name) => name.endsWith('.mp4'))
  .sort()
  .map((name, i) => ({ name, id: i + 1 }))

async function build({ name, id }) {
  const crop = `crop=${CROPS[id] ?? CROP}`
  const out = join(OUT, `${id}.mp4`)
  await run('ffmpeg', [
    '-v', 'error', '-y', '-i', join(dir, name), '-map_metadata', '-1',
    '-vf', `${crop},format=yuv420p`, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '23',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-movflags', '+faststart', out,
  ])
  const pick = POSTER_AT[id] ? ['-ss', String(POSTER_AT[id]), '-i', out] : ['-i', out, '-vf', 'thumbnail=90']
  await run('ffmpeg', ['-v', 'error', '-y', ...pick, '-frames:v', '1', '-q:v', '4', join(OUT, `${id}.jpg`)])
  console.log(id, '←', name)
}

await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    while (queue.length) await build(queue.shift())
  }),
)
