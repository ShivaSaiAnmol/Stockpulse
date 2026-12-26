
import "./Sidebar.css";

function Sidebar() {
  const handleLogout = () => {
    localStorage.removeItem("stockpulse-token");
    window.location.href = "/login";
  };

  return (
    <aside id="side" className="sidebar">
      <h1 className="sidebar-brand bbh-bogle-regular">
        StockPulse
      </h1>

      <nav className="sidebar-nav" aria-label="Primary navigation">
        <p>Main menu</p>

        <a href="/" className="sidebar-link">
          <i className="fa-solid fa-house"></i>
          Dashboard
        </a>

        <a href="/products" className="sidebar-link">
          <i className="fa-solid fa-cube"></i>
          Products
        </a>

        <a href="/categories" className="sidebar-link">
          <i className="fa-solid fa-tags"></i>
          Categories
        </a>

        <p>Inventory</p>

        <a href="/transactions" className="sidebar-link">
          <i className="fa-solid fa-right-left"></i>
          Inventory Transactions
        </a>
      </nav>

      <button
        type="button"
        className="sidebar-link logout-btn"
        onClick={handleLogout}
      >
        <i className="fa-solid fa-right-from-bracket"></i>
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;
