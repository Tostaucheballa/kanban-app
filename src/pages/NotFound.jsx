import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section>
      <h1>404</h1>
      <p>Pagina non trovata.</p>
      <Link to="/">Torna alla home</Link>
    </section>
  );
}