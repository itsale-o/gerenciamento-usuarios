import "./Pagination.css";

function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    showSinglePage = false,
}) {
    if (totalPages <= 1 && !showSinglePage) {
        return null;
    }

    return (
        <nav className="pagination" aria-label="Paginação">
            <button
                type="button"
                className="pagination-button"
                disabled={currentPage === 1}
                aria-label="Página anterior"
                onClick={() => onPageChange(currentPage - 1)}
            >
                <i className="bi bi-chevron-left"></i>
            </button>

            {Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;

                return (
                    <button
                        type="button"
                        key={page}
                        className={`pagination-button ${currentPage === page ? 'active' : ''}`}
                        aria-current={currentPage === page ? 'page' : undefined}
                        onClick={() => onPageChange(page)}
                    >
                        {page}
                    </button>
                );
            })}

            <button
                type="button"
                className="pagination-button"
                disabled={currentPage === totalPages}
                aria-label="Próxima página"
                onClick={() => onPageChange(currentPage + 1)}
            >
                <i className="bi bi-chevron-right"></i>
            </button>
        </nav>
    );
}

export default Pagination;