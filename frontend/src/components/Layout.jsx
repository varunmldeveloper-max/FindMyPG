import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export function Layout() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
      <footer className="border-t border-sand px-4 py-8 text-center text-sm text-ink/60">
        FindMyPG helps people moving to Bangalore compare PGs by budget, food, hygiene, and sharing.
      </footer>
    </div>
  );
}
