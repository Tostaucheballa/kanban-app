import { Link } from "react-router-dom";
import { STATUSES, PRIORITIES } from "../utils/constants";
import { formatDate } from "../utils/format";

export default function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  return (
    <article className="task-card">
      <h3>
        <Link to={`/tasks/${task.id}`}>{task.title}</Link>
      </h3>
      <div className="task-meta">
        <span className={`badge badge-${task.priority}`}>{PRIORITIES[task.priority]}</span>
        {task.dueDate && <span>Scade il {formatDate(task.dueDate)}</span>}
      </div>
      <select
        value={task.status}
        onChange={(e) => onStatusChange(task.id, e.target.value)}
        aria-label="Cambia stato"
      >
        {STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      <div className="task-actions">
        <button onClick={() => onEdit(task)}>Modifica</button>
        <button onClick={() => onDelete(task.id)}>Elimina</button>
      </div>
    </article>
  );
}