const CACHE_TTL_MS = 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 5000;

export interface VpnCheckResult {
    blocked: boolean;
    type?: string;
}

const cache = new Map<string, { result: VpnCheckResult, expiresAt: number }>();

export function isPrivateIp(ip: string): boolean {
    const normalized = ip.replace(/^::ffff:/, "");

    if (normalized === "::1") return true;
    if (/^(fc|fd)/i.test(normalized)) return true;
    if (/^fe80/i.test(normalized)) return true;

    const parts = normalized.split(".").map(Number);
    if (parts.length !== 4 || parts.some(Number.isNaN)) return false;

    const [a, b] = parts;
    return (
        a === 10 ||
        a === 127 ||
        (a === 172 && b >= 16 && b <= 31) ||
        (a === 192 && b === 168) ||
        (a === 169 && b === 254)
    );
}

export async function checkVpn(ip: string): Promise<VpnCheckResult> {
    if (process.env.VPN_DETECTION === "false" || isPrivateIp(ip)) {
        return {
            blocked: false
        };
    }

    const cached = cache.get(ip);
    if (cached && cached.expiresAt > Date.now()) {
        return cached.result;
    }

    try {
        const key = process.env.PROXYCHECK_API_KEY;
        const url = `https://proxycheck.io/v2/${ip}?vpn=3&asn=1${key ? `&key=${key}` : ""}`;

        const response = await fetch(url, {
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
        });
        const data = await response.json();
        const entry = data?.[ip];

        const result: VpnCheckResult = {
            blocked: entry?.proxy === "yes",
            type: entry?.type
        };

        cache.set(ip, {
            result: result,
            expiresAt: Date.now() + CACHE_TTL_MS
        });

        return result;
    } catch (error) {
        console.error("VPN detection request failed:", error);
        return {
            blocked: false
        };
    }
}
