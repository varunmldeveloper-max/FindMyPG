import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { PGCard } from "../components/PGCard";

const AREAS = ["Koramangala", "HSR Layout", "Indiranagar", "Whitefield", "BTM Layout", "Jayanagar", "Marathahalli"];

export function Home() {
  const [pgs, setPgs] = useState([]);

  useEffect(() => {
    api("/api/pgs")
      .then((d) => setPgs((d.pgs || []).slice(0, 6)))
      .catch(() => setPgs([]));
  }, []);

  return (
    <div className="space-y-12">
      <section className="grid gap-8 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-sm font-medium tracking-wide text-clay uppercase">Bangalore PG search</p>
          <h1 className="font-display mt-2 text-4xl leading-tight md:text-5xl">
            Find a PG that matches your budget, food, and sharing.
          </h1>
          <p className="mt-4 max-w-lg text-ink/75">
            Moving to Bangalore for work? Compare hygiene, North or South Indian meals, 2/3/4 sharing rooms, and
            open the exact location in Google Maps.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/search" className="rounded-full bg-leaf px-5 py-2.5 text-white hover:bg-leaf-dark">
              Browse listings
            </Link>
            <Link to="/register" className="rounded-full border border-ink/20 px-5 py-2.5 hover:bg-sand">
              List your PG
            </Link>
          </div>
        </div>
        <div className="rounded-3xl bg-leaf-dark p-8 text-paper">
          <p className="font-display text-3xl">Three roles, one city</p>
          <ul className="mt-6 space-y-4 text-sm/relaxed">
            <li>
              <strong>Seekers</strong> filter by rent, food, sharing, and area.
            </li>
            <li>
              <strong>PG managers</strong> upload photos, food details, and vacant beds.
            </li>
            <li>
              <strong>Admin</strong> approves listings and manages both user types.
            </li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className="font-display text-2xl">Popular areas</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {AREAS.map((area) => (
            <Link
              key={area}
              to={`/search?area=${encodeURIComponent(area)}`}
              className="rounded-full bg-white px-4 py-2 text-sm shadow-sm hover:bg-sand"
            >
              {area}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between">
          <h2 className="font-display text-2xl">Open beds right now</h2>
          <Link to="/search" className="text-sm text-leaf-dark hover:underline">
            See all
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pgs.map((pg) => (
            <PGCard key={pg._id} pg={pg} />
          ))}
        </div>
      </section>
    </div>
  );
}
