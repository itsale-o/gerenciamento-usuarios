import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getSession, saveSession, clearSession } from "../services/sessionService";
import { login as authenticate } from "../services/authService";
import { getDeviceInfo } from "../services/deviceService";
import { getLabel } from "../services/labelService";
let labelPromise = null;

const AuthContext = createContext(null);

function getStoredProfile() {
    try {
        const stored = localStorage.getItem("websoft_label");

        if (!stored) return null;

        const profile = JSON.parse(stored);

        if (profile.exp && profile.exp * 1000 <= Date.now()) {
            localStorage.removeItem("websoft_label");
            return null;
        }

        return profile;
    } catch (error) {
        console.error("[AUTH] Erro ao recuperar perfil:", error);
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => getSession());
    const [profile, setProfile] = useState(getStoredProfile);
    const [isLoading, setIsLoading] = useState(false);

    // Carrega o perfil do usuário
    const loadLabel = useCallback(async () => {
        if (!getSession()) return null;

        if (labelPromise) {
            return labelPromise;
        }

        labelPromise = (async () => {
            const requestedPersonCode = getSession()?.personCode;

            try {
                const data = await getLabel();

                // Evita aplicar dados de outro usuário
                if (getSession()?.personCode === requestedPersonCode) {
                    setProfile(data);
                }

                return data;

            } catch (error) {
                console.error("[AUTH] Erro ao carregar perfil:", error);
                throw error;

            } finally {
                labelPromise = null;
            }
        })();

        return labelPromise;
    }, []);

    // Realiza o login e inicializa os dados do usuário
    const login = useCallback(async ({ email, password }) => {
        setIsLoading(true);

        try {
            const deviceInfo = await getDeviceInfo();

            if (!deviceInfo.publicIP) {
                throw new Error(
                    "Não foi possível identificar o IP público do dispositivo."
                );
            }

            const result = await authenticate({
                email,
                password,
                ipPublic: deviceInfo.publicIP,
                ipPrivate: deviceInfo.privateIP || deviceInfo.publicIP,
                ipDevice: deviceInfo.deviceID || "0000000000"
            });

            const session = {
                ...result,
                ipPublic: deviceInfo.publicIP,
                ipPrivate: deviceInfo.privateIP,
                ipDevice: deviceInfo.deviceID,
                language: localStorage.getItem("language") || "BR"
            };

            saveSession(session);

            // Carrega as informações complementares
            try {
                await loadLabel();
            } catch (error) {
                console.error(
                    "[AUTH] Login realizado, mas não foi possível carregar o perfil.",
                    error
                );
            }

            return session;

        } finally {
            setIsLoading(false);
        }
    }, [loadLabel]);

    // Atualiza os dados da sessão
    const updateSession = useCallback((data) => {
        const currentSession = getSession();

        if (!currentSession) return;

        saveSession({
            ...currentSession,
            ...data
        });
    }, []);

    // Encerra a sessão
    const logout = useCallback(() => {
        clearSession();

        localStorage.removeItem("websoft_label");

        setUser(null);
        setProfile(null);
    }, []);

    // Observa alterações na sessão feitas pelos serviços
    useEffect(() => {
        function handleSessionChange() {
            setUser(getSession());
        }

        window.addEventListener(
            "websoft-session-change",
            handleSessionChange
        );

        return () => {
            window.removeEventListener(
                "websoft-session-change",
                handleSessionChange
            );
        };
    }, []);

    // Recupera o perfil quando a aplicação é inicializada
    useEffect(() => {
        if (user?.personCode) {
            loadLabel().catch(() => {});
        }
    }, [user?.personCode, loadLabel]);

    const isAuthenticated = Boolean(user?.keyUser);

    return (
        <AuthContext.Provider
            value={{
                user,
                profile,
                isAuthenticated,
                isLoading,
                login,
                logout,
                loadLabel,
                updateSession
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Hook para acessar o contexto
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth deve ser utilizado dentro de um AuthProvider."
        );
    }

    return context;
}