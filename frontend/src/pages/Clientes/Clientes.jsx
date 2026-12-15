import './Clientes.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import ListPage from "../../components/ListPage/ListPage";
import ListHeader from '../../components/ListHeader/ListHeader';
import ListToolbar from '../../components/ListToolBar/ListToolBar';
import DataTable from '../../components/DataTable/DataTable';
import Pagination from '../../components/Pagination/Pagination';
import EmptyState from '../../components/EmptyState/EmptyState';
import { LIST_PAGE_SIZE } from '../../constants/listDefaults';
import { filterRecords } from '../../utils/filterRecords';

function Clientes() {
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchField, setSearchField] = useState('');
    const navigate = useNavigate();

    function handleAdd() {
        navigate('/clientes/novo');
    }

    function handleSearch(value) {
        setSearchTerm(value);
        setCurrentPage(1);
    }

    function handleSearchFieldChange(value) {
        setSearchField(value);
        setCurrentPage(1);
    }

    const clients = [
        // {
        //     id: 1,
        //     name: 'João da Silva',
        //     document: '123.456.789-00',
        //     phone: '(12) 99999-9999',
        //     status: 'Ativo'
        // },
        // {
        //     id: 2,
        //     name: 'Maria Oliveira',
        //     document: '987.654.321-00',
        //     phone: '(12) 98888-8888',
        //     status: 'Ativo'
        // },
        // {
        //     id: 3,
        //     name: 'Pedro Santos',
        //     document: '456.789.123-00',
        //     phone: '(12) 97777-7777',
        //     status: 'Inativo'
        // }
    ];

    const columns = [
        { key: 'name', label: 'Nome' },
        { key: 'document', label: 'CPF/CNPJ' },
        { key: 'phone', label: 'Telefone' },
        { key: 'status', label: 'Status' }
    ];
    const searchFields = columns.map(({ key, label }) => ({ key, label }));
    const filteredClients = filterRecords(clients, searchTerm, {}, searchField);
    const totalPages = Math.max(1, Math.ceil(filteredClients.length / LIST_PAGE_SIZE));
    const pageClients = filteredClients.slice(
        (currentPage - 1) * LIST_PAGE_SIZE,
        currentPage * LIST_PAGE_SIZE
    );

    function handlePageChange(page) {
        setCurrentPage(page);
    }

    return (
        <ListPage>
            <ListHeader
                title="Clientes"
                description="Gerencie os clientes cadastrados e cadastre novos clientes"
                addLabel="Novo Cliente"
                onClick={handleAdd}
            />

            <ListToolbar
                searchPlaceholder="Buscar cliente..."
                searchValue={searchTerm}
                onSearch={handleSearch}
                searchFields={searchFields}
                searchField={searchField}
                onSearchFieldChange={handleSearchFieldChange}
            />

            {pageClients.length > 0 ? (
                <DataTable
                    columns={columns}
                    data={pageClients}
                />
            ) : (
                <EmptyState
                    title={clients.length ? "Nenhum resultado encontrado" : "Nenhum cliente cadastrado"}
                    description={clients.length
                        ? "Tente ajustar ou limpar os filtros para encontrar clientes."
                        : "Cadastre seu primeiro cliente para começar."}
                    icon={<i className="bi bi-people"></i>}
                    actionLabel="Novo cliente"
                    onClick={handleAdd}
                />
            )}

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                showSinglePage
            />
        </ListPage>
    )
}

export default Clientes;