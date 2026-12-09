
const SESSION_KEY = "websoft_session";

function notifySessionChange() {
    window.dispatchEvent(new Event("websoft-session-change"));
}

// Salva os dados da sessão
export function saveSession(data) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    notifySessionChange();
}

// Recupera os dados da sessão
export function getSession() {
    const session = sessionStorage.getItem(SESSION_KEY);

    if (!session) {
        return null;
    }

    try {
        return JSON.parse(session);
    } catch (error) {
        console.error("Erro ao recuperar sessão:", error);
        clearSession();
        return null;
    }
}

// Verifica se existe uma sessão
export function isAuthenticated() {
    const session = getSession();
    return Boolean(session?.keyUser);
}

// Encerra a sessão
export function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
    notifySessionChange();
}
