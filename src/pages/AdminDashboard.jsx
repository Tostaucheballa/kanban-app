import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import StatBar from "../components/StatBar";
import UserForm from "../components/UserForm";
import { fetchTasks } from "../redux/tasksSlice";
import { fetchUsers, createUser, updateUser, deleteUser } from "../redux/usersSlice";
import { STATUSES, PRIORITIES } from "../utils/constants";

const EMPTY_COUNTS = { todo: 0, doing: 0, done: 0, total: 0 };
const EMPTY_USER = { name: "", email: "", password: "", role: "user" };

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const me = useSelector((s) => s.auth.user);
  const users = useSelector((s) => s.users);
  const tasks = useSelector((s) => s.tasks);

  // null = form chiuso, "new" = creazione, oggetto utente = modifica
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    dispatch(fetchUsers());
    dispatch(fetchTasks()); // senza userId: tutti i task
  }, [dispatch]);

  const stats = useMemo(
    () =>
      tasks.items.reduce(
        (acc, t) => {
          acc.status[t.status] += 1;
          acc.priority[t.priority] += 1;
          const u = acc.perUser[t.userId] || { ...EMPTY_COUNTS };
          u[t.status] += 1;
          u.total += 1;
          acc.perUser[t.userId] = u;
          return acc;
        },
        {
          status: { todo: 0, doing: 0, done: 0 },
          priority: { high: 0, medium: 0, low: 0 },
          perUser: {},
        }
      ),
    [tasks.items]
  );

  const handleSubmit = (values) => {
    const action =
      editing === "new" ? createUser(values) : updateUser({ id: editing.id, ...values });
    // unwrap() fa rifiutare la Promise se la thunk fallisce: il form mostra l'errore e resta aperto
    return dispatch(action)
      .unwrap()
      .then(() => setEditing(null));
  };

  const handleDelete = (u) => {
    const count = (stats.perUser[u.id] || EMPTY_COUNTS).total;
    if (!window.confirm(`Eliminare ${u.name} e tutti i suoi ${count} task? L'operazione non si può annullare.`)) {
      return;
    }
    setActionError(null);
    dispatch(deleteUser(u.id))
      .unwrap()
      .then(() => {
        if (editing && editing !== "new" && editing.id === u.id) setEditing(null);
      })
      .catch((err) => setActionError(typeof err === "string" ? err : err.message));
  };

  if (users.loading || tasks.loading) return <p>Caricamento...</p>;

  const total = tasks.items.length;
  const donePercent = total === 0 ? 0 : Math.round((stats.status.done / total) * 100);

  return (
    <section>
      <h1>Dashboard admin</h1>
      {(users.error || tasks.error) && (
        <p className="error">Errore: {users.error || tasks.error}</p>
      )}

      <div className="metrics">
        <div className="metric">
          <div className="metric-label">Utenti</div>
          <div className="metric-value">{users.items.length}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Task totali</div>
          <div className="metric-value">{total}</div>
        </div>
        <div className="metric">
          <div className="metric-label">Completati</div>
          <div className="metric-value">{donePercent}%</div>
        </div>
        <div className="metric">
          <div className="metric-label">Priorità alta</div>
          <div className="metric-value">{stats.priority.high}</div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-panel">
          <h2>Task per stato</h2>
          {STATUSES.map((s) => (
            <StatBar key={s.value} label={s.label} value={stats.status[s.value]} total={total} />
          ))}
        </div>
        <div className="stat-panel">
          <h2>Task per priorità</h2>
          {Object.entries(PRIORITIES).map(([value, label]) => (
            <StatBar key={value} label={label} value={stats.priority[value]} total={total} />
          ))}
        </div>
      </div>

      <div className="board-header">
        <h2>Utenti</h2>
        <button
          onClick={() => {
            setActionError(null);
            setEditing("new");
          }}
        >
          + Nuovo utente
        </button>
      </div>

      {editing && (
        <UserForm
          key={editing === "new" ? "new" : editing.id}
          isNew={editing === "new"}
          initialValues={
            editing === "new"
              ? EMPTY_USER
              : { name: editing.name, email: editing.email, role: editing.role }
          }
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      )}

      {actionError && <p className="error">Errore: {actionError}</p>}

      <table className="task-table">
        <thead>
          <tr>
            <th>Nome</th>
            <th>Email</th>
            <th>Ruolo</th>
            <th>Task</th>
            <th>Da fare / In corso / Fatti</th>
            <th>Azioni</th>
          </tr>
        </thead>
        <tbody>
          {users.items.map((u) => {
            const c = stats.perUser[u.id] || EMPTY_COUNTS;
            const isMe = u.id === me.id;
            return (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{c.total}</td>
                <td>
                  {c.todo} / {c.doing} / {c.done}
                </td>
                <td className="table-actions">
                  <Link to={`/admin/users/${u.id}`}>Vedi board</Link>
                  <button
                    onClick={() => {
                      setActionError(null);
                      setEditing(u);
                    }}
                    disabled={isMe}
                    title={isMe ? "Per il tuo account usa la pagina Profilo" : undefined}
                  >
                    Modifica
                  </button>
                  <button
                    onClick={() => handleDelete(u)}
                    disabled={isMe}
                    title={isMe ? "Non puoi eliminare il tuo account" : undefined}
                  >
                    Elimina
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}