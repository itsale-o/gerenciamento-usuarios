import "./DataTable.css";

function DataTable({
    columns,
    data,
    className = "",
    emptyMessage = "Nenhum registro encontrado.",
    onAction
}) {
    return (
        <div className={`data-table-container ${className}`.trim()}>
            <table className="data-table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column.key} scope="col">
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>
                    {data.map((item, index) => (
                        <tr key={item.id ?? index}>
                            {columns.map((column) => (
                                <td key={column.key} className={column.className}>
                                    {column.render
                                        ? column.render(item, index, onAction)
                                        : item[column.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                    {data.length === 0 && (
                        <tr>
                            <td className="data-table-empty" colSpan={columns.length}>
                                {emptyMessage}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    )
}

export default DataTable;