import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm dark:bg-gray-800">
      <nav className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-gray-900 dark:text-white">
          Blog <span className="text-primary-600">Laravel</span>
        </Link>
        <div className="flex items-center gap-3">
          {token ? (
            <>
              {user?.name && <span className="hidden md:inline text-sm text-gray-700 dark:text-gray-300">Halo, <b>{user.name}</b></span>}
              <Link to="/posts/new" className="btn-primary">Tulis Artikel</Link>
              <button onClick={handleLogout} className="text-sm text-red-600 hover:underline">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-700 dark:text-gray-200">Log in</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
