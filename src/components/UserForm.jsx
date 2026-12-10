import { useState } from "react";
import { EMAIL_REGEX } from "../utils/validation";

const ROLES = { user: "Utente", admin: "Admin" };

function validate(values, isNew) {
  const errors = {};
  const name = values.name.trim();

  if (!name) errors.name = "Il nome è obbligatorio";
  else if (name.length < 2) errors.name = "Almeno 2 caratteri";
  else if (name.length > 40) errors.name = "Massimo 40 caratteri";

  if (!values.email.trim()) errors.email = "L'email è obbligatoria";
  else if (!EMAIL_REGEX.test(values.email.trim())) errors.email = "Formato email non valido";

  if (!ROLES[values.role]) errors.role = "Ruolo non valido";

  if (isNew) {
    if (!values.password) errors.password = "La password è obbligatoria";
    else if (values.password.length < 6) errors.password = "Almeno 6 caratteri";
  }
  return errors;
}

export default function UserForm({ initialValues, isNew, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values, isNew);
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length > 0) return;

    const payload = { name: values.name.trim(), email: values.email.trim(), role: values.role };
    if (isNew) payload.password = values.password;

    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      // rejectWithValue: err è una stringa; errore di rete: err è un oggetto con message
      setSubmitError(typeof err === "string" ? err : err.message);
      setSaving(false);
    }
  };

  return (
    <form className="form-panel" onSubmit={handleSubmit} noValidate>
      <label htmlFor="user-name">Nome</label>
      <input id="user-name" name="name" value={values.name} onChange={handleChange} />
      {errors.name && <p className="error">{errors.name}</p>}

      <label htmlFor="user-email">Email</label>
      <input id="user-email" name="email" type="email" value={values.email} onChange={handleChange} />
      {errors.email && <p className="error">{errors.email}</p>}

      {isNew && (
        <>
          <label htmlFor="user-password">Password iniziale</label>
          <input
            id="user-password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange}
          />
          {errors.password && <p className="error">{errors.password}</p>}
        </>
      )}

      <label htmlFor="user-role">Ruolo</label>
      <select id="user-role" name="role" value={values.role} onChange={handleChange}>
        {Object.entries(ROLES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {errors.role && <p className="error">{errors.role}</p>}

      {submitError && <p className="error">{submitError}</p>}

      <div className="form-actions">
        <button type="submit" disabled={saving}>
          {saving ? "Salvataggio..." : isNew ? "Crea utente" : "Salva modifiche"}
        </button>
        <button type="button" onClick={onCancel}>
          Annulla
        </button>
      </div>
    </form>
  );
}