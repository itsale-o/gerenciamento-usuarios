import { getKeyDay, getTkEncry } from "./authService";
import { generateToken, decodeJWT } from "../utils/jwt";
import { getSession } from "./sessionService";
import { API_URL } from "./apiUrl";

export async function getCards() {
    try {
        const sessionData = getSession();

        if (!sessionData) {
            throw new Error("Sessão não encontrada.");
        }

        const {keyUser, personCode, device, ipPublic, language} = sessionData;
        
        if (!keyUser || !personCode || !device || !ipPublic) {
            throw new Error("Dados incompletos na sessão");
        }

        const KeyDay = await getKeyDay();
        const encryptedPublicIP = await getTkEncry(ipPublic);
        const encryptedLanguage = await getTkEncry(language);
        const token = await generateToken(KeyDay);

        console.log("[CARDS] Verificação dos dados:", {
            keyUser: typeof keyUser,
            personCode: typeof personCode,
            device: typeof device,
            ipPublic: typeof ipPublic,
            language: typeof language
        });

        console.log("[CARDS] Dados criptografados:", {
            encryptedPublicIP: encryptedPublicIP,
            encryptedLanguage: encryptedLanguage
        });

        const body = {
            1: keyUser,
            2: personCode,
            3: encryptedPublicIP,
            4: device,
            5: encryptedLanguage
        };

        console.log("[CARDS] Payload preparado:", {
            ...body,
            2: "[PERSON CODE]",
            3: "[IP PUBLIC]",
            4: "[DEVICE]",
            5: "[LANGUAGE]"
        });

        const response = await fetch(`${API_URL}/cards`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });
        
        const responseBody = await response.text();

        if (!response.ok) {
            throw new Error(`Erro ao recuperar cards: HTTP ${response.status} - ${responseBody}`);
        }

        const data = decodeJWT(responseBody);

        if (!Array.isArray(data["2"])) {
            throw new Error("Lista de cards inválida na resposta");
        }

        console.log("[CARDS] Cards recebidos:", data["2"]);

        return data["2"];
    } catch (error) {
        console.error("[CARDS] Erro:", error);
        throw error;
    }
}