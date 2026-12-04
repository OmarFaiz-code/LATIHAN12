import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

const ACCEPTED_FILES = ".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function PostFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = Boolean(id);
  const [form, setForm] = useState({ title: "", content: "" });
  const [file, setFile] = useState(null);
  const [currentFileName, setCurrentFileName] = useState("");
  const [removeFile, setRemoveFile] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isNotOwner, setIsNotOwner] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    apiRequest(`/posts/${id}`)
      .then((data) => {
        if (user && Number(data.user_id) !== Number(user.id)) {
          setIsNotOwner(true);
          setError("Anda tidak memiliki hak akses untuk mengedit artikel milik pengguna lain.");
          return;
        }
        setForm({ title: data.title, content: data.content });
        setCurrentFileName(data.file_name || "");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit, user]);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function handleFileChange(event) {
    const selected = event.target.files[0] || null;
    if (selected && selected.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 5 MB.");
      event.target.value = "";
      setFile(null);
      return;
    }
    setError("");
    setFile(selected);
    if (selected) setRemoveFile(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("content", form.content);
    if (file) formData.append("file", file);
    if (isEdit) {
      formData.append("_method", "PATCH");
      if (!file && removeFile) formData.append("remove_file", "1");
    }
    try {
      const data = await apiRequest(isEdit ? `/posts/${id}` : "/posts", { method: "POST", body: formData });
      navigate(`/posts/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="py-16 text-center text-gray-500">Memuat form...</p>;

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-sm dark:bg-gray-800">
      <Link to={isEdit ? `/posts/${id}` : "/"} className="text-sm text-gray-500">← Batal & Kembali</Link>
      <h1 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">{isEdit ? "Edit Artikel" : "Tulis Artikel Baru"}</h1>
      {error && <div className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800">Error: {error}</div>}
      {isNotOwner ? (
        <div className="mt-6 text-center"><Link to={`/posts/${id}`} className="btn-primary">Lihat Artikel Ini</Link></div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div><label className="block mb-2 text-sm font-medium">Judul Artikel</label><input className="input" name="title" value={form.title} onChange={handleChange} maxLength={200} required /></div>
          <div><label className="block mb-2 text-sm font-medium">Konten Artikel</label><textarea className="input" name="content" rows="8" value={form.content} onChange={handleChange} required /></div>
          <div>
            <label className="block mb-2 text-sm font-medium">Lampiran (opsional, maks. 5 MB)</label>
            <input className="input" type="file" accept={ACCEPTED_FILES} onChange={handleFileChange} />
            <p className="mt-1 text-xs text-gray-500">Gambar, PDF, dokumen Office, txt, atau zip.</p>
            {isEdit && currentFileName && !file && (
              <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={removeFile} onChange={(event) => setRemoveFile(event.target.checked)} />Hapus lampiran saat ini ({currentFileName})</label>
            )}
          </div>
          <button disabled={submitting} className="btn-primary w-full py-3">{submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Terbitkan Artikel"}</button>
        </form>
      )}
    </section>
  );
}
