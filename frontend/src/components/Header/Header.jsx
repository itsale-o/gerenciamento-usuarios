import './Header.css';
import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { getSession, clearSession } from '../../services/sessionService';
import { useNavigate } from 'react-router-dom';

function Header() {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [user, setUser] = useState(null);
    const [ipPublic, setIpPublic] = useState(null);
    const dropdownRef = useRef(null);
    const { t } = useTranslation("navbar");
    const navigate = useNavigate();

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

    function handleLogout() {
        clearSession();
        navigate("/", { replace: true });
    }

    const initials = user ? user.trim().split(/\s+/).slice(0, 2).map(name => name[0]).join("").toUpperCase() : "";

    return (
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
                {/* <button type="button" aria-label="Abrir busca">
                    <i className="bx bx-command" aria-hidden="true"></i>
                </button> */}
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
    );
}

export default Header;