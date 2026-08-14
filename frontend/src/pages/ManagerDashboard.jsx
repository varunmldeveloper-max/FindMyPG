import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export function ManagerDashboard() {
  const [pgs, setPgs] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [a, b] = await Promise.all([api("/api/pgs/mine"), api("/api/enquiries/inbox")]);
      setPgs(a.pgs || []);
      setEnquiries(b.enquiries || []);
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function bumpVacancy(pg, sharing, delta) {
    const rooms = pg.rooms.map((r) =>
      r.sharing === sharing
        ? { ...r, vacantBeds: Math.max(0, Math.min(r.totalBeds, r.vacantBeds + delta)) }
        : r
    );
    await api(`/api/pgs/${pg._id}/vacancies`, { method: "PATCH", body: { rooms } });
    load();
  }

  async function markEnquiry(id, status) {
    await api(`/api/enquiries/${id}/status`, { method: "PATCH", body: { status } });
    load();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl">Your PG listings</h1>
        <Link to="/manager/new" className="rounded-full bg-leaf px-4 py-2 text-white hover:bg-leaf-dark">
          Add a PG
        </Link>
      </div>
      {error && <p className="text-clay">{error}</p>}
      <div className="space-y-4">
        {pgs.map((pg) => (
          <article key={pg._id} className="rounded-3xl bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl">{pg.name}</h2>
                <p className="text-sm text-ink/60">
                  {pg.area} · {pg.status}
                  {pg.rejectReason ? ` — ${pg.rejectReason}` : ""}
                </p>
              </div>
              <Link to={`/manager/${pg._id}/edit`} className="rounded-full border border-ink/15 px-3 py-1.5 text-sm">
                Update details
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {pg.rooms?.map((r) => (
                <div key={r.sharing} className="rounded-2xl bg-paper p-3 text-sm">
                  <p className="font-medium">{r.sharing} sharing · ₹{r.rent}</p>
                  <p className="text-ink/70">{r.vacantBeds} vacant / {r.totalBeds} beds</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="rounded-full bg-white px-3 py-1" onClick={() => bumpVacancy(pg, r.sharing, -1)}>
                      −
                    </button>
                    <button type="button" className="rounded-full bg-white px-3 py-1" onClick={() => bumpVacancy(pg, r.sharing, 1)}>
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        ))}
        {!pgs.length && <p>No listings yet. Add your first PG.</p>}
      </div>

      <section>
        <h2 className="font-display text-2xl">Enquiries</h2>
        <ul className="mt-4 space-y-3">
          {enquiries.map((e) => (
            <li key={e._id} className="rounded-2xl bg-white p-4 text-sm">
              <p className="font-medium">
                {e.seeker?.name} → {e.pg?.name}
              </p>
              <p className="text-ink/70">{e.message}</p>
              <p className="text-xs text-ink/50">
                {e.seeker?.phone || e.phone} · {e.status}
              </p>
              <div className="mt-2 flex gap-2">
                <button type="button" className="rounded-full bg-sand px-3 py-1" onClick={() => markEnquiry(e._id, "read")}>
                  Mark read
                </button>
                <button type="button" className="rounded-full bg-sand px-3 py-1" onClick={() => markEnquiry(e._id, "closed")}>
                  Close
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
