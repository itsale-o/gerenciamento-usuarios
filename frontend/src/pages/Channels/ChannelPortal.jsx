import { useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import DataTable from '../../components/DataTable/DataTable';
import ListPage from '../../components/ListPage/ListPage';
import ListToolbar from '../../components/ListToolBar/ListToolBar';
import Pagination from '../../components/Pagination/Pagination';
import { CHANNEL_PROFILES, CHANNEL_SECTIONS } from '../../constants/channelProfiles';
import { LIST_PAGE_SIZE } from '../../constants/listDefaults';
import { filterRecords } from '../../utils/filterRecords';
import './ChannelPortal.css';

const sampleClients = [
    {
        id: 1,
        status: 'Ativo',
        group: 'F001 / E003',
        document: '00.000.000/0000-00',
        name: 'Empresa 1',
        tradeName: 'Fantasia 1',
        phone: '11 9999-9999',
        contact: 'Contato 1',
        email: 'email1@site.com.br',
    },
    {
        id: 2,
        status: 'Ativo',
        group: 'F001 / E002',
        document: '11.111.111/1111-11',
        name: 'Empresa 2',
        tradeName: 'Fantasia 1',
        phone: '11 2222-2222',
        contact: 'Contato 2',
        email: 'email2@site.com.br',
    },
];

const clientColumns = [
    {
        key: 'status',
        label: 'Situação',
        render: (client) => (
            <span className="channel-status">
                <i className="bx bxs-check-circle" aria-hidden="true"></i>
                {client.status}
            </span>
        ),
    },
    { key: 'group', label: 'Grupo' },
    { key: 'document', label: 'Cnpj / Cpf' },
    { key: 'name', label: 'Razão / Nome' },
    { key: 'tradeName', label: 'Fantasia / Apelido' },
    { key: 'phone', label: 'Telefone' },
    { key: 'contact', label: 'Contato' },
    { key: 'email', label: 'Email' },
    {
        key: 'actions',
        label: '',
        className: 'channel-action-cell',
        render: (client, _index, onAction) => (
            <button
                type="button"
                className="channel-action-button"
                aria-label={`Abrir pessoas de ${client.name}`}
                title={`Abrir pessoas de ${client.name}`}
                onClick={() => onAction(client)}
            >
                <i className="bx bxs-bolt" aria-hidden="true"></i>
            </button>
        ),
    },
];

function ChannelPortal() {
    const { channelType, section } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [searchField, setSearchField] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const profile = CHANNEL_PROFILES[channelType];
    const activeSection = CHANNEL_SECTIONS.find((item) => item.key === section);
    const searchFields = clientColumns
        .filter((column) => column.key !== 'actions')
        .map(({ key, label }) => ({ key, label }));
    const filteredClients = filterRecords(sampleClients, search, {}, searchField);
    const totalPages = Math.max(1, Math.ceil(filteredClients.length / LIST_PAGE_SIZE));
    const pageClients = filteredClients.slice(
        (currentPage - 1) * LIST_PAGE_SIZE,
        currentPage * LIST_PAGE_SIZE
    );

    if (!profile) {
        return <Navigate to="/dashboard" replace />;
    }

    if (!section) {
        return <Navigate to={`/${channelType}/monitor`} replace />;
    }

    if (!activeSection) {
        return <Navigate to={`/${channelType}/monitor`} replace />;
    }

    function openClientPeople(client) {
        navigate(`/${channelType}/pessoas`, { state: { client } });
    }

    function handleSearch(value) {
        setSearch(value);
        setCurrentPage(1);
    }

    function handleSearchFieldChange(value) {
        setSearchField(value);
        setCurrentPage(1);
    }

    return (
        <ListPage>
            {section === 'lista' ? (
                <section className="channel-list-page">
                    <ListToolbar
                        searchPlaceholder="Buscar cliente..."
                        searchValue={search}
                        onSearch={handleSearch}
                        searchFields={searchFields}
                        searchField={searchField}
                        onSearchFieldChange={handleSearchFieldChange}
                    />
                    <DataTable
                        columns={clientColumns}
                        data={pageClients}
                        className="list-data-table"
                        emptyMessage="Nenhum cliente encontrado."
                        onAction={openClientPeople}
                    />
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                        showSinglePage
                    />

                    <aside className="channel-profile-info">
                        <i className={`bx ${profile.icon}`} aria-hidden="true"></i>
                        <div>
                            <strong>{profile.label}</strong>
                            <p>{profile.description}</p>
                            {profile.people && (
                                <div className="channel-profile-details">
                                    <span>
                                        <b>Pessoas:</b> {profile.people.join(' e ')}
                                    </span>
                                    <span>
                                        <b>Produtos:</b> {profile.products.join(' e ')}
                                    </span>
                                </div>
                            )}
                        </div>
                    </aside>
                </section>
            ) : section === 'monitor' ? (
                <section className="channel-monitor">
                    <div className="channel-monitor-icon">
                        <i className={`bx ${profile.icon}`} aria-hidden="true"></i>
                    </div>
                    <h2>Monitor {profile.label}</h2>
                    <p>{profile.description}</p>
                    <span>Os indicadores serão exibidos quando os dados da API estiverem disponíveis.</span>
                </section>
            ) : (
                <div className="channel-placeholder">
                    <i className="bx bx-time-five" aria-hidden="true"></i>
                    {section === 'pessoas' && (
                        <strong>{location.state?.client?.name || activeSection.label}</strong>
                    )}
                    {section !== 'pessoas' && <strong>{activeSection.label}</strong>}
                    <span>Esta área está pronta para receber os dados e recursos da API.</span>
                </div>
            )}
        </ListPage>
    );
}

export default ChannelPortal;
