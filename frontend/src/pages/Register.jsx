import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "seeker",
  });
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await register(form);
      navigate(user.role === "manager" ? "/manager" : "/search");
    } catch (err) {
      setError(err.message);
    }
  }

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm">
      <h1 className="font-display text-3xl">Create account</h1>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-2xl bg-sand p-1 text-sm">
          <button
            type="button"
            className={`rounded-xl py-2 ${form.role === "seeker" ? "bg-white" : ""}`}
            onClick={() => set("role", "seeker")}
          >
            Looking for a PG
          </button>
          <button
            type="button"
            className={`rounded-xl py-2 ${form.role === "manager" ? "bg-white" : ""}`}
            onClick={() => set("role", "manager")}
          >
            I manage a PG
          </button>
        </div>
        <input className="w-full rounded-xl border border-sand px-3 py-2" placeholder="Full name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
        <input className="w-full rounded-xl border border-sand px-3 py-2" type="email" placeholder="Email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
        <input className="w-full rounded-xl border border-sand px-3 py-2" placeholder="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
        <input className="w-full rounded-xl border border-sand px-3 py-2" type="password" minLength={6} placeholder="Password (min 6)" value={form.password} onChange={(e) => set("password", e.target.value)} required />
        {error && <p className="text-sm text-clay">{error}</p>}
        <button className="w-full rounded-full bg-leaf py-2.5 text-white hover:bg-leaf-dark" type="submit">
          Register
        </button>
      </form>
      <p className="mt-4 text-sm">
        Already have an account? <Link to="/login" className="text-leaf-dark underline">Sign in</Link>
      </p>
    </div>
  );
}
