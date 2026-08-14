import { Link } from "react-router-dom";
import { photoUrl } from "../api/client";

const FOOD = { north: "North Indian", south: "South Indian", both: "North & South", none: "No meals" };
const GENDER = { male: "Men", female: "Women", coliving: "Co-living" };

export function PGCard({ pg }) {
  const cover = photoUrl(pg.photos?.[0]);
  const range = pg.rentRange || { min: 0, max: 0 };
  const vacant = pg.totalVacant ?? 0;

  return (
    <Link
      to={`/pg/${pg._id || pg.id}`}
      className="group overflow-hidden rounded-3xl border border-sand bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative h-44 bg-sand">
        {cover ? (
          <img src={cover} alt={pg.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-end p-4 font-display text-2xl text-leaf-dark/40">{pg.area}</div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium">
          {GENDER[pg.gender] || pg.gender}
        </span>
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-xl leading-tight group-hover:text-leaf-dark">{pg.name}</h3>
          <span className="shrink-0 rounded-full bg-leaf/10 px-2 py-0.5 text-xs text-leaf-dark">
            Hygiene {pg.hygieneRating}/5
          </span>
        </div>
        <p className="text-sm text-ink/70">
          {pg.area} · {FOOD[pg.foodType]}
        </p>
        <p className="text-sm">
          ₹{range.min.toLocaleString()}–₹{range.max.toLocaleString()}
          <span className="text-ink/50"> / month</span>
        </p>
        <p className="text-xs text-ink/60">
          {pg.rooms?.map((r) => `${r.sharing} sharing`).join(" · ")} · {vacant} bed{vacant === 1 ? "" : "s"} vacant
        </p>
      </div>
    </Link>
  );
}
