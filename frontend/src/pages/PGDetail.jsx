import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, photoUrl } from "../api/client";
import { SingleMap } from "../components/MapView";
import { useAuth } from "../context/AuthContext";

const FOOD = { north: "North Indian", south: "South Indian", both: "North & South Indian", none: "No meals" };

export function PGDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [pg, setPg] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("Hi, I am looking for a bed. Is there a vacancy?");
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api(`/api/pgs/${id}`)
      .then((d) => {
        setPg(d.pg);
        setSaved(Boolean(user?.savedPgs?.some((x) => String(x) === String(d.pg._id))));
      })
      .catch((e) => setError(e.message));
  }, [id, user]);

  if (error) return <p className="text-clay">{error}</p>;
  if (!pg) return <p>Loading…</p>;

  async function sendEnquiry(e) {
    e.preventDefault();
    setNote("");
    try {
      await api("/api/enquiries", { method: "POST", body: { pgId: pg._id, message } });
      setNote("Enquiry sent to the PG manager.");
    } catch (err) {
      setNote(err.message);
    }
  }

  async function toggleSave() {
    try {
      const data = await api(`/api/pgs/${pg._id}/save`, { method: "POST" });
      setSaved(data.saved);
    } catch (err) {
      setNote(err.message);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-6">
        <div>
          <p className="text-sm text-ink/60">
            {pg.area}, Bangalore · {pg.gender}
          </p>
          <h1 className="font-display text-4xl">{pg.name}</h1>
          <p className="mt-2 text-ink/80">{pg.description}</p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {(pg.photos || []).length ? (
            pg.photos.map((p) => (
              <img key={p} src={photoUrl(p)} alt="" className="h-36 w-full rounded-2xl object-cover" />
            ))
          ) : (
            <div className="col-span-full rounded-2xl bg-sand p-10 text-center text-ink/50">Photos coming soon</div>
          )}
        </div>
        <section className="rounded-3xl bg-white p-5">
          <h2 className="font-display text-2xl">Rooms & vacancies</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-ink/50">
                  <th className="py-2">Sharing</th>
                  <th>Rent</th>
                  <th>Vacant</th>
                  <th>Total beds</th>
                </tr>
              </thead>
              <tbody>
                {pg.rooms?.map((r) => (
                  <tr key={r.sharing + r.rent} className="border-t border-sand">
                    <td className="py-2">{r.sharing} sharing</td>
                    <td>₹{r.rent.toLocaleString()}</td>
                    <td>{r.vacantBeds}</td>
                    <td>{r.totalBeds}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="rounded-3xl bg-white p-5">
          <h2 className="font-display text-2xl">Food & hygiene</h2>
          <p className="mt-2">
            <strong>{FOOD[pg.foodType]}</strong> · Hygiene {pg.hygieneRating}/5
          </p>
          <p className="mt-2 text-ink/75">{pg.foodNotes}</p>
          <p className="mt-3 text-sm">Amenities: {(pg.amenities || []).join(", ") || "—"}</p>
        </section>
      </div>
      <aside className="space-y-4">
        <SingleMap lat={pg.lat} lng={pg.lng} name={pg.name} />
        <div className="rounded-3xl bg-white p-5">
          <p className="text-sm text-ink/60">Address</p>
          <p>{pg.address}</p>
          {pg.manager && (
            <p className="mt-3 text-sm">
              Manager: {pg.manager.name}
              {pg.manager.phone ? ` · ${pg.manager.phone}` : ""}
            </p>
          )}
        </div>
        {user?.role === "seeker" && (
          <form onSubmit={sendEnquiry} className="space-y-3 rounded-3xl bg-white p-5">
            <h3 className="font-display text-xl">Ask about a bed</h3>
            <textarea
              className="w-full rounded-xl border border-sand px-3 py-2 text-sm"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
            <button className="w-full rounded-full bg-leaf py-2.5 text-white hover:bg-leaf-dark" type="submit">
              Send enquiry
            </button>
            <button
              type="button"
              onClick={toggleSave}
              className="w-full rounded-full border border-ink/15 py-2.5 text-sm"
            >
              {saved ? "Remove from saved" : "Save this PG"}
            </button>
            {note && <p className="text-sm text-leaf-dark">{note}</p>}
          </form>
        )}
        {!user && <p className="text-sm">Sign in as a seeker to enquire or save this PG.</p>}
      </aside>
    </div>
  );
}
