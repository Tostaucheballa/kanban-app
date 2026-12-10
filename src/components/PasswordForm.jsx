import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { changePassword } from "../redux/authSlice";

const EMPTY = { currentPassword: "", newPassword: "", confirmNewPassword: "" };

function validate(values) {
  const errors = {};

  if (!values.currentPassword) errors.currentPassword = "Inserisci la password attuale";

  if (!values.newPassword) errors.newPassword = "La nuova password è obbligatoria";
  else if (values.newPassword.length < 6) errors.newPassword = "Almeno 6 caratteri";
  else if (values.newPassword === values.currentPassword) {
    errors.newPassword = "La nuova password deve essere diversa da quella attuale";
  }

  if (values.confirmNewPassword !== values.newPassword) {
    errors.confirmNewPassword = "Le password non coincidono";
  }
  return errors;
}

export default function PasswordForm() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setSubmitError(null);
    setSuccess(false);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await dispatch(
        changePassword({
          id: user.id,
          currentPassword: values.currentPassword,
          newPassword: values.newPassword,
        })
      ).unwrap();
      setValues(EMPTY);
      setSuccess(true);
    } catch (err) {
      setSubmitError(typeof err === "string" ? err : err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="currentPassword">Password attuale</label>
      <input
        id="currentPassword"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        value={values.currentPassword}
        onChange={handleChange}
      />
      {errors.currentPassword && <p className="error">{errors.currentPassword}</p>}

      <label htmlFor="newPassword">Nuova password</label>
      <input
        id="newPassword"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        value={values.newPassword}
        onChange={handleChange}
      />
      {errors.newPassword && <p className="error">{errors.newPassword}</p>}

      <label htmlFor="confirmNewPassword">Conferma nuova password</label>
      <input
        id="confirmNewPassword"
        name="confirmNewPassword"
        type="password"
        autoComplete="new-password"
        value={values.confirmNewPassword}
        onChange={handleChange}
      />
      {errors.confirmNewPassword && <p className="error">{errors.confirmNewPassword}</p>}

      {submitError && <p className="error">{submitError}</p>}
      {success && <p className="success">Password aggiornata</p>}

      <button type="submit" disabled={saving}>
        {saving ? "Salvataggio..." : "Cambia password"}
      </button>
    </form>
  );
}