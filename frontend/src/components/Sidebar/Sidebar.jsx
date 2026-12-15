import './Sidebar.css';
import { NavLink, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { CHANNEL_PROFILES, CHANNEL_SECTIONS } from '../../constants/channelProfiles';

const SIDEBAR_EXPANDED_KEY = 'sidebar-expanded';

function BrandMark({ branding }) {
    if (!branding) {
        return <div className="sidebar-brand-loading" aria-hidden="true" />;
    }

    return (
        <div className="sidebar-brand">
            {branding?.logoUrl ? (
                <>
                    <img
                        src={branding.logoUrl}
                        alt=""
                        className="sidebar-brand-image"
                        onError={(event) => {
                            event.currentTarget.hidden = true;
                            event.currentTarget.nextElementSibling.hidden = false;
                        }}
                    />
                    <i className="bx bxs-business sidebar-brand-fallback" aria-hidden="true" hidden></i>
                </>
            ) : (
                <i className="bx bxs-business sidebar-brand-fallback" aria-hidden="true"></i>
            )}
            <span className="sidebar-brand-name" title={branding.companyName}>{branding.companyName}</span>
        </div>
    );
}

function Sidebar({ branding }) {
    const location = useLocation();
    const [expanded, setExpanded] = useState(() => {
        return localStorage.getItem(SIDEBAR_EXPANDED_KEY) === 'true';
    });

    function toggleSidebar() {
        setExpanded((currentExpanded) => {
            const nextExpanded = !currentExpanded;
            localStorage.setItem(SIDEBAR_EXPANDED_KEY, String(nextExpanded));
            return nextExpanded;
        });
    }

    const channelType = location.pathname.split('/')[1];
    const isChannel = Boolean(CHANNEL_PROFILES[channelType]);
    const section = isChannel
        ? 'channel'
        : location.pathname.startsWith('/erp')
        ? 'systems'
        : location.pathname.startsWith('/produtos')
            ? 'store'
        : location.pathname.startsWith('/suporte')
            ? 'support'
            : location.pathname.startsWith('/gestor')
                ? 'manager'
            : 'dashboard';

    const menus = {
        dashboard: [
            { label: 'Vis\u00e3o geral', icon: 'bx-grid-alt', to: '/dashboard', end: true },
        ],
        systems: [
            { label: 'Início', icon: 'bx-home-alt', to: '/erp', end: true },
            { label: 'Faturas', icon: 'bx-receipt', to: '/erp/faturas' },
            { label: 'Planos', icon: 'bx-layer', to: '/erp/planos' },
            { label: 'Suporte', icon: 'bx-headphone', to: '/erp/suporte' },
            { label: 'Conta', icon: 'bx-user-circle', to: '/erp/conta' },
        ],
        channel: CHANNEL_SECTIONS.map((item) => ({
            label: item.label,
            icon: item.icon,
            to: `/${channelType}/${item.key}`,
            end: true,
        })),
        store: [
            { label: 'Produtos', icon: 'bx-package', to: '/produtos', end: true },
            { label: 'Novo produto', icon: 'bx-plus-circle', to: '/produtos/novo' },
        ],
        support: [
            { label: 'Atendimento', icon: 'bx-headphone', to: '/suporte', end: true },
            { label: 'Meus chamados', icon: 'bx-message-square-detail', to: '/suporte/chamados' },
            { label: 'Base de solu\u00e7\u00f5es', icon: 'bx-book-open', to: '/suporte/solucoes' },
        ],
        manager: [
            { label: 'Monitor', icon: 'bx-line-chart', to: '/gestor', end: true },
            { label: 'Pessoas', icon: 'bx-group', to: '/gestor/pessoas' },
            { label: 'Sistemas', icon: 'bx-devices', to: '/gestor/sistemas' },
            { label: 'Financeiro', icon: 'bx-wallet', to: '/gestor/financeiro' },
            { label: 'Administrar', icon: 'bx-cog', to: '/gestor/administrar' },
        ],
    };

    return (
        <aside id="sidebar" className={expanded ? 'expand' : ''}>
            <div className="sidebar-topbar">
                <BrandMark branding={branding} />

                <button 
                    className="toggle-btn border-0" 
                    type='button'
                    aria-label={expanded ? 'Recolher menu' : 'Expandir menu'}
                    onClick={() => setExpanded(!expanded)}
                >
                    <i 
                        id="icon" 
                        className={expanded ? 'bx bxs-chevrons-left' : 'bx bxs-chevrons-right'}
                    ></i>
                </button>
            </div>
            
            <nav className="sidebar-nav" aria-label="Menu da tela">
                <p className="sidebar-section-label">
                    {section === 'dashboard'
                        ? 'Painel'
                        : section === 'systems'
                            ? 'Sistemas'
                        : section === 'channel'
                            ? CHANNEL_PROFILES[channelType].label
                        : section === 'store'
                            ? 'Loja'
                            : section === 'support'
                                ? 'Suporte'
                                : 'Gestor'}
                </p>
                {menus[section].map((menu) => (
                    <NavLink
                        key={menu.to}
                        to={menu.to}
                        end={menu.end}
                        className="sidebar-link"
                    >
                        <i className={`bx ${menu.icon}`} aria-hidden="true"></i>
                        <span>{menu.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* <div className="sidebar-footer">
                <i className="bx bx-shield-quarter" aria-hidden="true"></i>
                <span>Ambiente seguro</span>
            </div> */}
        </aside>
    );
}

export default Sidebar;