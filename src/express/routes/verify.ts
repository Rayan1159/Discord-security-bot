import { Router, type Response } from "express";
import { container } from "@sapphire/framework";

import verifyUser from "../../utils/verifyUser";
import { generateCaptcha } from "../../utils/captcha";
import { checkVpn } from "../../utils/vpnDetection";

import {
    checkAccountAge,
    generatePowChallenge,
    verifyPow
} from "../../utils/humanityChecks";

import {
    getVerificationSession,
    setCaptchaChallenge,
    registerFailedAttempt,
    deleteVerificationSession
} from "../../utils/verificationSessions";

import { MIN_SOLVE_MS, POW_DIFFICULTY_BITS, VERIFICATION_ROLE_NAME } from "../../utils/constants";

export const verifyRouter = Router();

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 30;
const requestsByIp = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const requests = (requestsByIp.get(ip) ?? []).filter(
        (timestamp) => timestamp > now - RATE_LIMIT_WINDOW_MS
    );
    requests.push(now);
    requestsByIp.set(ip, requests);

    return requests.length > RATE_LIMIT_MAX;
}

function renderExpired(res: Response) {
    res.status(404).render("message", {
        title: "Link expired",
        message: "This verification link is invalid or has expired. Run /verify in the server to get a new one.",
        success: false
    });
}

function issueChallenge(res: Response, token: string, error: string | null = null) {
    const { code, svg } = generateCaptcha();
    const powChallenge = generatePowChallenge();
    setCaptchaChallenge(token, code, powChallenge);

    res.render("verify", {
        token: token,
        svg: svg,
        powChallenge: powChallenge,
        powDifficultyBits: POW_DIFFICULTY_BITS,
        error: error
    });
}

verifyRouter.get("/verify/:token", async (req, res) => {
    const session = getVerificationSession(req.params.token);
    if (!session) {
        renderExpired(res);
        return;
    }

    const vpn = await checkVpn(req.ip ?? "");
    if (vpn.blocked) {
        deleteVerificationSession(req.params.token);
        res.status(403).render("message", {
            title: "VPN or proxy detected",
            message: `Your connection appears to use a ${vpn.type?.toLowerCase() ?? "vpn or proxy"}. Please disable it and run /verify again.`,
            success: false
        });
        return;
    }

    const { ok, ageDays } = checkAccountAge(session.user_id);
    if (!ok) {
        deleteVerificationSession(req.params.token);
        res.status(403).render("message", {
            title: "Account too new",
            message: `Your account is ${Math.floor(ageDays)} day(s) old. Accounts must be at least 7 days old to verify, please try again later.`,
            success: false
        });
        return;
    }

    issueChallenge(res, req.params.token);
});

verifyRouter.post("/verify/:token", async (req, res) => {
    if (isRateLimited(req.ip ?? "unknown")) {
        res.status(429).render("message", {
            title: "Too many requests",
            message: "You are making requests too quickly, please wait a few minutes and try again.",
            success: false
        });
        return;
    }

    const session = getVerificationSession(req.params.token);
    if (!session) {
        renderExpired(res);
        return;
    }

    if (req.body?.website) {
        deleteVerificationSession(req.params.token);
        res.render("message", {
            title: "Verified!",
            message: "You now have access to the server. You can close this tab.",
            success: true
        });
        return;
    }

    if (!session.powChallenge || !verifyPow(session.powChallenge, String(req.body?.pow ?? ""))) {
        res.status(400);
        issueChallenge(res, req.params.token, "Human check failed, please try again.");
        return;
    }

    if (Date.now() - session.captchaIssuedAt < MIN_SOLVE_MS) {
        res.status(400);
        issueChallenge(res, req.params.token, "You answered too quickly, please try again.");
        return;
    }

    const answer = String(req.body?.captcha ?? "").trim().toUpperCase();
    if (answer !== session.captchaCode.toUpperCase()) {
        const exhausted = registerFailedAttempt(req.params.token);
        if (exhausted) {
            res.status(429).render("message", {
                title: "Too many attempts",
                message: "Run /verify in the server to get a new link.",
                success: false
            });
            return;
        }

        res.status(400);
        issueChallenge(res, req.params.token, "Incorrect code, please try again.");
        return;
    }

    await verifyUser(session.user_id, session.guild_id);

    try {
        const guild = await container.client.guilds.fetch(session.guild_id);
        const member = await guild.members.fetch(session.user_id);
        const role = guild.roles.cache.find((r) => r.name === VERIFICATION_ROLE_NAME);

        if (!role) {
            throw new Error(`Verification role not found in guild ${session.guild_id}`);
        }

        await member.roles.remove(role);
    } catch (error) {
        console.error("Failed to remove verification role:", error);
        res.status(500).render("message", {
            title: "Something went wrong",
            message: "Your verification could not be completed, please contact a server admin.",
            success: false
        });
        return;
    }

    deleteVerificationSession(req.params.token);
    res.render("message", {
        title: "Verified!",
        message: "You now have access to the server. You can close this tab.",
        success: true
    });
});
