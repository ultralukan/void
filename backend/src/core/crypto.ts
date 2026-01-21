import crypto from 'crypto';
import { CONFIG } from './config.js';

export class CryptoService {
    private readonly algorithm = 'aes-256-gcm';
    private readonly key: Buffer;

    constructor() {
        if (!CONFIG.SECURITY.ENCRYPTION_KEY) {
            throw new Error("ENCRYPTION_KEY is not defined in configuration");
        }
        // Ensure key is 32 bytes
        this.key = crypto.scryptSync(CONFIG.SECURITY.ENCRYPTION_KEY, 'salt', 32);
    }

    public encrypt(text: string): string {
        if (!text) return text;

        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);

        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');

        const authTag = cipher.getAuthTag().toString('hex');

        // Format: iv:authTag:content
        return `${iv.toString('hex')}:${authTag}:${encrypted}`;
    }

    public decrypt(text: string): string {
        if (!text || !text.includes(':')) return text; // Return as-is if not encrypted format

        try {
            const [ivHex, authTagHex, contentHex] = text.split(':');
            if (!ivHex || !authTagHex || !contentHex) return text;

            const iv = Buffer.from(ivHex, 'hex');
            const authTag = Buffer.from(authTagHex, 'hex');
            const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);

            decipher.setAuthTag(authTag);

            let decrypted = decipher.update(contentHex, 'hex', 'utf8');
            decrypted += decipher.final('utf8');

            return decrypted;
        } catch (error) {
            console.error('Decryption failed:', error);
            return "[ENCRYPTED DATA ERROR]";
        }
    }
}

export const cryptoService = new CryptoService();
