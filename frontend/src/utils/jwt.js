
import { SignJWT } from "jose";

export async function generateToken(secretKey) {
    const secret = new TextEncoder().encode(secretKey);

    return await new SignJWT({})
        .setProtectedHeader({
            alg: "HS256"
        })
        .sign(secret);
}


export function decodeJWT(token) {
    if (typeof token !== "string") {
        throw new Error("O token JWT precisa ser uma string.");
    }

    const parts = token.split(".");

    if (parts.length !== 3 || !parts[1]) {
        throw new Error("Token JWT inválido.");
    }

    try {
        const base64 = parts[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const paddedBase64 = base64.padEnd(
            Math.ceil(base64.length / 4) * 4,
            "="
        );

        const decoded = atob(paddedBase64);

        const bytes = Uint8Array.from(
            decoded,
            char => char.charCodeAt(0)
        );

        return JSON.parse(new TextDecoder().decode(bytes));

    } catch {
        throw new Error("Não foi possível decodificar o payload JWT.");
    }
}

