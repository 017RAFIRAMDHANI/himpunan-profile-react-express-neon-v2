import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PengurusCard from "../components/PengurusCard.jsx";
import { apiFetch } from "../lib/api.js";

export default function App() {
  const [pengurus, setPengurus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPengurus() {
      try {
        const result = await apiFetch("/api/pengurus");
        setPengurus(result.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPengurus();
  }, []);

  return (
    <div className="site-shell">
      <header className="navbar">
        <a href="#home" className="brand">
          <span className="brand-mark">HM</span>
          <span>Himpunan Mahasiswa</span>
        </a>
        <nav>
          <a href="#tentang">Tentang</a>
          <a href="#program">Program</a>
          <a href="#pengurus">Pengurus</a>
          <Link to="/admin" className="nav-button">Admin</Link>
        </nav>
      </header>

      <main>
        <section id="home" className="hero-section">
          <div className="hero-content">
            <p className="eyebrow">Company Profile Himpunan</p>
            <h1>Wadah Kolaborasi, Kepemimpinan, dan Pengembangan Mahasiswa.</h1>
            <p className="hero-text">
              Website ini menampilkan profil organisasi, arah gerak, program kerja, serta jajaran pengurus
              himpunan secara rapi dan mudah diperbarui melalui halaman admin.
            </p>
            <div className="hero-actions">
              <a href="#pengurus" className="primary-button">Lihat Pengurus</a>
              <a href="#tentang" className="secondary-button">Tentang Kami</a>
            </div>
          </div>
          <div className="hero-card">
            <span className="card-label">Aktif & Terstruktur</span>
            <h2>Organisasi Mahasiswa</h2>
            <p>
              Bergerak dalam bidang akademik, pengembangan minat bakat, pengabdian, serta penguatan relasi
              antaranggota dan mitra kampus.
            </p>
          </div>
        </section>

        <section id="tentang" className="section two-column">
          <div>
            <p className="eyebrow">Tentang Himpunan</p>
            <h2>Profil Singkat</h2>
          </div>
          <div className="content-box">
            <p>
              Himpunan Mahasiswa merupakan organisasi kemahasiswaan yang menjadi ruang pengembangan diri,
              kepemimpinan, kolaborasi, dan kontribusi mahasiswa. Melalui program kerja yang terencana,
              himpunan berperan sebagai penghubung antara mahasiswa, program studi, alumni, dan masyarakat.
            </p>
          </div>
        </section>

        <section className="section grid-3">
          <div className="info-card">
            <h3>Visi</h3>
            <p>Menjadi himpunan yang aktif, inklusif, adaptif, dan berdampak bagi mahasiswa serta lingkungan kampus.</p>
          </div>
          <div className="info-card">
            <h3>Misi</h3>
            <p>Mendorong potensi anggota melalui kegiatan akademik, organisasi, sosial, dan pengembangan karakter.</p>
          </div>
          <div className="info-card">
            <h3>Nilai</h3>
            <p>Kolaboratif, bertanggung jawab, kreatif, terbuka, dan berorientasi pada manfaat bersama.</p>
          </div>
        </section>

        <section id="program" className="section">
          <div className="section-heading">
            <p className="eyebrow">Program Kerja</p>
            <h2>Ruang Gerak Organisasi</h2>
          </div>
          <div className="program-list">
            <div>Seminar dan pelatihan akademik</div>
            <div>Kegiatan pengabdian masyarakat</div>
            <div>Pengembangan minat dan bakat mahasiswa</div>
            <div>Forum aspirasi dan komunikasi mahasiswa</div>
          </div>
        </section>

        <section id="pengurus" className="section">
          <div className="section-heading">
            <p className="eyebrow">Jajaran Organisasi</p>
            <h2>Pengurus Himpunan</h2>
            <p>Data pada bagian ini otomatis mengambil dari database Neon dan dapat dikelola melalui halaman admin.</p>
          </div>

          {loading && <div className="state-box">Memuat data pengurus...</div>}
          {error && <div className="state-box error">{error}</div>}
          {!loading && !error && pengurus.length === 0 && (
            <div className="state-box">Belum ada data pengurus. Silakan tambahkan melalui halaman admin.</div>
          )}
          <div className="pengurus-grid">
            {pengurus.map((item) => (
              <PengurusCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© {new Date().getFullYear()} Himpunan Mahasiswa. Dibangun dengan React, Express, dan Neon.</p>
      </footer>
    </div>
  );
}
