export default function PengurusCard({ item }) {
  const initials = item.nama
    ?.split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <article className="pengurus-card">
      <div className="pengurus-photo-wrap">
        {item.foto_url ? (
          <img className="pengurus-photo" src={item.foto_url} alt={`Foto ${item.nama}`} loading="lazy" />
        ) : (
          <div className="pengurus-placeholder">{initials || "HM"}</div>
        )}
      </div>
      <div className="pengurus-body">
        <span className="badge">{item.jabatan}</span>
        <h3>{item.nama}</h3>
        <p className="npm">NPM: {item.npm}</p>
        <p>{item.bio}</p>
      </div>
    </article>
  );
}
