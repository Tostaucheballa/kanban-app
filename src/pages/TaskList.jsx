import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination";
import { fetchTasks } from "../redux/tasksSlice";
import { STATUSES, PRIORITIES } from "../utils/constants";
import { formatDate } from "../utils/format";

const PAGE_SIZE = 6;
const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };
const STATUS_LABELS = Object.fromEntries(STATUSES.map((s) => [s.value, s.label]));

const SORTS = {
  "dueDate-asc": {
    label: "Scadenza (prima le più vicine)",
    compare: (a, b) => (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31"),
  },
  "priority-desc": {
    label: "Priorità (dalla più alta)",
    compare: (a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority],
  },
  "title-asc": {
    label: "Titolo (A → Z)",
    compare: (a, b) => a.title.localeCompare(b.title),
  },
  "createdAt-desc": {
    label: "Più recenti",
    compare: (a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""),
  },
};

const INITIAL_FILTERS = { q: "", status: "", priority: "", sort: "dueDate-asc" };

export default function TaskList({ userId, title = "I miei task" }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { items: allTasks, loading, error } = useSelector((s) => s.tasks);
  const targetId = userId ?? user.id;

  const items = useMemo(
  () => allTasks.filter((t) => t.userId === targetId),
  [allTasks, targetId]
  );

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchTasks({ userId: targetId }));
  }, [dispatch, targetId]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1); // ogni volta che cambia un filtro si riparte dalla prima pagina
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const visible = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return items
      .filter((t) => !filters.status || t.status === filters.status)
      .filter((t) => !filters.priority || t.priority === filters.priority)
      .filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          (t.description ?? "").toLowerCase().includes(q)
      )
      .sort(SORTS[filters.sort].compare);
  }, [items, filters]);

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  if (loading && items.length === 0) return <p>Caricamento...</p>;

  return (
    <section>
      <h1>{title}</h1>
      {error && <p className="error">Errore: {error}</p>}

      <div className="filters">
        <input
          name="q"
          type="search"
          placeholder="Cerca per titolo o descrizione"
          value={filters.q}
          onChange={handleFilterChange}
          aria-label="Cerca"
        />
        <select name="status" value={filters.status} onChange={handleFilterChange} aria-label="Stato">
          <option value="">Tutti gli stati</option>
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="priority" value={filters.priority} onChange={handleFilterChange} aria-label="Priorità">
          <option value="">Tutte le priorità</option>
          {Object.entries(PRIORITIES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <select name="sort" value={filters.sort} onChange={handleFilterChange} aria-label="Ordinamento">
          {Object.entries(SORTS).map(([value, { label }]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button onClick={handleReset}>Azzera filtri</button>
      </div>

      <p className="results-count">{visible.length} task trovati</p>

      {visible.length === 0 ? (
        <p className="empty">Nessun task corrisponde ai filtri.</p>
      ) : (
        <table className="task-table">
          <thead>
            <tr>
              <th>Titolo</th>
              <th>Stato</th>
              <th>Priorità</th>
              <th>Scadenza</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((t) => (
              <tr key={t.id}>
                <td>
                  <Link to={`/tasks/${t.id}`}>{t.title}</Link>
                </td>
                <td>{STATUS_LABELS[t.status]}</td>
                <td>
                  <span className={`badge badge-${t.priority}`}>{PRIORITIES[t.priority]}</span>
                </td>
                <td>{t.dueDate ? formatDate(t.dueDate) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
    </section>
  );
}