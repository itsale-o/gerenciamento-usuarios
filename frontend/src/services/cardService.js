import { getKeyDay, getTkEncry } from "./authService";
import { generateToken, decodeJWT } from "../utils/jwt";
import { getSession, saveSession } from "./sessionService";
let cardsPromise = null;

const API_URL = "/api";



export function getCards() {
    // Se já existe uma requisição em andamento, aguardar
    if (cardsPromise) {
        console.log("[CARDS] Requisição já em andamento. Aguardando resultado...");
        return cardsPromise;
    }

    console.log("[CARDS] Iniciando nova requisição.");

    cardsPromise = getCardsRequest().finally(() => {
        console.log("[CARDS] Requisição finalizada. Liberando Promise.");
        cardsPromise = null;
    });

    return cardsPromise;
}

async function getCardsRequest() {
    console.log("===== TESTE GET CARDS =====");

    // Etapa 1: recuperar sessão
    const sessionData = getSession();

    console.log("[CARDS] Sessão recuperada:", sessionData);

    if (!sessionData) {
        console.error("[CARDS] Nenhuma sessão encontrada.");
        return;
    }

    console.log("[CARDS] Sessão encontrada com sucesso!");

    const language = sessionData.language;

    console.log("[CARDS] Idioma original:", language);

    // Etapa 2: criptografar idioma
    const encryptedLanguage = await getTkEncry(language);

    console.log("[CARDS] Idioma criptografado:", encryptedLanguage);

    // Etapa 3: recuperar dados da sessão
    const keyUser = sessionData.keyUser;
    const personCode = sessionData.personCode;
    const encryptedPublicIP = sessionData.encryptedPublicIP;
    const device = sessionData.device;

    const keyDay = await getKeyDay();

    console.log("[CARDS] KeyDay utilizado:", keyDay);

    // Etapa 4: montar body
    const body = {
        1: keyUser,
        2: personCode,
        3: encryptedPublicIP,
        4: device,
        5: encryptedLanguage
    };

    console.log("[CARDS] Body enviado:", body);

    // Etapa 5: gerar JWT Bearer
    const token = await generateToken(keyDay);

    console.log("[CARDS] JWT Bearer gerado:", token);

    // Etapa 6: chamar endpoint
    const response = await fetch(`${API_URL}/cards`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(body)
    });

    console.log("[CARDS] Status HTTP:", response.status);

    const responseText = await response.text();

    console.log("[CARDS] Resposta completa da API:", responseText);

    if (!response.ok) {
        console.error("[CARDS] Erro retornado pela API:", responseText);

        throw new Error(
            `Erro ao buscar cartões: HTTP ${response.status} - ${responseText}`
        );
    }

    // Etapa 7: decodificar retorno
    const decodedResponse = decodeJWT(responseText);

    console.log("[CARDS] JWT decodificado:", decodedResponse);

    const newKeyUser = decodedResponse.key;
    const cards = decodedResponse.cards;

    console.log("[CARDS] Expiração:", decodedResponse.exp);
    console.log("[CARDS] Novo KeyUser:", newKeyUser);
    console.log("[CARDS] Quantidade de cartões:", cards?.length);
    console.log("[CARDS] Cartões:", cards);

    // Etapa 8: atualizar sessão com o novo KeyUser
    const updatedSession = {
        ...sessionData,
        keyUser: newKeyUser
    };

    saveSession(updatedSession);

    console.log("[CARDS] Sessão atualizada:", updatedSession);

    // Etapa 9: exibir cartões no console
    cards.forEach((card, index) => {
        console.log(`[CARDS] Cartão ${index + 1}:`, {
            id: card.id,
            code: card.code,
            description: card.description,
            url: card.url,
            icon: card.icon
        });
    });

    // Etapa 10: retornar dados
    return {
        exp: decodedResponse.exp,
        key: newKeyUser,
        cards
    };
}





// export async function getCards() {
//     try {
//         const sessionData = getSession();

//         if (!sessionData) {
//             throw new Error("Sessão não encontrada.");
//         }

//         const {keyUser, personCode, device, ipPublic, encryptedPublicIP, language} = sessionData;
        
//         if (!keyUser || !personCode || !device || !ipPublic) {
//             throw new Error("Dados incompletos na sessão");
//         }

//         const KeyDay = await getKeyDay();
//         const encryptedLanguage = await getTkEncry(language);
//         const token = await generateToken(KeyDay);

//         console.log("[CARDS] Verificação dos dados:", {
//             keyUser: typeof keyUser,
//             personCode: typeof personCode,
//             device: typeof device,
//             ipPublic: typeof ipPublic,
//             language: typeof language
//         });

//         console.log("[CARDS] Dados criptografados:", {
//             encryptedPublicIP: encryptedPublicIP,
//             encryptedLanguage: encryptedLanguage
//         });

//         const body = {
//             1: keyUser,
//             2: personCode,
//             3: encryptedPublicIP,
//             4: device,
//             5: encryptedLanguage
//         };

//         console.log("[CARDS] Payload preparado:", {
//             ...body,
//             2: "[PERSON CODE]",
//             3: "[IP PUBLIC]",
//             4: "[DEVICE]",
//             5: "[LANGUAGE]"
//         });

//         const response = await fetch(`${API_URL}/cards`, {
//             method: "POST",
//             headers: {
//                 "Content-Type": "application/json",
//                 "Authorization": `Bearer ${token}`
//             },
//             body: JSON.stringify(body)
//         });
        
//         const responseBody = await response.text();

//         if (!response.ok) {
//             throw new Error(`Erro ao recuperar cards: HTTP ${response.status} - ${responseBody}`);
//         }

//         const data = decodeJWT(responseBody);

//         console.log("[CARDS] Estrutura da resposta:", {
//             keys: Object.keys(data),
//             field1Type: typeof data["1"],
//             field2Type: typeof data["2"],
//             field2IsArray: Array.isArray(data["2"]),
//             exp: data.exp
//         });

//         if (!Array.isArray(data["2"])) {
//             throw new Error("Lista de cards inválida na resposta");
//         }

//         console.log("[CARDS] Cards recebidos:", data["2"]);

//         return data["2"];
//     } catch (error) {
//         console.error("[CARDS] Erro:", error);
//         throw error;
//     }
// }