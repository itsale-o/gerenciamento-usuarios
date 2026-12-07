import { API_URL } from "./apiUrl";
const KEY_1 = import.meta.env.VITE_KEY1;
const KEY_2 = import.meta.env.VITE_KEY2;
let cachedKeyDay = null;
let keyDayExpiresAt = 0;

import { generateToken, decodeJWT } from "../utils/jwt";

// Leitura das respostas
async function readResponse (response) {
    const text = await response.text();

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

// Etapa 1 -> KeyDay
export async function getKeyDay() {
    // Verifica o cache
    if (
        cachedKeyDay &&
        Date.now() < keyDayExpiresAt - 30000
    ) {
        return cachedKeyDay;
    }

    try {
        const token = await generateToken(KEY_1);
        const response = await fetch(`${API_URL}/tkday`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                key: KEY_2
            })
        });
        const responseBody = await response.text();

        if (!response.ok) {
            throw new Error(
                `Erro ao recuperar Key Day: HTTP ${response.status} - ${responseBody}`
            );
        }

        const data = decodeJWT(responseBody);

        if (!data["1"]) {
            throw new Error("Key Day não encontrada na resposta.");
        }

        cachedKeyDay = data["1"];
        keyDayExpiresAt = data.exp * 1000;

        return cachedKeyDay;

    } catch (error) {
        console.error("[TKDAY] Erro:", error);
        throw error;
    }
}

// Etapa 2 -> Criptografar dados com tkencry
export async function getTkEncry(value) {
    const KeyDay = await getKeyDay();
    const token = await generateToken(KeyDay);

    const response = await fetch(`${API_URL}/tkencry`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            str: value
        })
    });

    const responseBody = await response.text();

    if (!response.ok) {
        throw new Error(
            `Erro ao recuperar variante: HTTP ${response.status} - ${responseBody}`
        );
    }

    const data = decodeJWT(responseBody);

    return data["1"];
}

export async function initializeEncryption() {
    try {
        const KeyDay = await getKeyDay();
        const TkEncry = await getTkEncry(KeyDay);

        return {
            KeyDay,
            TkEncry
        };
    } catch (error) {
        console.error("Erro ao inicializar a criptografia:", error);
        throw error;
    }
}

export async function login({
    email,
    password,
    ipPublic,
    ipPrivate,
    ipDevice = "0000000000"
}) {
    try {
        // 1. Recuperar Key Day
        const KeyDay = await getKeyDay();
        console.log("[LOGIN] KeyDay utilizado:", KeyDay);

        // 2. Criptografar os dados individualmente
        const encryptedEmail = await getTkEncry(email);
        const encryptedPassword = await getTkEncry(password);
        const encryptedPublicIP = await getTkEncry(ipPublic);
        const encryptedPrivateIP = await getTkEncry(ipPrivate);
        const encryptedDevice = await getTkEncry(ipDevice);

        // 3. Gerar JWT assinado com a Key Day
        const token = await generateToken(KeyDay);

        // 4. Montar corpo da requisição
        const body = {
            1: KEY_1,
            2: encryptedEmail,
            3: encryptedPassword,
            4: encryptedPublicIP,
            5: encryptedPrivateIP,
            6: encryptedDevice
        };

        console.log("[LOGIN] Dados enviados:", {
            key1: body["1"],
            encryptedEmail: body["2"],
            encryptedPassword: body["3"],
            encryptedPublicIP: body["4"],
            encryptedPrivateIP: body["5"],
            encryptedDevice: body["6"]
        });

        // 5. Enviar requisição de login
        const response = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });

        const responseBody = await response.text();

        if (!response.ok) {
            throw new Error(
                `Erro ao realizar login: HTTP ${response.status} - ${responseBody}`
            );
        }

        // 6. Decodificar resposta JWT
        const data = decodeJWT(responseBody);

        return {
            keyUser: data["1"],
            personCode: data["2"],
            name: data["3"],
            device: data["4"],
            birthday: data["5"],
            exp: data.exp,
            encryptedPublicIP,
        };

    } catch (error) {
        console.error("Erro em login:", error);
        throw error;
    }
}
