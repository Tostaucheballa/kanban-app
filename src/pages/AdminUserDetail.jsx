import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import Board from "./Board";
import TaskList from "./TaskList";
import { withoutPassword } from "../redux/helpers";

export default function AdminUserDetail() {
  const { id } = useParams();
  const [result, setResult] = useState({ id: null, user: null, error: null });
  const [view, setView] = useState("board");

  useEffect(() => {
    let cancelled = false;
    api(`/users/${id}`)
      .then((u) => {
        if (!cancelled) setResult({ id, user: withoutPassword(u), error: null });
      })
      .catch((err) => {
        if (!cancelled) setResult({ id, user: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (result.id !== id) return <p>Caricamento...</p>;

  if (result.error) {
    return (
      <section>
        <h1>{result.error.includes("404") ? "Utente non trovato" : "Errore nel caricamento"}</h1>
        <p className="error">{result.error}</p>
        <Link to="/admin">← Torna alla dashboard</Link>
      </section>
    );
  }

  const { user } = result;

  return (
    <section>
      <Link to="/admin">← Torna alla dashboard</Link>
      <p>
        <strong>{user.name}</strong> · {user.email} · {user.role}
      </p>

      <div className="tabs">
        <button className={view === "board" ? "active" : ""} onClick={() => setView("board")}>
          Board
        </button>
        <button className={view === "list" ? "active" : ""} onClick={() => setView("list")}>
          Elenco
        </button>
      </div>

      {view === "board" ? (
        <Board userId={user.id} title={`Board di ${user.name}`} />
      ) : (
        <TaskList userId={user.id} title={`Task di ${user.name}`} />
      )}
    </section>
  );
}