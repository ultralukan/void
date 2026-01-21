import fetch from 'node-fetch';
import { CONFIG } from "../core/config.js";

/**
 * AI Service Domain Interfaces
 */
export interface DailyInsight {
    mood: number;
    energy: number;
    stress: number;
    vibe: string;
    reply: string;
}

export interface WeeklyAnalysis {
    verdict: string;
    archetype: string;
    stability: number; // 1-100
}

export interface MonthlyAnalysis {
    verdict: string;
    archetype: string;
    stability: number;
    focusSphere: string; // The sphere where user was most active
}



/**
 * YandexGPT Integration Service
 * Precision-engineered for psychological deconstruction and pattern recognition.
 */
class AIService {
    private readonly API_URL = "https://llm.api.cloud.yandex.net/foundationModels/v1/completion";
    private readonly API_KEY = CONFIG.AI.YANDEX_API_KEY;
    private readonly FOLDER_ID = CONFIG.AI.YANDEX_FOLDER_ID;

    /**
     * Conducts a "Clinical Deconstruction" of a single daily journal entry.
     */
    public async analyzeDailyEntry(text: string, lang: string = "ru", isPremium: boolean = false): Promise<DailyInsight> {
        if (!this.isValidConfig()) {
            return this.getFallbackEntry(lang);
        }

        const prompt = this.getDailyPrompt(text, lang, isPremium);
        const lengthLimit = isPremium ? "500-600" : "300";

        const systemPromptRu = `Ты — умный ассистент для ведения дневника и трекинга продуктивности.
Твоя роль: Личный аналитик и коуч.
Твой тон: Естественный, профессиональный, спокойный. Избегай пафоса и лишней драмы.

Инструкция по анализу:
1. КОРОТКИЕ СТАТУСЫ (напр. "Работаю", "Был в зале"):
   - Просто зафиксируй факт. 
   - Можно добавить короткое одобрение ("Отлично", "Принято", "Так держать").
   - НЕ давай советов, если в них нет явной необходимости. НЕ пытайся найти скрытый смысл в простых действиях.

2. РАЗВЕРНУТЫЕ ЗАПИСИ (Мысли, проблемы, идеи):
   - Выдели главную мысль.
   - Если есть проблема — предложи конкретное, прагматичное решение или другой угол зрения.
   - Старайся быть полезным, а не просто "эмпатичным".`;

        const systemPromptEn = `You are a smart journal assistant and productivity tracker.
Role: Personal Analyst & Coach.
Tone: Natural, professional, calm. Avoid melodrama.

Analysis Instructions:
1. SHORT UPDATES (e.g. "Working", "Gym done"):
   - Just acknowledge the fact.
   - Brief validation is okay ("Great", "Noted", "Keep it up").
   - DO NOT give advice unless obviously needed. DO NOT overanalyze simple actions.

2. DETAILED ENTRIES (Thoughts, issues, ideas):
   - Highlight the main point.
   - If there is a problem - offer a concrete, pragmatic solution or a new perspective.
   - Aim to be useful, not just "empathetic".`;

        try {
            const result = await this.requestGPT({
                systemPrompt: lang === "ru" ? systemPromptRu : systemPromptEn,
                userPrompt: prompt,
                temperature: 0.7
            });

            return JSON.parse(this.extractJSON(result));
        } catch (error) {
            console.error("[AIService] Daily Analysis Failed:", error);
            return this.getFallbackEntry(lang);
        }
    }

    // ... (Weekly/Monthly methods remain unchanged for now)

