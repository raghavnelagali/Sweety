
const Pagination = ({
    pagination,
    onPageChange
}) => {
    if (
        !pagination ||
        pagination.totalRecords === 0
    ) {
        return null;
    }

    const {
        currentPage,
        limit,
        totalRecords,
        totalPages,
        hasNextPage,
        hasPreviousPage
    } = pagination;

    // Protect against invalid page metadata.
    if (
        currentPage < 1 ||
        currentPage > totalPages
    ) {
        return null;
    }

    const startRecord =
        (currentPage - 1) * limit + 1;

    const endRecord = Math.min(
        currentPage * limit,
        totalRecords
    );

    // Display a maximum of five page numbers.
    const startPage = Math.max(
        1,
        Math.min(
            currentPage - 2,
            totalPages - 4
        )
    );

    const endPage = Math.min(
        totalPages,
        startPage + 4
    );

    const pageNumbers = [];

    for (
        let page = startPage;
        page <= endPage;
        page++
    ) {
        pageNumbers.push(page);
    }

    return (
        <div className="pagination-container">

            <small
                className="text-secondary"
                aria-live="polite"
            >
                Showing {startRecord}–{endRecord} of{" "}
                {totalRecords}{" "}
                {totalRecords === 1
                    ? "reading"
                    : "readings"}
            </small>

            {totalPages > 1 && (

                <nav aria-label="Readings pagination">

                    <ul className="pagination mb-0">

                        {/* Previous page */}
                        <li
                            className={`page-item ${
                                !hasPreviousPage
                                    ? "disabled"
                                    : ""
                            }`}
                        >
                            <button
                                type="button"
                                className="page-link"
                                disabled={!hasPreviousPage}
                                aria-label="Previous page"
                                onClick={() =>
                                    onPageChange(currentPage - 1)
                                }
                            >
                                <i
                                    className="bi bi-chevron-left"
                                    aria-hidden="true"
                                />
                            </button>
                        </li>

                        {/* Page numbers */}
                        {pageNumbers.map(page => (

                            <li
                                key={page}
                                className={`page-item ${
                                    currentPage === page
                                        ? "active"
                                        : ""
                                }`}
                            >
                                <button
                                    type="button"
                                    className="page-link"
                                    aria-label={`Page ${page}`}
                                    aria-current={
                                        currentPage === page
                                            ? "page"
                                            : undefined
                                    }
                                    onClick={() =>
                                        onPageChange(page)
                                    }
                                >
                                    {page}
                                </button>
                            </li>

                        ))}

                        {/* Next page */}
                        <li
                            className={`page-item ${
                                !hasNextPage
                                    ? "disabled"
                                    : ""
                            }`}
                        >
                            <button
                                type="button"
                                className="page-link"
                                disabled={!hasNextPage}
                                aria-label="Next page"
                                onClick={() =>
                                    onPageChange(currentPage + 1)
                                }
                            >
                                <i
                                    className="bi bi-chevron-right"
                                    aria-hidden="true"
                                />
                            </button>
                        </li>

                    </ul>

                </nav>

            )}

        </div>
    );
};

export default Pagination;
