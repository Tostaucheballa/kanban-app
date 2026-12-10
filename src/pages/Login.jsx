import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import { login, clearError } from "../redux/authSlice";
import { EMAIL_REGEX } from "../utils/validation";

function validate(values) {
  const errors = {};
  if (!values.email.trim()) errors.email = "L'email è obbligatoria";
  else if (!EMAIL_REGEX.test(values.email)) errors.email = "Formato email non valido";
  if (!values.password) errors.password = "La password è obbligatoria";
  return errors;
}

export default function Login() {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((s) => s.auth);
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/board"} replace />;

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) dispatch(login(values));
  };

  return (
    <section>
      <h1>Accedi</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} />
        {errors.email && <p className="error">{errors.email}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={values.password} onChange={handleChange} />
        {errors.password && <p className="error">{errors.password}</p>}

        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Accesso in corso..." : "Accedi"}
        </button>
      </form>
      <p>
        Non hai un account? <Link to="/register">Registrati</Link>
      </p>
    </section>
  );
}