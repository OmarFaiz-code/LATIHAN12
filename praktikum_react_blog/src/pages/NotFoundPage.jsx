import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="max-w-screen-md mx-auto my-12 p-8 text-center bg-white border rounded-xl">
      <h1 className="text-7xl font-extrabold text-primary-600">404</h1>
      <p className="mt-4 text-3xl font-bold text-gray-900">Halaman Tidak Ditemukan</p>
      <p className="mt-2 mb-8 text-gray-500">Rute frontend yang Anda tuju tidak tersedia.</p>
      <Link to="/" className="btn-primary">Kembali ke Beranda</Link>
    </section>
  );
}
