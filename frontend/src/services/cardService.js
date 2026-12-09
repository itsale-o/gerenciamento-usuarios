import { getKeyDay, getTkEncry } from "./authService";
import { generateToken, decodeJWT } from "../utils/jwt";
import { getSession, saveSession } from "./sessionService";
let cardsPromise = null;
const API_URL = "/api";

export function getCards() {
    if (cardsPromise) {
        return cardsPromise;
    }

    cardsPromise = getCardsRequest().finally(() => {
        cardsPromise = null;
    });

    return cardsPromise;
}

async function getCardsRequest() {
    // Etapa 1: recuperar sessão
    const sessionData = getSession();

    if (!sessionData) {
        return;
    }

    const language = sessionData.language;
    const encryptedLanguage = await getTkEncry(language);
    const keyUser = sessionData.keyUser;
    const personCode = sessionData.personCode;
    const encryptedPublicIP = sessionData.encryptedPublicIP;
    const device = sessionData.device;
    const keyDay = await getKeyDay();
    const token = await generateToken(keyDay);
    const body = {
        1: keyUser,
        2: personCode,
        3: encryptedPublicIP,
        4: device,
        5: encryptedLanguage
    };

    const response = await fetch(`${API_URL}/cards`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(body)
    });
    const responseText = await response.text();

    if (!response.ok) {
        throw new Error(
            `Erro ao buscar cartões: HTTP ${response.status} - ${responseText}`
        );
    }

    const decodedResponse = decodeJWT(responseText);
    const newKeyUser = decodedResponse.key;
    const cards = decodedResponse.cards;
    const updatedSession = {
        ...sessionData,
        keyUser: newKeyUser
    };

    saveSession(updatedSession);

    return {
        exp: decodedResponse.exp,
        key: newKeyUser,
        cards
    };
}