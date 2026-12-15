import "./Erp.css";
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DataTable from '../../components/DataTable/DataTable';
import ListPage from '../../components/ListPage/ListPage';
import ListToolbar from '../../components/ListToolBar/ListToolBar';
import Pagination from '../../components/Pagination/Pagination';
import { LIST_PAGE_SIZE } from '../../constants/listDefaults';
import { filterRecords } from '../../utils/filterRecords';

const systems = [
    {
        id: 1,
        status: 'Ativo',
        grupo: 'F001 / E003',
        document: '00.000.000/0000-00',
        name: 'Empresa 1',
        fantasia: 'Fantasia 1',
        phone: '11 9999-9999',
        contact: 'Contato 1',
        email: 'email1@site.com.br'
    },
    {
        id: 2,
        status: 'Ativo',
        grupo: 'F001 / E002',
        document: '11.111.111/1111-11',
        name: 'Empresa 2',
        fantasia: 'Fantasia 1',
        phone: '11 2222-2222',
        contact: 'Contato 2',
        email: 'email2@site.com.br'
    }
];

const columns = [
    {
        key: 'status',
        label: 'Situação',
        render: (system) => (
            <span className="system-status">
                <i className="bx bxs-check-circle" aria-hidden="true"></i>
                {system.status}
            </span>
        )
    },
    { key: 'grupo', label: 'Grupo' },
    { key: 'document', label: 'Cnpj / Cpf' },
    { key: 'name', label: 'Razão / Nome' },
    { key: 'fantasia', label: 'Fantasia / Apelido' },
    { key: 'phone', label: 'Telefone' },
    { key: 'contact', label: 'Contato' },
    { key: 'email', label: 'Email' },
    {
        key: 'actions',
        label: '',
        className: 'system-action-cell',
        render: (system, _index, onAction) => (
            <button
                type="button"
                className="system-action-button"
                aria-label={`Abrir conta de ${system.name}`}
                title={`Abrir conta de ${system.name}`}
                onClick={() => onAction(system)}
            >
                <i className="bx bxs-bolt" aria-hidden="true"></i>
            </button>
        )
    }
];

function ERP() {
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [searchField, setSearchField] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    function openSystemAccount(system) {
        navigate('/erp/conta', { state: { system } });
    }

    function handleSearch(value) {
        setSearchTerm(value);
        setCurrentPage(1);
    }

    function handleSearchFieldChange(value) {
        setSearchField(value);
        setCurrentPage(1);
    }

    const isHome = pathname === '/erp';
    const selectedSystem = pathname === '/erp/conta' ? state?.system : null;
    const searchFields = columns
        .filter((column) => column.key !== 'actions')
        .map(({ key, label }) => ({ key, label }));
    const filteredSystems = filterRecords(systems, searchTerm, {}, searchField);
    const totalPages = Math.max(1, Math.ceil(filteredSystems.length / LIST_PAGE_SIZE));
    const pageSystems = filteredSystems.slice(
        (currentPage - 1) * LIST_PAGE_SIZE,
        currentPage * LIST_PAGE_SIZE
    );

    return (
        <ListPage>
            {isHome ? (
                <section className="systems-list" aria-label="Sistemas cadastrados">
                    <ListToolbar
                        searchPlaceholder="Buscar empresa..."
                        searchValue={searchTerm}
                        onSearch={handleSearch}
                        searchFields={searchFields}
                        searchField={searchField}
                        onSearchFieldChange={handleSearchFieldChange}
                    />
                    <DataTable
                        columns={columns}
                        data={pageSystems}
                        className="list-data-table"
                        onAction={openSystemAccount}
                        emptyMessage="Nenhuma empresa encontrada."
                    />
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        showSinglePage
                    />
                </section>
            ) : (
                <div className="systems-placeholder">
                    <i className="bx bx-time-five" aria-hidden="true"></i>
                    <strong>{selectedSystem?.name || getSectionTitle(pathname)}</strong>
                    <span>Esta área está pronta para receber os dados e recursos da API.</span>
                </div>
            )}
        </ListPage>
    );
}

function getSectionTitle(pathname) {
    const sections = {
        '/erp/faturas': 'Faturas',
        '/erp/planos': 'Planos',
        '/erp/suporte': 'Suporte',
        '/erp/conta': 'Conta',
    };

    return sections[pathname] || 'Sistemas';
}

export default ERP;