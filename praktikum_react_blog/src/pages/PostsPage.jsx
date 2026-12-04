import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDate(value) {
  if (!value) return "Baru saja";
  return new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function PostsPage() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/posts")
      .then(setPosts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Our Blog</h1>
        <p className="mt-3 text-gray-500">Artikel dan tutorial dari REST API Laravel.</p>
        {token && <Link to="/posts/new" className="btn-primary mt-6">Tulis Artikel Baru</Link>}
      </div>
      {error && <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-800">Error: {error}</div>}
      {loading ? (
        <p className="text-center text-gray-500">Memuat artikel...</p>
      ) : posts.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-gray-500">Belum ada artikel.</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {posts.map((post) => (
            <article key={post.id} className="flex flex-col justify-between rounded-lg border border-gray-200 p-6 shadow-sm dark:border-gray-700">
              <div>
                <div className="mb-4 flex justify-between text-xs text-gray-500">
                  <span className="rounded bg-primary-100 px-2 py-1 text-primary-800">{post.file_url ? "Ada Lampiran" : "Artikel"}</span>
                  <span>{formatDate(post.created_at)}</span>
                </div>
                <h2 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white"><Link to={`/posts/${post.id}`}>{post.title}</Link></h2>
                <p className="mb-5 line-clamp-3 text-gray-500">{post.content}</p>
              </div>
              <Link to={`/posts/${post.id}`} className="text-sm font-medium text-primary-600 hover:underline">Read more →</Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