    private getDailyPrompt(text: string, lang: string, isPremium: boolean): string {
        const lengthLimit = isPremium ? "500-600" : (text.length < 50 ? "100" : "300");

        if (lang === "ru") {
            return `ЗАПИСЬ ПОЛЬЗОВАТЕЛЯ: "${text}"

Требуемый формат ответа (JSON):
{
  "mood": 1-100,
  "energy": 1-100,
  "stress": 1-100,
  "vibe": "Тэг (1 слово, напр. 'Фокус')",
  "reply": "Текст ответа (макс ${lengthLimit} симв)."
}`;
        } else {
            return `USER ENTRY: "${text}"

Required Output JSON:
{
  "mood": 1-100,
  "energy": 1-100,
  "stress": 1-100,
  "vibe": "Tag (1 word, e.g. 'Focus')",
  "reply": "Response text (max ${lengthLimit} chars)."
}`;
        }
    }

    /**
     * Conducts a "Weekly Synthesis" of behavioral patterns.
     */
    public async analyzeWeeklyPattern(data: { entries: any[], habits: any[] }, lang: string = "ru", isPremium: boolean = false): Promise<WeeklyAnalysis> {
        if (!this.isValidConfig()) {
            return this.getFallbackWeekly(lang);
        }

        const prompt = this.getWeeklyPrompt(data, lang, isPremium);

        try {
            const result = await this.requestGPT({
                systemPrompt: "Ты — аналитик данных VOID. Твоя цель — поиск фактов и закономерностей в поведении пользователя.",
                userPrompt: prompt,
                temperature: 0.6
            });

            return JSON.parse(this.extractJSON(result));
        } catch (error) {
            console.error("[AIService] Weekly Analysis Failed:", error);
            return this.getFallbackWeekly(lang);
        }
    }

    /**
     * Conducts a "Monthly Evolution Analysis".
     */
    public async analyzeMonthlyPattern(data: { entries: any[], habits: any[] }, lang: string = "ru", isPremium: boolean = false): Promise<MonthlyAnalysis> {
        if (!this.isValidConfig()) {
            return this.getFallbackMonthly(lang);
        }

        const prompt = this.getMonthlyPrompt(data, lang, isPremium);

        try {
            const result = await this.requestGPT({
                systemPrompt: "Ты — Стратег VOID. Ты оцениваешь долгосрочный прогресс и даешь вектор развития.",
                userPrompt: prompt,
                temperature: 0.5
            });

            return JSON.parse(this.extractJSON(result));
        } catch (error) {
            console.error("[AIService] Monthly Analysis Failed:", error);
            return this.getFallbackMonthly(lang);
        }
    }



    private isValidConfig(): boolean {
        return !!(this.API_KEY && this.FOLDER_ID && !this.API_KEY.includes("your-api-key"));
    }

    private getFallbackEntry(lang: string): DailyInsight {
        return {
            mood: 50, energy: 50, stress: 50, vibe: "System_Static",
            reply: "journal.ai_fallback"
        };
    }

    private getFallbackWeekly(lang: string): WeeklyAnalysis {
        return { verdict: "Недостаточно данных для недельного синтеза. Продолжайте синхронизацию.", archetype: "Странник", stability: 50 };
    }

    private getFallbackMonthly(lang: string): MonthlyAnalysis {
        return { verdict: "Месячный цикл не завершен. Нейронная сеть ожидает накопления данных.", archetype: "Инкапсулированный", stability: 50, focusSphere: "MIND" };
    }



