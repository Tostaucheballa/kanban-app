import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import TaskForm from "../components/TaskForm";
import { updateTask, deleteTask } from "../redux/tasksSlice";
import { STATUSES, PRIORITIES } from "../utils/constants";
import { formatDate } from "../utils/format";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);

  // Il risultato è legato all'id richiesto: se result.id è diverso da id, stiamo ancora caricando
  const [result, setResult] = useState({ id: null, task: null, error: null });
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api(`/tasks/${id}`)
      .then((task) => {
        if (!cancelled) setResult({ id, task, error: null });
      })
      .catch((err) => {
        if (!cancelled) setResult({ id, task: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (result.id !== id) return <p>Caricamento...</p>;

  if (result.error) {
    return (
      <section>
        <h1>{result.error.includes("404") ? "Task non trovato" : "Errore nel caricamento"}</h1>
        <p className="error">{result.error}</p>
        <Link to="/tasks">← Torna ai task</Link>
      </section>
    );
  }

  const { task } = result;

  // Controllo di proprietà: solo il proprietario o un admin possono vedere il task
  if (task.userId !== user.id && user.role !== "admin") {
    return (
      <section>
        <h1>Accesso negato</h1>
        <p>Non hai i permessi per vedere questo task.</p>
        <Link to="/tasks">← Torna ai task</Link>
      </section>
    );
  }

  const backTo = task.userId === user.id ? "/tasks" : `/admin/users/${task.userId}`;

  const save = (changes) =>
    dispatch(updateTask({ id: task.id, ...changes }))
      .unwrap()
      .then((updated) => setResult({ id, task: updated, error: null }));

  const handleStatusChange = (e) => {
    setActionError(null);
    save({ status: e.target.value }).catch((err) => setActionError(err.message));
  };

  const handleDelete = () => {
    if (!window.confirm("Eliminare definitivamente questo task?")) return;
    setActionError(null);
    dispatch(deleteTask(task.id))
      .unwrap()
      .then(() => navigate(backTo))
      .catch((err) => setActionError(err.message));
  };

  return (
    <section>
      <Link to={backTo}>← Torna ai task</Link>
      <h1>{task.title}</h1>

      {actionError && <p className="error">Errore: {actionError}</p>}

      {editing ? (
        <TaskForm
          initialValues={{
            title: task.title,
            description: task.description ?? "",
            priority: task.priority,
            dueDate: task.dueDate ?? "",
          }}
          submitLabel="Salva modifiche"
          onSubmit={(values) => save(values).then(() => setEditing(false))}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <dl className="detail-list">
            <dt>Stato</dt>
            <dd>
              <select value={task.status} onChange={handleStatusChange} aria-label="Cambia stato">
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </dd>
            <dt>Priorità</dt>
            <dd>
              <span className={`badge badge-${task.priority}`}>{PRIORITIES[task.priority]}</span>
            </dd>
            <dt>Scadenza</dt>
            <dd>{task.dueDate ? formatDate(task.dueDate) : "Nessuna"}</dd>
            <dt>Creato il</dt>
            <dd>{task.createdAt ? formatDate(task.createdAt) : "—"}</dd>
            <dt>Descrizione</dt>
            <dd>{task.description || "Nessuna descrizione"}</dd>
          </dl>
          <div className="task-actions">
            <button onClick={() => setEditing(true)}>Modifica</button>
            <button onClick={handleDelete}>Elimina</button>
          </div>
        </>
      )}
    </section>
  );
}