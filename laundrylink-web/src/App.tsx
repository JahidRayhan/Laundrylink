import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import ShopOverview from "./pages/shop/ShopOverview";
import ShopServices from "./pages/shop/ShopServices";
import ShopOrders from "./pages/shop/ShopOrders";
import ShopReviews from "./pages/shop/ShopReviews";
import ShopSettings from "./pages/shop/ShopSettings";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminVerification from "./pages/admin/AdminVerification";
import AdminZones from "./pages/admin/AdminZones";
import AdminLedger from "./pages/admin/AdminLedger";
import AdminUsers from "./pages/admin/AdminUsers";
import SuperAdminDashboard from "./pages/superadmin/SuperAdminDashboard";
import SuperAdminAnalytics from "./pages/superadmin/SuperAdminAnalytics";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/shop"
          element={
            <ProtectedRoute allowedRoles={["shop_owner"]}>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ShopOverview />} />
          <Route path="services" element={<ShopServices />} />
          <Route path="orders" element={<ShopOrders />} />
          <Route path="reviews" element={<ShopReviews />} />
          <Route path="settings" element={<ShopSettings />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="verification" element={<AdminVerification />} />
          <Route path="zones" element={<AdminZones />} />
          <Route path="ledger" element={<AdminLedger />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        <Route
          path="/super-admin"
          element={
            <ProtectedRoute allowedRoles={["super_admin"]}>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<SuperAdminDashboard />} />
          <Route path="analytics" element={<SuperAdminAnalytics />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
