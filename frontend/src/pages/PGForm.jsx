import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { SingleMap, BANGALORE } from "../components/MapView";

const AREAS = {
  Koramangala: { lat: 12.9352, lng: 77.6245 },
  "HSR Layout": { lat: 12.9121, lng: 77.6446 },
  Indiranagar: { lat: 12.9784, lng: 77.6408 },
  Whitefield: { lat: 12.9698, lng: 77.7499 },
  "BTM Layout": { lat: 12.9166, lng: 77.6101 },
  Jayanagar: { lat: 12.925, lng: 77.5938 },
  Marathahalli: { lat: 12.9592, lng: 77.6974 },
  "Electronic City": { lat: 12.8452, lng: 77.6602 },
};

const AMENITIES = ["wifi", "ac", "laundry", "parking", "power backup", "cctv", "gym", "housekeeping", "security", "tv"];

const emptyRooms = [
  { sharing: 2, rent: 10000, vacantBeds: 1, totalBeds: 6 },
  { sharing: 3, rent: 8000, vacantBeds: 2, totalBeds: 9 },
];

export function PGForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    area: "Koramangala",
    address: "",
    lat: AREAS.Koramangala.lat,
    lng: AREAS.Koramangala.lng,
    gender: "coliving",
    foodType: "both",
    foodNotes: "",
    hygieneRating: 4,
    amenities: ["wifi"],
    rooms: emptyRooms,
  });
  const [files, setFiles] = useState([]);

  useEffect(() => {
    if (!id) return;
    api(`/api/pgs/${id}`).then((d) => {
      const pg = d.pg;
      setForm({
        name: pg.name,
        description: pg.description || "",
        area: pg.area,
        address: pg.address,
        lat: pg.lat,
        lng: pg.lng,
        gender: pg.gender,
        foodType: pg.foodType,
        foodNotes: pg.foodNotes || "",
        hygieneRating: pg.hygieneRating,
        amenities: pg.amenities || [],
        rooms: pg.rooms?.length ? pg.rooms : emptyRooms,
      });
    }).catch((e) => setError(e.message));
  }, [id]);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function setArea(area) {
    const coords = AREAS[area] || BANGALORE;
    setForm((f) => ({ ...f, area, lat: coords.lat, lng: coords.lng }));
  }

  function updateRoom(index, key, value) {
    setForm((f) => ({
      ...f,
      rooms: f.rooms.map((r, i) => (i === index ? { ...r, [key]: value } : r)),
    }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === "rooms" || k === "amenities") data.append(k, JSON.stringify(v));
      else data.append(k, v);
    });
    files.forEach((file) => data.append("photos", file));
    try {
      if (id) await api(`/api/pgs/${id}`, { method: "PATCH", body: data, isForm: true });
      else await api("/api/pgs", { method: "POST", body: data, isForm: true });
      navigate("/manager");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-3xl space-y-5 rounded-3xl bg-white p-6">
      <h1 className="font-display text-3xl">{id ? "Update PG" : "List a PG"}</h1>
      <input className="w-full rounded-xl border border-sand px-3 py-2" placeholder="PG name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
      <textarea className="w-full rounded-xl border border-sand px-3 py-2" rows={3} placeholder="About the property" value={form.description} onChange={(e) => set("description", e.target.value)} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Area
          <select className="mt-1 w-full rounded-xl border border-sand px-3 py-2" value={form.area} onChange={(e) => setArea(e.target.value)}>
            {Object.keys(AREAS).map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          For
          <select className="mt-1 w-full rounded-xl border border-sand px-3 py-2" value={form.gender} onChange={(e) => set("gender", e.target.value)}>
            <option value="male">Men</option>
            <option value="female">Women</option>
            <option value="coliving">Co-living</option>
          </select>
        </label>
      </div>
      <input className="w-full rounded-xl border border-sand px-3 py-2" placeholder="Full address" value={form.address} onChange={(e) => set("address", e.target.value)} required />
      <div className="grid grid-cols-2 gap-3">
        <input className="rounded-xl border border-sand px-3 py-2" type="number" step="0.0001" value={form.lat} onChange={(e) => set("lat", Number(e.target.value))} />
        <input className="rounded-xl border border-sand px-3 py-2" type="number" step="0.0001" value={form.lng} onChange={(e) => set("lng", Number(e.target.value))} />
      </div>
      <SingleMap lat={form.lat} lng={form.lng} name={form.name || "Location preview"} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          Food
          <select className="mt-1 w-full rounded-xl border border-sand px-3 py-2" value={form.foodType} onChange={(e) => set("foodType", e.target.value)}>
            <option value="north">North Indian</option>
            <option value="south">South Indian</option>
            <option value="both">Both</option>
            <option value="none">No meals</option>
          </select>
        </label>
        <label className="text-sm">
          Hygiene (1–5)
          <input className="mt-1 w-full rounded-xl border border-sand px-3 py-2" type="number" min={1} max={5} step={0.5} value={form.hygieneRating} onChange={(e) => set("hygieneRating", Number(e.target.value))} />
        </label>
      </div>
      <textarea className="w-full rounded-xl border border-sand px-3 py-2" rows={2} placeholder="Food quality notes" value={form.foodNotes} onChange={(e) => set("foodNotes", e.target.value)} />
      <div>
        <p className="text-sm">Amenities</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {AMENITIES.map((a) => (
            <label key={a} className="rounded-full bg-paper px-3 py-1 text-sm">
              <input
                type="checkbox"
                className="mr-1"
                checked={form.amenities.includes(a)}
                onChange={(e) =>
                  set(
                    "amenities",
                    e.target.checked ? [...form.amenities, a] : form.amenities.filter((x) => x !== a)
                  )
                }
              />
              {a}
            </label>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <p className="text-sm font-medium">Rooms</p>
        {form.rooms.map((r, i) => (
          <div key={i} className="grid grid-cols-4 gap-2">
            <input type="number" className="rounded-xl border border-sand px-2 py-2" value={r.sharing} onChange={(e) => updateRoom(i, "sharing", Number(e.target.value))} />
            <input type="number" className="rounded-xl border border-sand px-2 py-2" value={r.rent} onChange={(e) => updateRoom(i, "rent", Number(e.target.value))} />
            <input type="number" className="rounded-xl border border-sand px-2 py-2" value={r.vacantBeds} onChange={(e) => updateRoom(i, "vacantBeds", Number(e.target.value))} />
            <input type="number" className="rounded-xl border border-sand px-2 py-2" value={r.totalBeds} onChange={(e) => updateRoom(i, "totalBeds", Number(e.target.value))} />
          </div>
        ))}
        <p className="text-xs text-ink/50">Columns: sharing · rent · vacant beds · total beds</p>
        <button
          type="button"
          className="text-sm text-leaf-dark"
          onClick={() => set("rooms", [...form.rooms, { sharing: 4, rent: 7000, vacantBeds: 1, totalBeds: 8 }])}
        >
          + Add room type
        </button>
      </div>
      <label className="block text-sm">
        Photos
        <input className="mt-1 block" type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files])} />
      </label>
      {error && <p className="text-clay">{error}</p>}
      <button className="rounded-full bg-leaf px-5 py-2.5 text-white hover:bg-leaf-dark" type="submit">
        {id ? "Save changes" : "Submit for review"}
      </button>
    </form>
  );
}
