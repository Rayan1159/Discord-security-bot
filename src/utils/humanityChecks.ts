import { randomBytes } from "crypto";

import { MIN_ACCOUNT_AGE_DAYS, POW_DIFFICULTY_BITS } from "./constants";

const DISCORD_EPOCH = 1420070400000n;

export function accountAgeDays(user_id: string): number {
    const timestamp = Number(BigInt(user_id) >> 22n) + Number(DISCORD_EPOCH);
    return (Date.now() - timestamp) / (24 * 60 * 60 * 1000);
}

export function checkAccountAge(user_id: string): { ok: boolean, ageDays: number } {
    const ageDays = accountAgeDays(user_id);
    return {
        ok: ageDays >= MIN_ACCOUNT_AGE_DAYS,
        ageDays: ageDays
    };
}

export function fnv1a(input: string): number {
    let hash = 0x811c9dc5;
    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
}

export function generatePowChallenge(): string {
    return randomBytes(8).toString("hex");
}

export function verifyPow(challenge: string, nonce: string): boolean {
    if (!/^\d{1,12}$/.test(nonce)) return false;

    const mask = (1 << POW_DIFFICULTY_BITS) - 1;
    return (fnv1a(`${challenge}:${nonce}`) & mask) === 0;
}
