import { randomBytes } from "crypto";

const SESSION_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export interface VerificationSession {
    user_id: string;
    guild_id: string;
    captchaCode: string;
    powChallenge: string;
    captchaIssuedAt: number;
    attempts: number;
    expiresAt: number;
}

const sessions = new Map<string, VerificationSession>();

setInterval(() => {
    const now = Date.now();
    for (const [token, session] of sessions) {
        if (session.expiresAt < now) {
            sessions.delete(token);
        }
    }
}, 60 * 1000).unref();

export function createVerificationSession(user_id: string, guild_id: string): string {
    const token = randomBytes(24).toString("hex");
    sessions.set(token, {
        user_id: user_id,
        guild_id: guild_id,
        captchaCode: "",
        powChallenge: "",
        captchaIssuedAt: 0,
        attempts: 0,
        expiresAt: Date.now() + SESSION_TTL_MS
    });

    return token;
}

export function getVerificationSession(token: string): VerificationSession | undefined {
    const session = sessions.get(token);
    if (!session) return;

    if (session.expiresAt < Date.now()) {
        sessions.delete(token);
        return;
    }

    return session;
}

export function setCaptchaChallenge(token: string, code: string, powChallenge: string): void {
    const session = sessions.get(token);
    if (!session) return;

    session.captchaCode = code;
    session.powChallenge = powChallenge;
    session.captchaIssuedAt = Date.now();
}

export function registerFailedAttempt(token: string): boolean {
    const session = sessions.get(token);
    if (!session) return true;

    session.attempts += 1;
    if (session.attempts >= MAX_ATTEMPTS) {
        sessions.delete(token);
        return true;
    }

    return false;
}

export function deleteVerificationSession(token: string): void {
    sessions.delete(token);
}
