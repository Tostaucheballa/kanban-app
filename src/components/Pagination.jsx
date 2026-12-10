export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Paginazione">
      <button onClick={() => onPageChange(page - 1)} disabled={page === 1}>
        ← Precedente
      </button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          onClick={() => onPageChange(n)}
          className={n === page ? "active" : ""}
          aria-current={n === page ? "page" : undefined}
        >
          {n}
        </button>
      ))}
      <button onClick={() => onPageChange(page + 1)} disabled={page === totalPages}>
        Successiva →
      </button>
    </nav>
  );
}