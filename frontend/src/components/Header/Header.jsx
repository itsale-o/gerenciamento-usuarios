import './Header.css';
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getSession, clearSession } from '../../services/sessionService';
import { useLocation, useNavigate } from 'react-router-dom';
import { CHANNEL_PROFILES } from '../../constants/channelProfiles';

const FIXED_TABS = [
    { path: '/dashboard', labelKey: 'nav_dashboard', icon: 'bx-grid-alt' },
    { path: '/produtos', labelKey: 'nav_store', icon: 'bx-store-alt' },
    { path: '/suporte', labelKey: 'nav_support', icon: 'bx-headphone' },
];

const DYNAMIC_TABS = [
    { path: '/erp', labelKey: 'system_home.title', icon: 'bx-devices', namespace: 'header' },
    { path: '/erp/faturas', labelKey: 'system_invoices.title', icon: 'bx-receipt', namespace: 'header' },
    { path: '/erp/planos', labelKey: 'system_plans.title', icon: 'bx-layer', namespace: 'header' },
    { path: '/erp/suporte', labelKey: 'system_support.title', icon: 'bx-headphone', namespace: 'header' },
    { path: '/erp/conta', labelKey: 'system_account.title', icon: 'bx-user-circle', namespace: 'header' },
    { path: '/gestor', labelKey: 'nav_manager', icon: 'bx-briefcase-alt-2', namespace: 'navbar' },
    { path: '/gestor/pessoas', labelKey: 'people.title', icon: 'bx-group', namespace: 'header' },
    { path: '/gestor/sistemas', labelKey: 'systems.title', icon: 'bx-devices', namespace: 'header' },
    { path: '/gestor/financeiro', labelKey: 'financial.title', icon: 'bx-wallet', namespace: 'header' },
    { path: '/gestor/administrar', labelKey: 'administrate.title', icon: 'bx-cog', namespace: 'header' },
    { path: '/produtos/novo', labelKey: 'new_product.title', icon: 'bx-plus-circle', namespace: 'header' },
    { path: '/suporte/chamados', labelKey: 'my_tickets.title', icon: 'bx-message-square-detail', namespace: 'header' },
    { path: '/suporte/solucoes', labelKey: 'solutions.title', icon: 'bx-book-open', namespace: 'header' },
    { path: '/clientes', label: 'Clientes', icon: 'bx-user' },
    { path: '/clientes/novo', label: 'Novo cliente', icon: 'bx-user-plus' },
    { path: '/configuracoes', label: 'Configurações', icon: 'bx-cog' },
    { path: '/test-device', label: 'Dispositivo', icon: 'bx-mobile-alt' },
];

const ALL_TABS = [...FIXED_TABS, ...DYNAMIC_TABS];

function getTab(pathname) {
    const knownTab = ALL_TABS.find((tab) => tab.path === pathname);

    if (knownTab) return knownTab;

    const channelMatch = pathname.match(/^\/(revenda|parceiro|integrador|contador|consultor)(?:\/[^/]+)?$/);

    if (channelMatch) {
        const channelType = channelMatch[1];
        const profile = CHANNEL_PROFILES[channelType];

        return {
            path: `/${channelType}`,
            label: profile.label,
            icon: profile.icon,
            matchDescendants: true,
        };
    }

    const slug = pathname.split('/').filter(Boolean).pop();

    return {
        path: pathname,
        label: slug ? slug.replace(/[-_]/g, ' ').replace(/^./, (letter) => letter.toUpperCase()) : 'Página',
        icon: 'bx-file',
    };
}

