import fs from 'fs/promises';
import path from 'path';
import { DateTime } from 'luxon';

const QUOTES_FILE = path.join(process.cwd(), 'data', 'quotes.json');

export interface SystemQuote {
    text: string;
    text_en?: string;
    author: string;
    author_en?: string;
    tag?: string;
}

class SystemService {
    private quotes: SystemQuote[] = [];

    /**
     * Loads quotes from file and returns the one for the current day of the month.
     */
    public async getDailyQuote(): Promise<SystemQuote> {
        if (this.quotes.length === 0) {
            await this.loadQuotes();
        }

        const day = DateTime.now().day; // 1-31
        // Use modulus to be safe, though we map 1-31 to 0-30 indexes
        const index = (day - 1) % this.quotes.length;

        return this.quotes[index] || this.getFallbackQuote();
    }

    private async loadQuotes() {
        try {
            const data = await fs.readFile(QUOTES_FILE, 'utf-8');
            this.quotes = JSON.parse(data);
        } catch (e) {
            console.error("[SystemService] Failed to load quotes.json:", e);
        }
    }

    private getFallbackQuote(): SystemQuote {
        return {
            text: "Не трать время на споры о том, каким должен быть хороший человек. Будь им.",
            author: "Марк Аврелий"
        };
    }
}

export const systemService = new SystemService();
