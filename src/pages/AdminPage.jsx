import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch, clearToken, getToken, setToken } from "../lib/api.js";

const emptyPengurus = {
  foto_url: "",
  nama: "",
  npm: "",
  jabatan: "",
  bio: ""
};

const emptyUser = {
  name: "",
  email: "",
  password: ""
};

export default function AdminPage() {
  const [tokenReady, setTokenReady] = useState(Boolean(getToken()));
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState("pengurus");
  const [pengurus, setPengurus] = useState([]);
  const [pengurusForm, setPengurusForm] = useState(emptyPengurus);
  const [editingId, setEditingId] = useState(null);
  const [pengurusMessage, setPengurusMessage] = useState("");
  const [pengurusError, setPengurusError] = useState("");
  const [pengurusLoading, setPengurusLoading] = useState(false);

  const [admins, setAdmins] = useState([]);
  const [userForm, setUserForm] = useState(emptyUser);
  const [userMessage, setUserMessage] = useState("");
  const [userError, setUserError] = useState("");

  const isLoggedIn = useMemo(() => tokenReady && user, [tokenReady, user]);

  useEffect(() => {
    async function checkSession() {
      if (!getToken()) return;
      try {
        const result = await apiFetch("/api/auth/me");
        setUser(result.user);
      } catch {
        clearToken();
        setTokenReady(false);
      }
    }

    checkSession();
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      loadPengurus();
      loadAdmins();
    }
  }, [isLoggedIn]);

  async function handleLogin(event) {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError("");

    try {
      const result = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(loginForm)
      });
      setToken(result.token);
      setUser(result.user);
      setTokenReady(true);
      setLoginForm({ email: "", password: "" });
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    clearToken();
    setUser(null);
    setTokenReady(false);
  }

  async function loadPengurus() {
    setPengurusLoading(true);
    setPengurusError("");
    try {
      const result = await apiFetch("/api/pengurus");
      setPengurus(result.data || []);
    } catch (err) {
      setPengurusError(err.message);
    } finally {
      setPengurusLoading(false);
    }
  }

  async function loadAdmins() {
    try {
      const result = await apiFetch("/api/users");
      setAdmins(result.data || []);
    } catch (err) {
      setUserError(err.message);
    }
  }

  function handlePengurusChange(event) {
    const { name, value } = event.target;
    setPengurusForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmitPengurus(event) {
    event.preventDefault();
    setPengurusMessage("");
    setPengurusError("");

    try {
      const path = editingId ? `/api/pengurus/${editingId}` : "/api/pengurus";
      const method = editingId ? "PUT" : "POST";
      const result = await apiFetch(path, {
        method,
        body: JSON.stringify(pengurusForm)
      });

      setPengurusMessage(result.message);
      setPengurusForm(emptyPengurus);
      setEditingId(null);
      await loadPengurus();
    } catch (err) {
      const details = err.data?.errors?.join(" ");
      setPengurusError(details || err.message);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setPengurusForm({
      foto_url: item.foto_url || "",
      nama: item.nama || "",
      npm: item.npm || "",
      jabatan: item.jabatan || "",
      bio: item.bio || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setPengurusForm(emptyPengurus);
  }

  async function deletePengurus(id) {
    const confirmed = window.confirm("Yakin ingin menghapus data pengurus ini?");
    if (!confirmed) return;

    try {
      const result = await apiFetch(`/api/pengurus/${id}`, { method: "DELETE" });
      setPengurusMessage(result.message);
      await loadPengurus();
    } catch (err) {
      setPengurusError(err.message);
    }
  }

  function handleUserChange(event) {
    const { name, value } = event.target;
    setUserForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmitUser(event) {
    event.preventDefault();
    setUserMessage("");
    setUserError("");

    try {
      const result = await apiFetch("/api/users", {
        method: "POST",
        body: JSON.stringify(userForm)
      });
      setUserMessage(result.message);
      setUserForm(emptyUser);
      await loadAdmins();
    } catch (err) {
      const details = err.data?.errors?.join(" ");
      setUserError(details || err.message);
    }
  }

  async function deleteAdmin(id) {
    const confirmed = window.confirm("Yakin ingin menghapus admin ini?");
    if (!confirmed) return;

    try {
      const result = await apiFetch(`/api/users/${id}`, { method: "DELETE" });
      setUserMessage(result.message);
      await loadAdmins();
    } catch (err) {
      setUserError(err.message);
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="admin-login-page">
        <div className="login-card">
          <Link to="/" className="back-link">← Kembali ke Website</Link>
          <h1>Login Admin</h1>
          <p>Masuk menggunakan email dan password admin yang tersimpan di tabel users Neon.</p>

          {loginError && <div className="alert error">{loginError}</div>}

          <form onSubmit={handleLogin} className="form-stack">
            <label>
              Email
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) => setLoginForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="admin@himpunan.test"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))}
                placeholder="Masukkan password"
                required
              />
            </label>
            <button type="submit" className="primary-button full" disabled={loginLoading}>
              {loginLoading ? "Memproses..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div>
          <Link to="/" className="brand admin-brand">
            <span className="brand-mark">HM</span>
            <span>Admin Panel</span>
          </Link>
          <p className="admin-user">Login sebagai<br /><strong>{user.name}</strong></p>
          <div className="admin-tabs">
            <button className={activeTab === "pengurus" ? "active" : ""} onClick={() => setActiveTab("pengurus")}>
              Kelola Pengurus
            </button>
            <button className={activeTab === "users" ? "active" : ""} onClick={() => setActiveTab("users")}>
              Kelola Admin
            </button>
          </div>
        </div>
        <button className="logout-button" onClick={handleLogout}>Logout</button>
      </aside>

      <main className="admin-content">
        {activeTab === "pengurus" && (
          <section>
            <div className="admin-heading">
              <div>
                <p className="eyebrow">Dashboard</p>
                <h1>Kelola Jajaran Himpunan</h1>
                <p>Data yang ditambahkan di sini akan tampil otomatis di halaman company profile.</p>
              </div>
              <button className="secondary-button" onClick={loadPengurus}>Refresh</button>
            </div>

            {pengurusMessage && <div className="alert success">{pengurusMessage}</div>}
            {pengurusError && <div className="alert error">{pengurusError}</div>}

            <form onSubmit={handleSubmitPengurus} className="admin-form card-panel">
              <h2>{editingId ? "Edit Pengurus" : "Tambah Pengurus"}</h2>
              <div className="form-grid">
                <label>
                  URL Foto
                  <input name="foto_url" value={pengurusForm.foto_url} onChange={handlePengurusChange} placeholder="https://contoh.com/foto.jpg" />
                </label>
                <label>
                  Nama
                  <input name="nama" value={pengurusForm.nama} onChange={handlePengurusChange} placeholder="Nama lengkap" required />
                </label>
                <label>
                  NPM
                  <input name="npm" value={pengurusForm.npm} onChange={handlePengurusChange} placeholder="Nomor Pokok Mahasiswa" required />
                </label>
                <label>
                  Jabatan
                  <input name="jabatan" value={pengurusForm.jabatan} onChange={handlePengurusChange} placeholder="Ketua Himpunan" required />
                </label>
                <label className="span-2">
                  Bio
                  <textarea name="bio" value={pengurusForm.bio} onChange={handlePengurusChange} placeholder="Tulis deskripsi singkat pengurus" rows="4" required />
                </label>
              </div>
              <div className="form-actions">
                <button type="submit" className="primary-button">{editingId ? "Simpan Perubahan" : "Tambah Data"}</button>
                {editingId && <button type="button" className="secondary-button" onClick={cancelEdit}>Batal Edit</button>}
              </div>
            </form>

            <div className="card-panel table-panel">
              <h2>Data Pengurus</h2>
              {pengurusLoading ? (
                <div className="state-box">Memuat data...</div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Nama</th>
                        <th>NPM</th>
                        <th>Jabatan</th>
                        <th>Bio</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pengurus.map((item) => (
                        <tr key={item.id}>
                          <td>{item.nama}</td>
                          <td>{item.npm}</td>
                          <td>{item.jabatan}</td>
                          <td>{item.bio}</td>
                          <td className="action-cell">
                            <button onClick={() => startEdit(item)}>Edit</button>
                            <button className="danger" onClick={() => deletePengurus(item.id)}>Hapus</button>
                          </td>
                        </tr>
                      ))}
                      {pengurus.length === 0 && (
                        <tr>
                          <td colSpan="5" className="empty-table">Belum ada data pengurus.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        )}

        {activeTab === "users" && (
          <section>
            <div className="admin-heading">
              <div>
                <p className="eyebrow">Akun Admin</p>
                <h1>Kelola User Admin</h1>
                <p>Buat akun untuk pengurus yang diberi akses mengelola data website.</p>
              </div>
            </div>

            {userMessage && <div className="alert success">{userMessage}</div>}
            {userError && <div className="alert error">{userError}</div>}

            <form onSubmit={handleSubmitUser} className="admin-form card-panel">
              <h2>Tambah Admin</h2>
              <div className="form-grid">
                <label>
                  Nama Admin
                  <input name="name" value={userForm.name} onChange={handleUserChange} placeholder="Nama pengurus" required />
                </label>
                <label>
                  Email
                  <input name="email" type="email" value={userForm.email} onChange={handleUserChange} placeholder="email@domain.com" required />
                </label>
                <label className="span-2">
                  Password
                  <input name="password" type="password" value={userForm.password} onChange={handleUserChange} placeholder="Minimal 8 karakter" required />
                </label>
              </div>
              <button type="submit" className="primary-button">Buat Admin</button>
            </form>

            <div className="card-panel table-panel">
              <h2>Daftar Admin</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admins.map((admin) => (
                      <tr key={admin.id}>
                        <td>{admin.name}</td>
                        <td>{admin.email}</td>
                        <td>{admin.role}</td>
                        <td className="action-cell">
                          <button
                            className="danger"
                            disabled={admin.id === user.id}
                            onClick={() => deleteAdmin(admin.id)}
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
