import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateProfile } from "../redux/authSlice";
import { EMAIL_REGEX } from "../utils/validation";
import PasswordForm from "../components/PasswordForm";

function validate(values) {
  const errors = {};
  const name = values.name.trim();

  if (!name) errors.name = "Il nome è obbligatorio";
  else if (name.length < 2) errors.name = "Almeno 2 caratteri";
  else if (name.length > 40) errors.name = "Massimo 40 caratteri";

  if (!values.email.trim()) errors.email = "L'email è obbligatoria";
  else if (!EMAIL_REGEX.test(values.email.trim())) errors.email = "Formato email non valido";

  return errors;
}

export default function Profile() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [values, setValues] = useState({ name: user.name, email: user.email });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const unchanged = values.name.trim() === user.name && values.email.trim() === user.email;

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await dispatch(
        updateProfile({ id: user.id, name: values.name.trim(), email: values.email.trim() })
      ).unwrap();
      setSuccess(true);
    } catch (err) {
      // con rejectWithValue, unwrap() rifiuta con il valore stesso (una stringa), non con un Error
      setSubmitError(typeof err === "string" ? err : err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h1>Il mio profilo</h1>
      <p>Ruolo: {user.role}</p>

      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Nome</label>
        <input id="name" name="name" value={values.name} onChange={handleChange} />
        {errors.name && <p className="error">{errors.name}</p>}

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" value={values.email} onChange={handleChange} />
        {errors.email && <p className="error">{errors.email}</p>}

        {submitError && <p className="error">{submitError}</p>}
        {success && <p className="success">Profilo aggiornato</p>}

        <button type="submit" disabled={saving || unchanged}>
          {saving ? "Salvataggio..." : "Salva modifiche"}
        </button>
      </form>
      <h2 className="form-section-title">Cambia password</h2>
      <PasswordForm />
    </section>
  );
}