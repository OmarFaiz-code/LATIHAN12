import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await apiRequest("/auth/login", { method: "POST", body: JSON.stringify(form) });
      login(data.access_token, data.user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="max-w-md mx-auto my-10 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-sm dark:bg-gray-800">
      <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2">Login ke Akun Anda</h1>
      {location.state?.message && <div className="p-4 mb-4 rounded-lg bg-emerald-50 text-sm text-emerald-800">{location.state.message}</div>}
      {error && <div className="p-4 mb-4 rounded-lg bg-red-50 text-sm text-red-800">Error: {error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="block mb-2 text-sm font-medium">Alamat Email</label><input className="input" type="email" name="email" value={form.email} onChange={handleChange} required /></div>
        <div><label className="block mb-2 text-sm font-medium">Kata Sandi</label><input className="input" type="password" name="password" minLength={8} value={form.password} onChange={handleChange} required /></div>
        <button disabled={submitting} className="btn-primary w-full">{submitting ? "Memeriksa kredensial..." : "Masuk sekarang"}</button>
      </form>
      <p className="mt-6 text-sm text-center text-gray-500">Belum punya akun? <Link to="/register" className="text-primary-600 font-medium">Daftar di sini</Link></p>
    </section>
  );
}
