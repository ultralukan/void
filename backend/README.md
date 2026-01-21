# 🩺 Pulse Bot

> **Hear yourself. Track your mind. Own your week.**

Pulse is a high-performance Telegram Bot built for mental health tracking and psychological deconstruction. It uses **YandexGPT** to analyze daily journal entries, providing cold, clinical insights instead of generic advice. At the end of each week, it generates a high-fidelity visual report of the user's mental state.

---

## 🚀 Architecture Overview

The project follows a **Senior-level modular architecture**, separating concerns for scalability, maintainability, and security.

### 📂 Directory Structure
- `src/core/`: Central system logic (Configuration, Database, AI Budgeting).
- `src/bot/`: Telegram Bot orchestration (Middlewares, Handlers, Instance).
- `src/services/`: Domain-specific logic (AI Psychoanalysis, Visual Generation, Reporting).
- `src/jobs/`: Scheduled automated tasks (Weekly reports, Multi-timezone reminders).
- `src/utils/`: Shared utility functions.

---

## 🛠 Tech Stack
- **Runtime**: Node.js (TypeScript)
- **Bot Framework**: [grammY](https://grammy.dev/)
- **Database**: SQLite with [Prisma ORM](https://www.prisma.io/)
- **AI Engine**: Yandex Cloud (YandexGPT 3.0)
- **Visuals**: node-canvas (custom high-fidelity rendering)
- **Scheduling**: node-cron + Luxon (timezone-aware scheduling)

---

## 💎 Premium Features
- **Manual Reports**: Generate visual summaries at any time (limited to 1/day).
- **Infinite Journaling**: Up to 10 entry updates per day with recursive AI analysis.
- **Deep Index**: Access to advanced mental metrics (Energy, Stress, Stability).

---

## 🛡 Security & Cost Control
- **AI Budget Manager**: Prevents API overspending by tracking requests per minute.
- **Gatekeeper Middleware**: Built-in rate limiting (1.5s cooldown) and administrative banning system.
- **Batch Processing**: Database operations are batched to ensure performance with thousands of users.

---

## 🎮 Available Commands

### User Commands
- `/start` - Initialize your account and see the welcome guide.
- `/stats` - View your current week's mental summary.
- `/wrapped` - Generate your visual Pulse Card (Premium: 1/day, Free: Sunday 20:00).
- `/premium` - Upgrade to Pulse Premium for deep analysis and manual reporting.
- `/timezone <Zone>` - Set your local timezone (e.g., `Europe/Moscow`).

### Admin Commands (Restricted)
- `/admin_stats` - Real-time bot health, user count and AI load statistics.
- `/backup` - Instant database backup (.db file).
- `/ban <ID>` - Block a user from using the system.
- `/unban <ID>` - Restore user access.

---

## 🛠 Setup & Deployment

1. **Environment Variables**:
   Create a `.env` file based on the following template:
   ```env
   TELEGRAM_BOT_TOKEN="your_token"
   PAYMENT_TOKEN="your_yukassa_token"
   YANDEX_API_KEY="your_api_key"
   YANDEX_FOLDER_ID="your_folder_id"
   ADMIN_ID="your_tg_id"
   ```

2. **Installation**:
   ```bash
   npm install
   npx prisma db push
   ```

3. **Development**:
   ```bash
   npm run dev
   ```

4. **Production**:
   ```bash
   npm run build
   npm start
   ```

---

## 📝 License
Copyright © 2026 Pulse AI. All rights reserved.
