import { generateToken, decodeJWT } from "../utils/jwt";
const KEY_1 = import.meta.env.VITE_KEY1;
import { getSession } from "./sessionService";
const API_URL = "/api";

export async function getLabel() {
    try {
        const session = getSession();
        const token = await generateToken(KEY_1);

        if (!session) {
            throw new Error("Sessão não encontrada. Faça login novamente.");
        }

        const body = {
            wid: session.personCode
        };

        const response = await fetch(`${API_URL}/wlabel`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
        const error = await response.text();

        console.error("[WLABEL] Erro da API:", error);

        throw new Error(`Erro ao consultar wlabel: ${response.status}`);
        }

        // 6. Recupera o JWT retornado
        const responseData = await response.text();

        // 7. Decodifica o JWT
        const data = decodeJWT(responseData);

        // 8. Organiza os dados recebidos
        const label = {
            exp: data.exp,
            nickname: data["1"],
            whatsapp: data["2"],
            facebook: data["3"],
            twitter: data["4"],
            linkedin: data["5"],
            instagram: data["6"],
            youtube: data["7"],
            tiktok: data["8"],
            telegram: data["9"],
            image: data["10"]
        };

        localStorage.setItem("websoft_label", JSON.stringify(label));

        return label;

    } catch (error) {
        console.error("[WLABEL] Erro:", error);
        throw error;
    }
}