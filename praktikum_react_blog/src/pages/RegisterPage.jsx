import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
      await apiRequest("/auth/register", { method: "POST", body: JSON.stringify(form) });
      navigate("/login", { state: { message: "Registrasi berhasil. Silakan login dengan akun Anda." } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="max-w-md mx-auto my-10 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-sm dark:bg-gray-800">
      <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-6">Buat Akun Baru</h1>
      {error && <div className="p-4 mb-4 rounded-lg bg-red-50 text-sm text-red-800">Error: {error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="block mb-2 text-sm font-medium">Nama Lengkap</label><input className="input" name="name" value={form.name} onChange={handleChange} required /></div>
        <div><label className="block mb-2 text-sm font-medium">Alamat Email</label><input className="input" type="email" name="email" value={form.email} onChange={handleChange} required /></div>
        <div><label className="block mb-2 text-sm font-medium">Kata Sandi (Min. 8 Karakter)</label><input className="input" type="password" name="password" minLength={8} value={form.password} onChange={handleChange} required /></div>
        <button disabled={submitting} className="btn-primary w-full">{submitting ? "Mendaftarkan akun..." : "Daftar sekarang"}</button>
      </form>
      <p className="mt-6 text-sm text-center text-gray-500">Sudah punya akun? <Link to="/login" className="text-primary-600 font-medium">Login di sini</Link></p>
    </section>
  );
}
