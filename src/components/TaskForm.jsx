import { useState } from "react";
import { PRIORITIES } from "../utils/constants";
import { today } from "../utils/format";

function validate(values, originalDueDate) {
  const errors = {};
  const title = values.title.trim();

  if (!title) errors.title = "Il titolo è obbligatorio";
  else if (title.length < 3) errors.title = "Almeno 3 caratteri";
  else if (title.length > 60) errors.title = "Massimo 60 caratteri";

  if (values.description.length > 200) errors.description = "Massimo 200 caratteri";
  if (!PRIORITIES[values.priority]) errors.priority = "Priorità non valida";

  // La scadenza non può essere nel passato, ma solo se l'utente l'ha cambiata:
  // così si può modificare un task già scaduto senza essere costretti a cambiare la data
  if (values.dueDate && values.dueDate !== originalDueDate && values.dueDate < today()) {
    errors.dueDate = "La scadenza non può essere nel passato";
  }
  return errors;
}

export default function TaskForm({ initialValues, onSubmit, onCancel, submitLabel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values, initialValues.dueDate);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        description: values.description.trim(),
      });
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <form className="form-panel" onSubmit={handleSubmit} noValidate>
      <label htmlFor="title">Titolo</label>
      <input id="title" name="title" value={values.title} onChange={handleChange} />
      {errors.title && <p className="error">{errors.title}</p>}

      <label htmlFor="description">Descrizione</label>
      <textarea id="description" name="description" rows="3" value={values.description} onChange={handleChange} />
      {errors.description && <p className="error">{errors.description}</p>}

      <label htmlFor="priority">Priorità</label>
      <select id="priority" name="priority" value={values.priority} onChange={handleChange}>
        {Object.entries(PRIORITIES).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      {errors.priority && <p className="error">{errors.priority}</p>}

      <label htmlFor="dueDate">Scadenza</label>
      <input id="dueDate" name="dueDate" type="date" value={values.dueDate} onChange={handleChange} />
      {errors.dueDate && <p className="error">{errors.dueDate}</p>}

      {submitError && <p className="error">Errore: {submitError}</p>}

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? "Salvataggio..." : submitLabel}
        </button>
        <button type="button" onClick={onCancel}>
          Annulla
        </button>
      </div>
    </form>
  );
}