function Header() {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [user, setUser] = useState(null);
    const [ipPublic, setIpPublic] = useState(null);
    const [dynamicTabs, setDynamicTabs] = useState([]);
    const dropdownRef = useRef(null);
    const tabsRef = useRef(null);
    const { t } = useTranslation("navbar");
    const { t: tHeader } = useTranslation("header");
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const currentTab = getTab(location.pathname);

        if (!FIXED_TABS.some((tab) => tab.path === currentTab.path)) {
            const timeoutId = setTimeout(() => {
                setDynamicTabs((currentTabs) => currentTabs.some((tab) => tab.path === currentTab.path)
                    ? currentTabs
                    : [...currentTabs, currentTab]);
            }, 0);

            return () => clearTimeout(timeoutId);
        }

        return undefined;
    }, [location.pathname]);

    useEffect(() => {
        const session = getSession();

        if (session) {
            setUser(session.name);
            setIpPublic(session.ipPublic)
        }
    }, []);

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const tabsElement = tabsRef.current;

        if (!tabsElement) return undefined;

        function handleTabsWheel(event) {
            if (event.deltaY === 0 || tabsElement.scrollWidth <= tabsElement.clientWidth) return;

            event.preventDefault();
            tabsElement.scrollLeft += event.deltaY;
        }

        tabsElement.addEventListener('wheel', handleTabsWheel, { passive: false });

        return () => tabsElement.removeEventListener('wheel', handleTabsWheel);
    }, []);

    function closeTab(path, event) {
        event.stopPropagation();

        const tabIndex = dynamicTabs.findIndex((tab) => tab.path === path);
        const nextTabs = dynamicTabs.filter((tab) => tab.path !== path);

        setDynamicTabs(nextTabs);

        if (location.pathname === path || location.pathname.startsWith(`${path}/`)) {
            const fallbackTab = dynamicTabs[tabIndex - 1] || dynamicTabs[tabIndex + 1] || FIXED_TABS[0];
            navigate(fallbackTab.path);
        }
    }

    function handleLogout() {
        clearSession();
        navigate("/", { replace: true });
    }

    const initials = user ? user.trim().split(/\s+/).slice(0, 2).map(name => name[0]).join("").toUpperCase() : "";

    return (
        <div className="header-shell">
            <nav className="tab-strip" aria-label={t("primary_navigation")}>
                <div className="fixed-tabs">
                    {FIXED_TABS.map((tab) => (
                        <button
                            key={tab.path}
                            type="button"
                            className={`primary-nav-link${location.pathname === tab.path || location.pathname.startsWith(`${tab.path}/`) ? ' active' : ''}`}
                            onClick={() => navigate(tab.path)}
                        >
                            <i className={`bx ${tab.icon}`} aria-hidden="true"></i>
                            <span>{t(tab.labelKey)}</span>
                        </button>
                    ))}
                </div>
                <div className="tabs-navigation">
                    <div className="primary-nav" ref={tabsRef}>
                        {dynamicTabs.map((tab) => {
                            const label = tab.labelKey
                                ? (tab.namespace === 'header' ? tHeader(tab.labelKey) : t(tab.labelKey))
                                : tab.label;
                            const isActive = location.pathname === tab.path
                                || (tab.matchDescendants && location.pathname.startsWith(`${tab.path}/`));

                            return (
                                <div className="primary-nav-tab" key={tab.path}>
                                    <button
                                        type="button"
                                        className={`primary-nav-link${isActive ? ' active' : ''}`}
                                        onClick={() => navigate(tab.path)}
                                    >
                                        <i className={`bx ${tab.icon}`} aria-hidden="true"></i>
                                        <span>{label}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="tab-close-button"
                                        aria-label={`${t("close_tab")} ${label}`}
                                        onClick={(event) => closeTab(tab.path, event)}
                                    >
                                        <i className="bx bx-x" aria-hidden="true"></i>
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </nav>
            <nav className="header">
                <div className="header-search">
                    <i className="bx bx-search" aria-hidden="true"></i>
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder={t("input_placeholder")}
                        aria-label="Buscar"
                    />
                </div>
                <div className="header-menu">
                    <div className="dropdown" ref={dropdownRef}>
                        <button
                            className="btn btn-menu dropdown-toggle"
                            type="button"
                            onClick={() => setOpen(!open)}
                        >
                            <div className="avatar">
                                {initials}
                            </div>
                            <span className="header-user-name">{user || "Usuário"}</span>
                        </button>
                        {open && (
                            <ul className="dropdown-menu dropdown-menu-end show">
                                <li>
                                    <span className="dropdown-item">IP: {ipPublic || "Não disponível"}</span>
                                    <span className="status-dot" aria-hidden="true"></span>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        className="dropdown-item"
                                        onClick={handleLogout}
                                    >
                                        {t("logout")}
                                    </button>
                                </li>
                            </ul>
                        )}
                    </div>
                </div>
            </nav>
        </div>
    );
}

export default Header;