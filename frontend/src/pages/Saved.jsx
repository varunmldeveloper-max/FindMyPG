import { useEffect, useState } from "react";
import { api } from "../api/client";
import { PGCard } from "../components/PGCard";

export function Saved() {
  const [pgs, setPgs] = useState([]);
  const [enquiries, setEnquiries] = useState([]);

  useEffect(() => {
    api("/api/pgs/saved").then((d) => setPgs(d.pgs || [])).catch(() => {});
    api("/api/enquiries/mine").then((d) => setEnquiries(d.enquiries || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">Saved PGs</h1>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {pgs.map((pg) => (
          <PGCard key={pg._id} pg={pg} />
        ))}
        {!pgs.length && <p className="text-ink/60">No saved listings yet.</p>}
      </div>
      <section>
        <h2 className="font-display text-2xl">Your enquiries</h2>
        <ul className="mt-4 space-y-3">
          {enquiries.map((e) => (
            <li key={e._id} className="rounded-2xl bg-white p-4 text-sm">
              <p className="font-medium">{e.pg?.name}</p>
              <p className="text-ink/70">{e.message}</p>
              <p className="mt-1 text-xs text-ink/50">{e.status}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
