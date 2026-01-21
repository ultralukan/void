import { createCanvas, loadImage } from "canvas";
import fs from "fs";
import path from "path";

/**
 * Visual Interface for Pulse Wrapped Cards
 */
export interface WrappedStats {
    totalEntries: number;
    avgMood: number;
    topVibe: string;
    weeklyMoods: number[];
    firstName: string;
}

/**
 * Graphics Service: Pulse Visualizer
 * Renders high-fidelity weekly summary cards for social sharing.
 */
class VisualService {
    private readonly WIDTH = 1080;
    private readonly HEIGHT = 1920;
    private readonly CARD_MARGIN = 100;
    private readonly CARD_RADIUS = 120;

    /**
     * Generates a high-quality PNG buffer of the weekly pulse card.
     * @param stats - Aggregated weekly data
     */
    public async generateWrappedCard(stats: WrappedStats): Promise<Buffer> {
        const canvas = createCanvas(this.WIDTH, this.HEIGHT);
        const ctx = canvas.getContext("2d") as any;

        this.drawBackground(ctx);
        this.drawCentralCard(ctx);
        await this.drawLogo(ctx);
        this.drawStats(ctx, stats);
        this.drawGraph(ctx, stats.weeklyMoods);
        this.drawFooter(ctx);

        return canvas.toBuffer("image/png");
    }

    private drawBackground(ctx: any) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, this.WIDTH, this.HEIGHT);

        const drawGlow = (x: number, y: number, r: number, color: string) => {
            const g = ctx.createRadialGradient(x, y, 0, x, y, r);
            g.addColorStop(0, color);
            g.addColorStop(1, "transparent");
            ctx.save();
            ctx.globalCompositeOperation = "screen";
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        };

        drawGlow(this.WIDTH * 0.8, 300, 1200, "rgba(79, 70, 229, 0.2)");
        drawGlow(this.WIDTH * 0.2, 1400, 1000, "rgba(219, 39, 119, 0.15)");
    }

    private drawCentralCard(ctx: any) {
        const x = this.CARD_MARGIN;
        const y = 120;
        const w = this.WIDTH - (this.CARD_MARGIN * 2);
        const h = 1680;
        const r = this.CARD_RADIUS;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();

        ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
        ctx.fill();

        const strokeGrad = ctx.createLinearGradient(x, y, x + w, y + h);
        strokeGrad.addColorStop(0, "rgba(255, 255, 255, 0.4)");
        strokeGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.05)");
        strokeGrad.addColorStop(1, "rgba(255, 255, 255, 0.2)");
        ctx.strokeStyle = strokeGrad;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
    }

    private async drawLogo(ctx: any) {
        try {
            const logoPath = path.join(process.cwd(), "assets", "logo.png");
            if (fs.existsSync(logoPath)) {
                const logo = await loadImage(logoPath);
                const size = 380;
                const lx = this.WIDTH / 2 - size / 2;
                const ly = 200;

                ctx.save();
                ctx.globalCompositeOperation = "screen";
                ctx.drawImage(logo, lx, ly, size, size);
                ctx.restore();
            }
        } catch (e) { }
    }

    private drawStats(ctx: any, stats: WrappedStats) {
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffffff";

        // Title
        ctx.font = "bold 86px Helvetica";
        ctx.fillText("ТВОЙ ПУЛЬС", this.WIDTH / 2, 660);

        // Subtitle
        ctx.font = "300 38px Helvetica";
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        ctx.fillText(`ИТОГИ НЕДЕЛИ ДЛЯ ${stats.firstName.toUpperCase()}`, this.WIDTH / 2, 720);

        // Score
        ctx.font = "900 300px Helvetica";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(Math.round(stats.avgMood).toString(), this.WIDTH / 2, 1040);

        ctx.font = "bold 44px Helvetica";
        ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
        ctx.fillText("SCORE", this.WIDTH / 2, 1100);

        // Vibe
        const vibeText = `#${stats.topVibe.toUpperCase()}`;
        ctx.font = "bold 76px Helvetica";
        ctx.fillStyle = "#fbbf24";
        ctx.fillText(vibeText, this.WIDTH / 2, 1240);

        // Activity
        const label = this.getPluralDays(stats.totalEntries);
        ctx.font = "bold 34px Helvetica";
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.fillText(`${stats.totalEntries} ${label} ОСОЗНАННОСТИ`, this.WIDTH / 2, 1320);
    }

    private drawGraph(ctx: any, weeklyMoods: number[]) {
        const graphMaxH = 200;
        const graphW = this.WIDTH - 400;
        const startX = this.WIDTH / 2 - graphW / 2;
        const stepX = graphW / 6;
        const graphBottomY = 1640;

        const moods = [...weeklyMoods].reverse();
        while (moods.length < 7) moods.unshift(50);

        // Line
        ctx.beginPath();
        ctx.lineWidth = 15;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const lineGrad = ctx.createLinearGradient(startX, 0, startX + graphW, 0);
        lineGrad.addColorStop(0, "#f472b6");
        lineGrad.addColorStop(1, "#38bdf8");
        ctx.strokeStyle = lineGrad;

        ctx.save();
        ctx.shadowBlur = 30;
        ctx.shadowColor = "rgba(99, 102, 241, 0.5)";

        moods.forEach((m, i) => {
            const val = m > 10 ? m : m * 10;
            const x = startX + i * stepX;
            const y = graphBottomY - (val / 100) * graphMaxH;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.restore();

        // Points & Labels
        const days = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];
        moods.forEach((m, i) => {
            const x = startX + i * stepX;
            const val = m > 10 ? m : m * 10;
            const y = graphBottomY - (val / 100) * graphMaxH;

            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(x, y, 9, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = "bold 32px Helvetica";
            ctx.fillStyle = i === 6 ? "#ffffff" : "rgba(255, 255, 255, 0.3)";
            ctx.fillText(days[i], x, graphBottomY + 45);
        });
    }

    private drawFooter(ctx: any) {
        ctx.font = "bold 32px Helvetica";
        ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        ctx.fillText("@PULSE_LIFE_BOT", this.WIDTH / 2, this.HEIGHT - 80);
    }

    private getPluralDays(n: number): string {
        const rules = ["ДЕНЬ", "ДНЯ", "ДНЕЙ"];
        const n10 = n % 10;
        const n100 = n % 100;
        if (n10 === 1 && n100 !== 11) return rules[0];
        if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return rules[1];
        return rules[2];
    }
}

export const visualService = new VisualService();
export const generateWrappedCard = (stats: WrappedStats) => visualService.generateWrappedCard(stats);
