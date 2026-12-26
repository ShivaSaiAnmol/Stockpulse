
import { useEffect, useState } from "react";
import {
  Package,
  Tags,
  Boxes,
  AlertTriangle,
  RefreshCw,
  TrendingUp
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import API from "../services/api";
import "./Dashboard.css";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      const response = await API.get("/dashboard/overview");

      setDashboard(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        const response = await API.get("/dashboard/overview");
        if (active) {
          setDashboard(response.data.data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load dashboard data."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    fetchDashboard();
  };

  const stats = dashboard?.stats;

  const statCards = [
    {
      title: "Total Products",
      value: stats?.totalProducts ?? 0,
      icon: <Package size={22} />,
      color: "blue"
    },
    {
      title: "Total Categories",
      value: stats?.totalCategories ?? 0,
      icon: <Tags size={22} />,
      color: "purple"
    },
    {
      title: "Total Stock",
      value: stats?.totalStock ?? 0,
      icon: <Boxes size={22} />,
      color: "green"
    },
    {
      title: "Low Stock Products",
      value: stats?.lowStockProducts ?? 0,
      icon: <AlertTriangle size={22} />,
      color: "orange"
    }
  ];

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <p>{error}</p>
        <button onClick={handleRefresh}>
          <RefreshCw size={16} />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      {/* HEADER */}
      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here's what's happening with your inventory.</p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={handleRefresh}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="dashboard-stats">
        {statCards.map((card) => (
          <div className="dashboard-stat-card" key={card.title}>
            <div className={`dashboard-stat-icon ${card.color}`}>
              {card.icon}
            </div>

            <div>
              <p>{card.title}</p>
              <h2>{card.value.toLocaleString("en-IN")}</h2>
            </div>
          </div>
        ))}
      </div>

      {/* CHART */}
      <div className="dashboard-chart-card">
        <div className="dashboard-section-heading">
          <div>
            <h3>Inventory Overview</h3>
            <p>Available stock grouped by category</p>
          </div>

          <TrendingUp size={21} />
        </div>

        {dashboard?.categoryStock?.length > 0 ? (
          <div className="dashboard-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dashboard.categoryStock}
                margin={{
                  top: 10,
                  right: 15,
                  left: 0,
                  bottom: 5
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12 }}
                />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Bar
                  dataKey="totalQuantity"
                  name="Available Stock"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="dashboard-no-data">
            No category stock data available.
          </div>
        )}
      </div>

      {/* RECENT TRANSACTIONS */}
      <div className="dashboard-recent-card">
        <div className="dashboard-section-heading">
          <div>
            <h3>Recent Transactions</h3>
            <p>Latest inventory movements</p>
          </div>
        </div>

        {dashboard?.recentTransactions?.length > 0 ? (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Previous Stock</th>
                  <th>New Stock</th>
                  <th>Performed By</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentTransactions.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>
                        {item.product?.name || "Deleted Product"}
                      </strong>
                      <small>
                        {item.product?.sku || "—"}
                      </small>
                    </td>

                    <td>
                      <span
                        className={
                          item.type === "IN"
                            ? "dashboard-type-in"
                            : "dashboard-type-out"
                        }
                      >
                        {item.type}
                      </span>
                    </td>

                    <td>{item.quantity}</td>

                    <td>{item.previousQuantity}</td>

                    <td>{item.newQuantity}</td>

                    <td>
                      {item.performedBy?.name || "—"}
                    </td>

                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="dashboard-no-data">
            No transactions recorded yet.
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;
