import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate } from "react-router-dom";
import { register, clearError } from "../redux/authSlice";
import { EMAIL_REGEX } from "../utils/validation";

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Il nome è obbligatorio";
  else if (values.name.trim().length < 2) errors.name = "Almeno 2 caratteri";
  if (!values.email.trim()) errors.email = "L'email è obbligatoria";
  else if (!EMAIL_REGEX.test(values.email)) errors.email = "Formato email non valido";
  if (!values.password) errors.password = "La password è obbligatoria";
  else if (values.password.length < 6) errors.password = "Almeno 6 caratteri";
  if (values.confirmPassword !== values.password) errors.confirmPassword = "Le password non coincidono";
  return errors;
}

export default function Register() {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((s) => s.auth);
  const [values, setValues] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  if (user) return <Navigate to="/board" replace />;

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      dispatch(register({ name: values.name.trim(), email: values.email, password: values.password }));
    }
  };

  return (
    <section>
      <h1>Registrati</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Nome</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} />
        {errors.name && <p className="error">{errors.name}</p>}

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} />
        {errors.email && <p className="error">{errors.email}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={values.password} onChange={handleChange} />
        {errors.password && <p className="error">{errors.password}</p>}

        <label htmlFor="confirmPassword">Conferma password</label>
        <input id="confirmPassword" name="confirmPassword" type="password" value={values.confirmPassword} onChange={handleChange} />
        {errors.confirmPassword && <p className="error">{errors.confirmPassword}</p>}

        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "Registrazione in corso..." : "Registrati"}
        </button>
      </form>
      <p>
        Hai già un account? <Link to="/login">Accedi</Link>
      </p>
    </section>
  );
}