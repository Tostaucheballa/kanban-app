import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Column from "../components/Column";
import TaskForm from "../components/TaskForm";
import { fetchTasks, createTask, updateTask, deleteTask } from "../redux/tasksSlice";
import { STATUSES } from "../utils/constants";
import { today } from "../utils/format";

const EMPTY_TASK = { title: "", description: "", priority: "medium", dueDate: "" };

export default function Board({ userId, title = "La mia board" }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { items: allTasks, loading, error } = useSelector((s) => s.tasks);
  const targetId = userId ?? user.id;
  // tasks.items può contenere task di altri utenti: teniamo solo quelli di targetId
  const items = useMemo(
  () => allTasks.filter((t) => t.userId === targetId),
  [allTasks, targetId]
);

  // null = form chiuso, "new" = creazione, oggetto task = modifica
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    dispatch(fetchTasks({ userId: targetId }));
  }, [dispatch, targetId]);

  const handleStatusChange = (id, status) => {
    dispatch(updateTask({ id, status }));
  };

  const handleSubmit = (values) => {
    const action =
      editing === "new"
        ? createTask({ ...values, userId: targetId, status: "todo", createdAt: today() })
        : updateTask({ id: editing.id, ...values });
    // unwrap() fa lanciare l'errore se la thunk fallisce: il form lo mostra e resta aperto
    return dispatch(action).unwrap().then(() => setEditing(null));
  };

  const handleDelete = (id) => {
    if (!window.confirm("Eliminare definitivamente questo task?")) return;
    dispatch(deleteTask(id));
    if (editing && editing !== "new" && editing.id === id) setEditing(null);
  };

  if (loading && items.length === 0) return <p>Caricamento...</p>;

  return (
    <section>
      <div className="board-header">
        <h1>{title}</h1>
        <button onClick={() => setEditing("new")}>+ Nuovo task</button>
      </div>

      {editing && (
        <TaskForm
          key={editing === "new" ? "new" : editing.id}
          initialValues={
            editing === "new"
              ? EMPTY_TASK
              : {
                  title: editing.title,
                  description: editing.description ?? "",
                  priority: editing.priority,
                  dueDate: editing.dueDate ?? "",
                }
          }
          submitLabel={editing === "new" ? "Crea task" : "Salva modifiche"}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(null)}
        />
      )}

      {error && <p className="error">Errore: {error}</p>}

      <div className="board">
        {STATUSES.map((s) => (
          <Column
            key={s.value}
            title={s.label}
            tasks={items.filter((t) => t.status === s.value)}
            onStatusChange={handleStatusChange}
            onEdit={setEditing}
            onDelete={handleDelete}
          />
        ))}
      </div>
    </section>
  );
}