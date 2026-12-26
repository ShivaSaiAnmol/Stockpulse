
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute() {
  const token = localStorage.getItem("stockpulse-token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
  <Route element={<ProtectedRoute />}>
  <Route path="/" element={<DashboardLayout><Dashboard /></DashboardLayout>} />

  <Route path="/products" element={<DashboardLayout><Products /></DashboardLayout>} />

  <Route path="/products/add" element={<DashboardLayout><AddProduct /></DashboardLayout>} />
</Route>
}

export default ProtectedRoute;
