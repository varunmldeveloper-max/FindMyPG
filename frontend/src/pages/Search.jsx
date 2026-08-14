import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import { PGCard } from "../components/PGCard";
import { SearchMap } from "../components/MapView";

const AREAS = [
  "Koramangala",
  "HSR Layout",
  "Indiranagar",
  "Whitefield",
  "BTM Layout",
  "Jayanagar",
  "Marathahalli",
  "Electronic City",
];

const empty = {
  q: "",
  area: "",
  foodType: "any",
  sharing: "",
  gender: "any",
  minRent: "",
  maxRent: "",
  minHygiene: "",
  vacantOnly: "true",
};

export function Search() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({ ...empty, area: params.get("area") || "" });
  const [pgs, setPgs] = useState([]);
  const [error, setError] = useState("");

  const query = useMemo(() => {
    const q = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== "any") q.set(k, v);
    });
    return q.toString();
  }, [filters]);

  useEffect(() => {
    setError("");
    api(`/api/pgs?${query}`)
      .then((d) => setPgs(d.pgs || []))
      .catch((e) => setError(e.message));
  }, [query]);

  function set(key, value) {
    setFilters((f) => ({ ...f, [key]: value }));
    if (key === "area") {
      const next = new URLSearchParams(params);
      if (value) next.set("area", value);
      else next.delete("area");
      setParams(next, { replace: true });
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="h-fit space-y-4 rounded-3xl bg-white p-5 shadow-sm">
        <h1 className="font-display text-2xl">Filters</h1>
        <label className="block text-sm">
          Keyword
          <input
            className="mt-1 w-full rounded-xl border border-sand px-3 py-2"
            value={filters.q}
            onChange={(e) => set("q", e.target.value)}
            placeholder="Name or landmark"
          />
        </label>
        <label className="block text-sm">
          Area
          <select
            className="mt-1 w-full rounded-xl border border-sand px-3 py-2"
            value={filters.area}
            onChange={(e) => set("area", e.target.value)}
          >
            <option value="">All Bangalore</option>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Food
          <select
            className="mt-1 w-full rounded-xl border border-sand px-3 py-2"
            value={filters.foodType}
            onChange={(e) => set("foodType", e.target.value)}
          >
            <option value="any">Any</option>
            <option value="north">North Indian</option>
            <option value="south">South Indian</option>
            <option value="both">Both</option>
            <option value="none">No meals</option>
          </select>
        </label>
        <label className="block text-sm">
          Sharing
          <select
            className="mt-1 w-full rounded-xl border border-sand px-3 py-2"
            value={filters.sharing}
            onChange={(e) => set("sharing", e.target.value)}
          >
            <option value="">Any</option>
            <option value="2">2 sharing</option>
            <option value="3">3 sharing</option>
            <option value="4">4 sharing</option>
          </select>
        </label>
        <label className="block text-sm">
          For
          <select
            className="mt-1 w-full rounded-xl border border-sand px-3 py-2"
            value={filters.gender}
            onChange={(e) => set("gender", e.target.value)}
          >
            <option value="any">Anyone</option>
            <option value="male">Men</option>
            <option value="female">Women</option>
            <option value="coliving">Co-living</option>
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm">
            Min ₹
            <input
              type="number"
              className="mt-1 w-full rounded-xl border border-sand px-3 py-2"
              value={filters.minRent}
              onChange={(e) => set("minRent", e.target.value)}
            />
          </label>
          <label className="text-sm">
            Max ₹
            <input
              type="number"
              className="mt-1 w-full rounded-xl border border-sand px-3 py-2"
              value={filters.maxRent}
              onChange={(e) => set("maxRent", e.target.value)}
            />
          </label>
        </div>
        <label className="block text-sm">
          Min hygiene
          <select
            className="mt-1 w-full rounded-xl border border-sand px-3 py-2"
            value={filters.minHygiene}
            onChange={(e) => set("minHygiene", e.target.value)}
          >
            <option value="">Any</option>
            <option value="3">3+</option>
            <option value="4">4+</option>
            <option value="5">5</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={filters.vacantOnly === "true"}
            onChange={(e) => set("vacantOnly", e.target.checked ? "true" : "")}
          />
          Only PGs with vacant beds
        </label>
      </aside>

      <div className="space-y-6">
        <SearchMap pgs={pgs} />
        {error && <p className="text-clay">{error}</p>}
        <p className="text-sm text-ink/60">{pgs.length} listing{pgs.length === 1 ? "" : "s"}</p>
        <div className="grid gap-5 sm:grid-cols-2">
          {pgs.map((pg) => (
            <PGCard key={pg._id} pg={pg} />
          ))}
        </div>
      </div>
    </div>
  );
}
