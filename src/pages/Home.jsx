import { Link } from "react-router-dom";
import { useSelector } from "react-redux";

export default function Home() {
  const user = useSelector((s) => s.auth.user);

  return (
    <section>
      <h1>Kanban</h1>
      <p>Organizza i tuoi task in tre colonne: da fare, in corso, completati.</p>
      {user ? (
        <Link to={user.role === "admin" ? "/admin" : "/board"}>Vai alla tua area</Link>
      ) : (
        <Link to="/login">Accedi per iniziare</Link>
      )}
    </section>
  );
}