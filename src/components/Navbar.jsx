import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="brand">Kanban</NavLink>
      {user ? (
        <>
          <NavLink to="/board">Board</NavLink>
          <NavLink to="/tasks">Task</NavLink>
          <NavLink to="/profile">Profilo</NavLink>
          {user.role === "admin" && <NavLink to="/admin">Admin</NavLink>}
          <span className="navbar-user">
            {user.name} ({user.role})
          </span>
          <button onClick={handleLogout}>Esci</button>
        </>
      ) : (
        <>
          <NavLink to="/login">Accedi</NavLink>
          <NavLink to="/register">Registrati</NavLink>
        </>
      )}
    </nav>
  );
}