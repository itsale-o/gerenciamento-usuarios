import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./PageHeader.css";
import { useAuth } from "../../contexts/AuthContext";

const pages = [
    { match: "/dashboard", section: "Painel", key: "dashboard", path: "/dashboard" },
    { match: "/erp", section: "Sistemas", key: "system_home", path: "/erp" },
    { match: "/erp/faturas", section: "Sistemas", key: "system_invoices", path: "/erp/faturas" },
    { match: "/erp/planos", section: "Sistemas", key: "system_plans", path: "/erp/planos" },
    { match: "/erp/suporte", section: "Sistemas", key: "system_support", path: "/erp/suporte" },
    { match: "/erp/conta", section: "Sistemas", key: "system_account", path: "/erp/conta" },
    { match: "/produtos/novo", section: "Loja", key: "new_product", path: "/produtos/novo" },
    { match: "/produtos", section: "Loja", key: "store", path: "/produtos" },
    { match: "/suporte/chamados", section: "Suporte", key: "my_tickets", path: "/suporte/chamados" },
    { match: "/suporte/solucoes", section: "Suporte", key: "solutions", path: "/suporte/solucoes" },
    { match: "/suporte", section: "Suporte", key: "support", path: "/suporte" },
    { match: "/gestor/pessoas", section: "Gestor", key: "people", path: "/gestor/pessoas" },
    { match: "/gestor/sistemas", section: "Gestor", key: "systems", path: "/gestor/sistemas" },
    { match: "/gestor/financeiro", section: "Gestor", key: "financial", path: "/gestor/financeiro" },
    { match: "/gestor/administrar", section: "Gestor", key: "administrate", path: "/gestor/administrar" },
    { match: "/gestor", section: "Gestor", key: "monitor", path: "/gestor" },
];

function PageHeader() {
    const { t } = useTranslation("header");
    const { pathname } = useLocation();

    const page = pages.find((item) => pathname === item.match) || pages[0];
    const { profile } = useAuth();

    if (pathname !== "/dashboard") {
        return null;
    }

    return (
        <header className="page-header">
            <h1>
                {t(`${page.key}.title`)}
                {profile?.nickname && `, ${profile.nickname}`}
            </h1>

            <p>{t(`${page.key}.description`)}</p>
        </header>
    );
}

export default PageHeader;