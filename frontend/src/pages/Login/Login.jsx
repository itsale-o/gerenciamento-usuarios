import './Login.css';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTenantBranding } from '../../services/brandingService';
import { useTranslation } from 'react-i18next';
import { getAvailableLanguages } from '../../services/languageService';
import { login as authenticate } from "../../services/authService";
import { getDeviceInfo } from '../../services/deviceService';
import { saveSession } from '../../services/sessionService';

function LanguageFlag({ languageCode }) {
    if (languageCode === 'br' || languageCode === 'pt') {
        return (
            <svg viewBox="0 0 24 16" aria-hidden="true">
                <rect width="24" height="16" fill="#009b3a" />
                <path d="M12 2 22 8 12 14 2 8Z" fill="#ffdf00" />
                <circle cx="12" cy="8" r="3.3" fill="#002776" />
            </svg>
        );
    }

    if (languageCode === 'es') {
        return (
            <svg viewBox="0 0 24 16" aria-hidden="true">
                <rect width="24" height="16" fill="#c60b1e" />
                <rect y="4" width="24" height="8" fill="#ffc400" />
            </svg>
        );
    }

    if (languageCode === 'en') {
        return (
            <svg viewBox="0 0 24 16" aria-hidden="true">
                <rect width="24" height="16" fill="#b22234" />
                <path
                    d="M0 1.23h24v1.23H0zm0 2.46h24v1.23H0zm0 2.46h24v1.23H0zm0 2.46h24v1.23H0zm0 2.46h24v1.23H0zm0 2.46h24v1.23H0z"
                    fill="#fff"
                />
                <rect width="10.5" height="8.6" fill="#3c3b6e" />
                <path d="m1 1 7.5 6.2M8.5 1 1 7.2" stroke="#fff" strokeWidth="1.5" />
                <path d="m1 1 7.5 6.2M8.5 1 1 7.2" stroke="#b22234" strokeWidth=".55" />
                <path d="M4.75 1v6.2M1 4.1h7.5" stroke="#fff" strokeWidth="2" />
                <path d="M4.75 1v6.2M1 4.1h7.5" stroke="#b22234" strokeWidth=".8" />
            </svg>
        );
    }

    return <i className="bi bi-globe2" />;
}

