import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Layout } from "./components/Layout";
import { Protected } from "./components/Protected";
import { Home } from "./pages/Home";
import { Search } from "./pages/Search";
import { PGDetail } from "./pages/PGDetail";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Saved } from "./pages/Saved";
import { ManagerDashboard } from "./pages/ManagerDashboard";
import { PGForm } from "./pages/PGForm";
import { AdminDashboard } from "./pages/AdminDashboard";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/pg/:id" element={<PGDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/saved"
              element={
                <Protected roles={["seeker"]}>
                  <Saved />
                </Protected>
              }
            />
            <Route
              path="/manager"
              element={
                <Protected roles={["manager"]}>
                  <ManagerDashboard />
                </Protected>
              }
            />
            <Route
              path="/manager/new"
              element={
                <Protected roles={["manager"]}>
                  <PGForm />
                </Protected>
              }
            />
            <Route
              path="/manager/:id/edit"
              element={
                <Protected roles={["manager"]}>
                  <PGForm />
                </Protected>
              }
            />
            <Route
              path="/admin"
              element={
                <Protected roles={["admin"]}>
                  <AdminDashboard />
                </Protected>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
