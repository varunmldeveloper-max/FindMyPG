const BANGALORE = { lat: 12.9716, lng: 77.5946 };

function mapsEmbedSrc(lat, lng, zoom = 15) {
  return `https://www.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`;
}

export function SingleMap({ lat, lng, name }) {
  if (lat == null || lng == null) return null;
  return (
    <div className="overflow-hidden rounded-3xl border border-sand">
      <iframe
        title={name || "PG location"}
        src={mapsEmbedSrc(lat, lng)}
        className="h-72 w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        className="block bg-white px-4 py-2 text-sm text-leaf-dark hover:underline"
        href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
        target="_blank"
        rel="noreferrer"
      >
        Open in Google Maps →
      </a>
    </div>
  );
}

export function SearchMap({ pgs }) {
  const withCoords = (pgs || []).filter((p) => p.lat && p.lng);
  if (!withCoords.length) {
    return (
      <iframe
        title="Bangalore"
        src={mapsEmbedSrc(BANGALORE.lat, BANGALORE.lng, 11)}
        className="h-80 w-full rounded-3xl border border-sand"
        loading="lazy"
      />
    );
  }

  const avgLat = withCoords.reduce((s, p) => s + p.lat, 0) / withCoords.length;
  const avgLng = withCoords.reduce((s, p) => s + p.lng, 0) / withCoords.length;
  const markers = withCoords.map((p) => `${p.lat},${p.lng}`).slice(0, 12).join("|");

  return (
    <div className="overflow-hidden rounded-3xl border border-sand bg-white">
      <iframe
        title="PG locations"
        src={`https://maps.google.com/maps?q=${avgLat},${avgLng}&z=12&output=embed`}
        className="h-72 w-full border-0"
        loading="lazy"
      />
      <ul className="max-h-40 space-y-1 overflow-auto p-3 text-sm">
        {withCoords.map((p) => (
          <li key={p._id}>
            <a
              className="text-leaf-dark hover:underline"
              href={`https://www.google.com/maps?q=${p.lat},${p.lng}`}
              target="_blank"
              rel="noreferrer"
            >
              {p.name} — {p.area}
            </a>
          </li>
        ))}
      </ul>
      <p className="hidden">{markers}</p>
    </div>
  );
}

export { BANGALORE };