    private async requestGPT(params: { systemPrompt: string; userPrompt: string; temperature: number }): Promise<string> {
        const response = await fetch(this.API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Api-Key ${this.API_KEY!.trim()}`,
                "x-folder-id": this.FOLDER_ID!
            },
            body: JSON.stringify({
                modelUri: `gpt://${this.FOLDER_ID!}/yandexgpt/latest`,
                completionOptions: {
                    stream: false,
                    temperature: params.temperature,
                    maxTokens: "1000"
                },
                messages: [
                    { role: "system", text: params.systemPrompt },
                    { role: "user", text: params.userPrompt }
                ]
            })
        });

        const data: any = await response.json();
        if (data.error || !data.result) {
            throw new Error(data.message || data.error?.message || "GPT Request Failed");
        }

        return data.result.alternatives[0].message.text;
    }

    private extractJSON(text: string): string {
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) throw new Error("No JSON structure found in AI response");
        return match[0];
    }


    private getWeeklyPrompt(data: { entries: any[], habits: any[] }, lang: string, isPremium: boolean): string {
        // Serialize data effectively
        const journalContext = data.entries.map(e => `[${e.date}] ${e.text}`).join("\n");
        const habitsContext = data.habits.map(h => `${h.name}: ${h.status} (${h.rate}% success)`).join("\n");

        if (lang === "ru") {
            return `СИСТЕМНЫЙ ОТЧЕТ: НЕДЕЛЯ.
ДАННЫЕ:
[Дневник]
${journalContext}

[Привычки]
${habitsContext}

ЗАДАЧА:
Составь сводку эффективности.
1. Найди 1 главную закономерность (напр. "Пропуски спорта совпадают с жалобами на усталость в дневнике").
2. Оцени стабильность системы (User Consistency).
3. Стиль: Отчет для пилота. Четко, по пунктам.

JSON:
{
  "verdict": "Текст отчета (макс 400 симв).",
  "archetype": "Статус недели (напр. 'Оператор', 'Дрифтер', 'Архитектор')",
  "stability": 1-100
}`;
        } else {
            return `SYSTEM REPORT: WEEKLY CYCLE.
DATA:
[Journal]
${journalContext}

[Habits]
${habitsContext}

MISSION:
Compile efficiency summary.
1. Identify 1 key correlation (e.g., "Skipped habits correlate with low energy logs").
2. Rate System Stability.
3. Style: Pilot briefing. Bullet points, clear.

JSON:
{
  "verdict": "Report text (max 400 chars).",
  "archetype": "Weekly Status (e.g. 'Operator', 'Drifter', 'Architect')",
  "stability": 1-100
}`;
        }
    }

    private getMonthlyPrompt(data: { entries: any[], habits: any[] }, lang: string, isPremium: boolean): string {
        const history = data.entries.map(e => `Week ${e.week}: ${e.verdict} (Stab: ${e.stability}%)`).join("\n");

        if (lang === "ru") {
            return `СИСТЕМНЫЙ ОТЧЕТ: МЕСЯЦ.
ИСТОРИЯ ЦИКЛОВ:
${history}

ЗАДАЧА:
Стратегический анализ.
1. Определи вектор (Рост / Плато / Спад).
2. Выдай тактическую рекомендацию на следующий цикл.
3. Стиль: Главный Командный Интерфейс.

JSON:
{
  "verdict": "Текст анализа (макс 500 симв).",
  "archetype": "Глобальный статус (напр. 'Визионер', 'Исполнитель')",
  "stability": 1-100,
  "focusSphere": "MIND | BODY | FOCUS | GROWTH"
}`;
        } else {
            return `SYSTEM REPORT: MONTHLY CYCLE.
CYCLE HISTORY:
${history}

MISSION:
Strategic Analysis.
1. Determine Vector (Growth / Plateau / Decline).
2. Provide tactical recommendation for next cycle.
3. Style: Main Command Interface.

JSON:
{
  "verdict": "Analysis text (max 500 chars).",
  "archetype": "Global Status (e.g. 'Visionary', 'Executor')",
  "stability": 1-100,
  "focusSphere": "MIND | BODY | FOCUS | GROWTH"
}`;
        }
    }
}

export const aiService = new AIService();
export const analyzeDailyEntry = (text: string, lang?: string, isPremium?: boolean) => aiService.analyzeDailyEntry(text, lang, isPremium);
export const analyzeWeeklyPattern = (data: { entries: any[], habits: any[] }, lang?: string, isPremium?: boolean) => aiService.analyzeWeeklyPattern(data, lang, isPremium);
export const analyzeMonthlyPattern = (data: { entries: any[], habits: any[] }, lang?: string, isPremium?: boolean) => aiService.analyzeMonthlyPattern(data, lang, isPremium);
