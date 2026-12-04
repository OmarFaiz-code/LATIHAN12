import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(`/posts/${id}`)
      .then(setPost)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Hapus artikel ini beserta lampirannya?")) return;
    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/posts/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <p className="py-16 text-center text-gray-500">Memuat artikel...</p>;
  if (!post) return <div className="mx-auto max-w-2xl rounded-xl border bg-white p-8 text-center"><p className="mb-4 text-red-700">{error || "Post tidak ditemukan"}</p><Link to="/" className="text-primary-600">← Kembali ke daftar artikel</Link></div>;

  const isPostAuthor = Boolean(user && post.user_id && Number(user.id) === Number(post.user_id));

  return (
    <article className="mx-auto max-w-3xl rounded-xl border bg-white p-6 dark:bg-gray-800">
      <Link to="/" className="text-sm text-gray-500">← Kembali ke Semua Artikel</Link>
      <h1 className="mt-6 text-4xl font-extrabold text-gray-900 dark:text-white">{post.title}</h1>
      {error && <div className="my-4 rounded-lg bg-red-50 p-4 text-sm text-red-800">{error}</div>}
      {isPostAuthor && (
        <div className="my-5 flex gap-3 border-b pb-5">
          <Link to={`/posts/${id}/edit`} className="rounded-lg border px-4 py-2 text-sm">Edit Artikel</Link>
          <button onClick={handleDelete} disabled={deleting} className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50">{deleting ? "Menghapus..." : "Delete Artikel"}</button>
        </div>
      )}
      <p className="my-8 whitespace-pre-line text-lg text-gray-800 dark:text-gray-200">{post.content}</p>
      {post.file_url && (
        <section className="rounded-xl border bg-gray-50 p-5 dark:bg-gray-900">
          <h2 className="mb-3 font-semibold">Lampiran</h2>
          {/\.(jpe?g|png|gif|webp)$/i.test(post.file_name || "") && <img src={post.file_url} alt={post.file_name} className="mb-4 max-h-96 rounded-lg" />}
          <a href={post.file_url} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline">Buka / unduh {post.file_name}</a>
        </section>
      )}
    </article>
  );
}
