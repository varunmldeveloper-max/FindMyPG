import { useEffect, useState } from "react";
import { api } from "../api/client";

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pgs, setPgs] = useState([]);
  const [tab, setTab] = useState("listings");

  async function load() {
    const [s, u, p] = await Promise.all([
      api("/api/admin/stats"),
      api("/api/admin/users"),
      api("/api/admin/pgs"),
    ]);
    setStats(s);
    setUsers(u.users || []);
    setPgs(p.pgs || []);
  }

  useEffect(() => {
    load().catch(() => {});
  }, []);

  async function setStatus(id, status) {
    const rejectReason = status === "rejected" ? window.prompt("Reason for rejection?") || "Does not meet standards" : "";
    await api(`/api/admin/pgs/${id}/status`, { method: "PATCH", body: { status, rejectReason } });
    load();
  }

  async function removeUser(id) {
    if (!window.confirm("Remove this user and their listings?")) return;
    await api(`/api/admin/users/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl">Admin console</h1>
      {stats && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {[
            ["Seekers", stats.seekers],
            ["Managers", stats.managers],
            ["PGs", stats.pgs],
            ["Pending", stats.pending],
            ["Enquiries", stats.enquiries],
          ].map(([label, n]) => (
            <div key={label} className="rounded-2xl bg-white p-4">
              <p className="text-xs text-ink/50">{label}</p>
              <p className="font-display text-3xl">{n}</p>
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <button type="button" className={`rounded-full px-4 py-1.5 ${tab === "listings" ? "bg-ink text-paper" : "bg-white"}`} onClick={() => setTab("listings")}>
          Listings
        </button>
        <button type="button" className={`rounded-full px-4 py-1.5 ${tab === "users" ? "bg-ink text-paper" : "bg-white"}`} onClick={() => setTab("users")}>
          Users
        </button>
      </div>
      {tab === "listings" && (
        <div className="overflow-x-auto rounded-3xl bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand text-ink/50">
                <th className="p-3">PG</th>
                <th>Manager</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pgs.map((pg) => (
                <tr key={pg._id} className="border-b border-sand/70">
                  <td className="p-3">
                    <p className="font-medium">{pg.name}</p>
                    <p className="text-xs text-ink/50">{pg.area}</p>
                  </td>
                  <td>
                    {pg.manager?.name}
                    <br />
                    <span className="text-xs">{pg.manager?.email}</span>
                  </td>
                  <td>{pg.status}</td>
                  <td className="space-x-2 p-3 whitespace-nowrap">
                    <button type="button" className="text-leaf-dark" onClick={() => setStatus(pg._id, "approved")}>
                      Approve
                    </button>
                    <button type="button" className="text-clay" onClick={() => setStatus(pg._id, "rejected")}>
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === "users" && (
        <div className="overflow-x-auto rounded-3xl bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-sand text-ink/50">
                <th className="p-3">Name</th>
                <th>Email</th>
                <th>Role</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-sand/70">
                  <td className="p-3">{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td className="p-3">
                    <button type="button" className="text-clay" onClick={() => removeUser(u.id)}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
