# 🛡️ VOID

Умный личный дневник с трекером привычек и ИИ-анализом состояния.

## 🏗 Структура

- **[backend](file:///Users/alexander/Projects/own/void-monorepo/backend)**: API, база данных и Telegram-бот (Node.js)
- **[frontend](file:///Users/alexander/Projects/own/void-monorepo/frontend)**: Веб-интерфейс (React 19)
- **assets**: Статические ресурсы

## 🛠 Стек

- **Код**: TypeScript
- **Бэкенд**: Node.js 22, Prisma, Grammy.js
- **Фронтенд**: React 19, Vite, Tailwind v4
- **ИИ**: YandexGPT

## 🚀 Как запустить

### Подготовка
- Node.js 20+
- Docker

### Разработка (Dev)
```bash
docker compose -f docker-compose.dev.yml up --build
```
- **Фронтенд**: [localhost:5173](http://localhost:5173)
- **API**: [localhost:3000](http://localhost:3000)

### Продакшн
```bash
docker compose up --build
```

## 🛡 Основные фичи

- **Дневник**: Записывай мысли, ИИ проанализирует твое состояние.
- **Привычки**: Удобный трекер с системой прогрессии.
- **ИИ-анализ**: Глубокий разбор паттернов поведения и настроения.
- **Отчетность**: Наглядные графики и отчеты за неделю/месяц.
