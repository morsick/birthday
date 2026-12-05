# Приглашение на день рождения

Одностраничный сайт-приглашение (Vite + React), вечеринка в стиле экстрасенсов.

- Тексты, дата, адрес, ссылка на вишлист — в `src/content.js`.
- Картинки дресс-кода — в `src/assets/dresscode/` (jpg/png/webp, порядок — по имени файла).
  Чтобы добавить образ, просто положите файл в эту папку.
- 100 предсказаний для карты Таро — в `src/predictions.js`.

```bash
npm install
npm run dev     # локально
npm run build   # сборка в dist/
```

Деплой: при push в `main` GitHub Actions собирает сайт и публикует на GitHub Pages
(`https://<user>.github.io/birthday/`). Если репозиторий называется иначе,
поменяйте `VITE_BASE_PATH` в `.github/workflows/deploy.yml`.