function Login() {
    const navigate = useNavigate();
    const [branding, setBranding] = useState(null);
    const [loadingBranding, setLoadingBranding] = useState(true);
    const { t, i18n } = useTranslation("login");
    const [languages, setLanguages] = useState([]);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // 1. Carrega o brading
    useEffect(() => {
        let isMounted = true;

        getTenantBranding()
        .then((data) => {
            if (isMounted) setBranding(data);
        })
        .catch((error) => {
            console.error("Erro ao carregar brading:", error);
        })
        .finally(() => {
            if (isMounted) setLoadingBranding(false);
        });
        
        return () => {
            isMounted = false;
        };
    }, [i18n.language]);

    // 2. Carrega os idiomas disponíveis
    useEffect(() => {
        let isMounted = true;
        const currentLanguage = localStorage.getItem("language") || "BR";
        const apiLanguage = currentLanguage.split("-")[0] === "pt"
            ? "BR" : currentLanguage.split("-")[0].toUpperCase();
        
        getAvailableLanguages(apiLanguage)
        .then((data) => {
            if (isMounted) setLanguages(data.lang || []);
        })
        .catch((error) => {
            console.error("Erro ao cattegar idiomas:", error);
        });

        return () => {
            isMounted = false;
        };
    }, []);

    async function handleLogin(event) {
        event.preventDefault();
        setLoading(true);
        setError("");

        try {
            const deviceInfo = await getDeviceInfo();

            if (!deviceInfo.publicIP) {
                throw new Error("Não foi possível identificar o IP público do dispositivo.");
            }

            const result = await authenticate({ 
                email, 
                password, 
                ipPublic: deviceInfo.publicIP, 
                ipPrivate: deviceInfo.privateIP || deviceInfo.publicIP,
                ipDevice: deviceInfo.deviceID || "0000000000",
            });

            saveSession({
                ...result,
                ipPublic: deviceInfo.publicIP,
                ipPrivate: deviceInfo.privateIP,
                ipDevice: deviceInfo.deviceID,
                language: localStorage.getItem("language") || "BR"
            });

            navigate("/dashboard");
        } catch (error) {
            console.error("Erro ao realizar login:", error);
            setError(error.message || "Não foi possível realizar o login.");
        } finally {
            setLoading(false);
        }
    }

    function handleLanguageChange(event) {
        const language = event.target.value;
        i18n.changeLanguage(language);
        localStorage.setItem("language", language);
    }

    const selectedLanguage = i18n.resolvedLanguage || i18n.language;
    const languageCode = selectedLanguage.split("-")[0].toLowerCase();

    if (loadingBranding) {
        return (
            <div className="login-container login-loading">
                <div className="left-panel">
                    <div className="skeleton skeleton-logo" />
                    <div className="skeleton skeleton-input" />
                    <div className="skeleton skeleton-input" />
                    <div className="skeleton skeleton-btn" />
                </div>
                <div className="right-panel" />
            </div>
        );
    }

    const themeVars = {
        '--brand-primary': branding.colors.primary,
        '--brand-primary-hover': branding.colors.primaryHover,
        '--brand-accent': branding.colors.accent,
    };

    return (
        <div className="login-container" style={themeVars}>
            {/* ===================== PAINEL ESQUERDO ===================== */}
            <div className="left-panel">
                <div className="logo">
                    {branding.logoUrl ? (
                        // Logo real do tenant, vinda da API
                        <img src={branding.logoUrl} alt="" className="logo-img" />
                    ) : (
                        <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M28 4 L40 16 L28 16 Z" fill="#2E7DD1" />
                            <path d="M52 28 L40 40 L40 28 Z" fill="#F2A93B" />
                            <path d="M28 52 L16 40 L28 40 Z" fill="var(--brand-accent)" />
                            <path d="M4 28 L16 16 L16 28 Z" fill="#E5473A" />
                        </svg>
                    )}
                    <span className="logo-text">{branding.companyName}</span>
                </div>

                <form className="login-form" onSubmit={handleLogin}>
                    <div className="language-field">
                        <span className="field-icon language-icon" aria-hidden="true">
                            <LanguageFlag languageCode={languageCode} />
                        </span>
                        <select
                            value={selectedLanguage}
                            onChange={handleLanguageChange}
                            className="form-control form-select language-select"
                            aria-label={t("language")}
                        >
                            {languages.map((language) => (
                                <option
                                    key={language.language}
                                    value={language.language}
                                >
                                    {language.description}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-field">
                        <span className="field-icon" aria-hidden="true">
                            <i className="bi bi-person-fill" />
                        </span>
                        <input 
                            type="text" 
                            placeholder={t("user")} 
                            required 
                            className="form-control" 
                            title={t("input_user_title")}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="form-field">
                        <span className="field-icon" aria-hidden="true">
                            <i className="bi bi-lock-fill" />
                        </span>
                        <input 
                            type="password" 
                            placeholder={t("password")} 
                            required 
                            className="form-control" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <label className="captcha-placeholder">
                        <span className="captcha-check">
                            <input type="checkbox" />
                            Não sou um robô
                        </span>
                        <span className="captcha-badge">
                            reCAPTCHA
                        </span>
                    </label>
                    
                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}
                    <div className="group-btn">
                        <button
                            type="submit"
                            className="btn btn-login"
                            disabled={loading}
                        >
                            {loading ? "Entrando..." : t("sign_in")}
                        </button>     

                        <a href="#" className="link-senha">{t("forgot_password")}</a>
                    </div>
                </form>

                <div className="social-section">
                    <p>Conheça nossas Redes Sociais</p>
                    <div className="social-icons">
                        <a href="#" className="social-btn youtube" aria-label="YouTube">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23 12s0-3.6-.5-5.3c-.3-1-1.1-1.8-2.1-2.1C18.6 4 12 4 12 4s-6.6 0-8.4.6c-1 .3-1.8 1.1-2.1 2.1C1 8.4 1 12 1 12s0 3.6.5 5.3c.3 1 1.1 1.8 2.1 2.1C5.4 20 12 20 12 20s6.6 0 8.4-.6c1-.3 1.8-1.1 2.1-2.1.5-1.7.5-5.3.5-5.3zM9.8 15.5v-7l6 3.5-6 3.5z" /></svg>
                        </a>
                        <a href="#" className="social-btn facebook" aria-label="Facebook">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z" /></svg>
                        </a>
                        <a href="#" className="social-btn linkedin" aria-label="LinkedIn">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 3H3.6A.6.6 0 0 0 3 3.6v16.8a.6.6 0 0 0 .6.6h16.8a.6.6 0 0 0 .6-.6V3.6a.6.6 0 0 0-.6-.6zM8.3 18.1H5.7V9.9h2.6v8.2zM7 8.8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm11.1 9.3h-2.6v-4c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.4-.1.7v4h-2.6s.1-6.6 0-8.2h2.6v1.2c.3-.5 1-1.3 2.4-1.3 1.8 0 3.1 1.1 3.1 3.6v4.7z" /></svg>
                        </a>
                        <a href="#" className="social-btn instagram" aria-label="Instagram">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 2 .2 2.7.5.7.3 1.3.7 1.9 1.3.6.6 1 1.2 1.3 1.9.3.7.5 1.5.5 2.7.1 1.2.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 2-.5 2.7-.3.7-.7 1.3-1.3 1.9-.6.6-1.2 1-1.9 1.3-.7.3-1.5.5-2.7.5-1.2.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-2-.2-2.7-.5-.7-.3-1.3-.7-1.9-1.3-.6-.6-1-1.2-1.3-1.9-.3-.7-.5-1.5-.5-2.7C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-2 .5-2.7.3-.7.7-1.3 1.3-1.9.6-.6 1.2-1 1.9-1.3.7-.3 1.5-.5 2.7-.5C8.4 2.2 8.8 2.2 12 2.2zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.3a3.3 3.3 0 1 1 0-6.6 3.3 3.3 0 0 1 0 6.6zm5.2-8.5a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z" /></svg>
                        </a>
                    </div>
                </div>
            </div>

            {/* ===================== PAINEL DIREITO ===================== */}
            <div className="right-panel">
                <div className="right-content">
                    <h2>{branding.heroTitle}</h2>

                    <div className="hero-visual">
                        <svg viewBox="0 0 400 220" className="hero-svg" xmlns="http://www.w3.org/2000/svg">
                            <rect width="400" height="220" fill="#1c2733" />
                            <circle cx="90" cy="60" r="70" fill="#2b3a4a" opacity="0.6" />
                            <circle cx="330" cy="170" r="90" fill="#243040" opacity="0.6" />
                            <rect x="40" y="120" width="120" height="70" rx="10" fill="#33455a" />
                            <circle cx="230" cy="80" r="34" fill="none" stroke="#4CAF50" strokeWidth="1.5" opacity="0.8" />
                            <circle cx="230" cy="80" r="20" fill="none" stroke="#2E7DD1" strokeWidth="1.5" opacity="0.8" />
                            <line x1="230" y1="46" x2="230" y2="20" stroke="#4CAF50" strokeWidth="1.5" />
                            <line x1="264" y1="80" x2="290" y2="80" stroke="#2E7DD1" strokeWidth="1.5" />
                            <rect x="150" y="150" width="14" height="14" fill="#F2A93B" />
                            <rect x="172" y="150" width="14" height="14" fill="#4CAF50" />
                            <rect x="194" y="150" width="14" height="14" fill="#2E7DD1" />
                        </svg>
                        <button className="play-btn" aria-label="Reproduzir vídeo">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z" /></svg>
                        </button>
                    </div>

                    <a href={branding.whatsappLink} className="btn-whatsapp">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5A11 11 0 0 0 3.6 17.4L2 22l4.7-1.6a11 11 0 0 0 13.8-16.9zM12 20a9 9 0 0 1-4.6-1.3l-.3-.2-3 1 1-2.9-.2-.3A9 9 0 1 1 12 20zm4.9-6.6c-.3-.1-1.6-.8-1.8-.9-.2-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.1.2-.3.2-.6.1-.3-.1-1.2-.4-2.2-1.4-.8-.7-1.4-1.6-1.6-1.9-.2-.3 0-.5.1-.6l.4-.5c.1-.1.2-.3.2-.4.1-.2 0-.3 0-.4-.1-.1-.6-1.5-.8-2-.2-.5-.4-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.2.3-1 1-1 2.3s1 2.7 1.1 2.9c.1.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.6-.7 1.9-1.3.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.6-.3z" /></svg>
                        {t("contact_us")}
                    </a>
                </div>

                <div className="footer-strip">
                    <div className="footer-highlight">
                        <span className="footer-lead">Sua Empresa...</span>
                        <span className="footer-tag">nas Suas Mãos!</span>
                    </div>

                    <div className="footer-card">
                        <h4>E-mail Marketing Locaweb</h4>
                        <p>Divulgue novidades e ofertas para os seus clientes com baixo custo.</p>
                        <a href="#">CONHEÇA ›</a>
                    </div>

                    <div className="footer-card">
                        <h4>Google Workspace</h4>
                        <p>Equipes mais produtivas e conectadas com apps do Google.</p>
                        <a href="#">CONHEÇA ›</a>
                    </div>

                    <div className="footer-card">
                        <h4>Hospedagem</h4>
                        <p>Recursos ilimitados para hospedar o seu site com domínio grátis.</p>
                        <a href="#">CONHEÇA ›</a>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;