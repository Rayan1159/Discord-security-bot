import { randomInt } from "crypto";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CHAR_WIDTH = 40;
const HEIGHT = 70;

export function generateCaptcha(length = 6): { code: string, svg: string } {
    let code = "";
    for (let i = 0; i < length; i++) {
        code += CHARS[randomInt(CHARS.length)];
    }

    const width = CHAR_WIDTH * length + 20;

    let noise = "";
    for (let i = 0; i < 6; i++) {
        noise += `<line x1="${randomInt(width)}" y1="${randomInt(HEIGHT)}" x2="${randomInt(width)}" y2="${randomInt(HEIGHT)}" stroke="hsl(${randomInt(360)}, 60%, 70%)" stroke-width="2"/>`;
    }

    let chars = "";
    for (let i = 0; i < code.length; i++) {
        const x = 20 + i * CHAR_WIDTH;
        const y = 45 + randomInt(-8, 9);
        const rotate = randomInt(-25, 26);
        chars += `<text x="${x}" y="${y}" transform="rotate(${rotate} ${x} ${y})" font-size="34" font-family="monospace" fill="hsl(${randomInt(360)}, 70%, 35%)">${code[i]}</text>`;
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}"><rect width="100%" height="100%" fill="#f0f0f0"/>${noise}${chars}</svg>`;

    return {
        code,
        svg
    };
}
