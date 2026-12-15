import "./ListToolBar.css";

function ListToolbar({
    searchPlaceholder = "Buscar...",
    searchValue = "",
    onSearch,
    searchFields = [],
    searchField = "",
    onSearchFieldChange,
}) {
    return (
        <div className="list-toolbar">
            <div className="list-toolbar-controls">
                {searchFields.length > 0 && (
                    <label className="list-toolbar-field">
                        <span className="visually-hidden">Campo para pesquisar</span>
                        <select
                            value={searchField}
                            aria-label="Campo para pesquisar"
                            onChange={(event) => onSearchFieldChange?.(event.target.value)}
                        >
                            <option value="" disabled>Selecione</option>
                            <option value="all">Todos os campos</option>
                            {searchFields.map((field) => (
                                <option key={field.key} value={field.key}>
                                    {field.label}
                                </option>
                            ))}
                        </select>
                        <i className="bx bx-chevron-down" aria-hidden="true"></i>
                    </label>
                )}
                <label className="list-toolbar-search">
                    <i className="bx bx-search-alt-2" aria-hidden="true"></i>
                    <input
                        type="text"
                        value={searchValue}
                        placeholder={searchPlaceholder}
                        aria-label={searchPlaceholder}
                        onChange={(event) => onSearch?.(event.target.value)}
                    />
                </label>
            </div>
        </div>
    );
}

export default ListToolbar;