
import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import Category from "./pages/Category";
import StockManagement from "./pages/StockManagement";
import InventoryTransactions from "./pages/InventoryTransactions";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC ROUTES */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* PROTECTED ROUTES */}
        <Route element={<ProtectedRoute />}>

          <Route
            path="/"
            element={
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            }
          />

          <Route
            path="/products"
            element={
              <DashboardLayout>
                <Products />
              </DashboardLayout>
            }
          />

          <Route
            path="/products/add"
            element={
              <DashboardLayout>
                <AddProduct />
              </DashboardLayout>
            }
          />

          <Route
            path="/products/edit/:id"
            element={
              <DashboardLayout>
                <EditProduct />
              </DashboardLayout>
            }
          />

          <Route
            path="/categories"
            element={
              <DashboardLayout>
                <Category />
              </DashboardLayout>
            }
          />

          <Route
            path="/stock"
            element={
              <DashboardLayout>
                <StockManagement />
              </DashboardLayout>
            }
          />

          <Route
            path="/transactions"
            element={
              <DashboardLayout>
                <InventoryTransactions />
              </DashboardLayout>
            }
          />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
