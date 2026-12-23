// Простой вход без сервера: в коде лежит только SHA-256 от строки "логин:пароль".
// Это защита от случайных гостей, а не настоящая безопасность — код страницы
// всё равно скачивается в браузер целиком.
//
// Чтобы сменить логин/пароль, посчитайте новый хеш и вставьте его сюда:
//   node -e "console.log(require('crypto').createHash('sha256').update('admin:новый-пароль').digest('hex'))"
const CREDENTIALS_HASH = '6415671ac0291d40fbbb6db429e0480e2565b9358729784c7f848f04b6a1d76d'

const STORAGE_KEY = 'quiz-auth'

async function sha256(text) {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function signIn(login, password) {
  const hash = await sha256(`${login.trim().toLowerCase()}:${password}`)
  if (hash !== CREDENTIALS_HASH) return false
  try {
    sessionStorage.setItem(STORAGE_KEY, hash)
  } catch {
    // Хранилище недоступно (приватный режим) — вход просто не запомнится.
  }
  return true
}

// Вход помнится до закрытия вкладки.
export function isSignedIn() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === CREDENTIALS_HASH
  } catch {
    return false
  }
}

export function signOut() {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // нечего очищать
  }
}
