import React, { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase-config";
import { useNavigate, Link } from "react-router-dom";

const Header = () => {
  const storedUser = localStorage.getItem("user");
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Ошибка при чтении пользователя:", error);
  }

  // Close menu
  const closeMenu = () => {
    setMenuOpen(false);
  };

  // Logout
  const logout = async () => {
    try {
      await signOut(auth);

      localStorage.removeItem("uid");
      localStorage.removeItem("user");

      closeMenu();
      navigate("/login2", { replace: true });

      console.log("Выход выполнен успешно");
    } catch (error) {
      console.error(
        "Ошибка выхода:",
        error.code,
        error.message
      );
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow rounded-4 mt-2">

      <div className="container-fluid px-3 px-lg-4">

        {/* Logo */}
        <Link
          to="/products"
          className="navbar-brand fw-bold fs-4 mb-0"
          onClick={closeMenu}
        >
          <i className="bi bi-shop me-2"></i>
          Products
        </Link>

        {/* Mobile menu button */}
        <button
          className="navbar-toggler shadow-none"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <i className="bi bi-x-lg fs-3 text-white"></i>
          ) : (
            <span className="navbar-toggler-icon"></span>
          )}
        </button>

        {/* Navbar content */}
        <div
          className={`collapse navbar-collapse ${
            menuOpen ? "show" : ""
          }`}
        >

          {/* Navigation links */}
          <ul className="navbar-nav mx-auto my-3 my-lg-0 gap-lg-1">

            <li className="nav-item">
              <Link
                className="nav-link px-3 rounded-3"
                to="/products"
                onClick={closeMenu}
              >
                <i className="bi bi-grid me-2"></i>
                Products
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3 rounded-3"
                to="/orders"
                onClick={closeMenu}
              >
                <i className="bi bi-receipt me-2"></i>
                Orders
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3 rounded-3"
                to="/pickupOrders"
                onClick={closeMenu}
              >
                <i className="bi bi-bag-check me-2"></i>
                PickupOrders
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3 rounded-3"
                to="/inventory"
                onClick={closeMenu}
              >
                <i className="bi bi-box-seam me-2"></i>
                Inventory
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3 rounded-3"
                to="/pickupPointsList"
                onClick={closeMenu}
              >
                <i className="bi bi-geo-alt me-2"></i>
                Pickup
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3 rounded-3"
                to="/popularProducts"
                onClick={closeMenu}
              >
                <i className="bi bi-fire me-2"></i>
                Popular
              </Link>
            </li>

          </ul>

          {/* User actions */}
          <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 gap-lg-3 py-3 py-lg-0 border-top border-light border-opacity-25 border-lg-0">

            {/* Favorites */}
            <Link
              to="/favorites"
              className="btn btn-outline-light border-0 text-start text-lg-center"
              onClick={closeMenu}
              title="Favorites"
            >
              <i className="bi bi-heart-fill text-danger fs-5 me-2 me-lg-0"></i>
              <span className="d-lg-none ms-2">
                Favorites
              </span>
            </Link>

            {/* Cart */}
            <Link
              to="/checkout"
              className="btn btn-outline-light border-0 text-start text-lg-center"
              onClick={closeMenu}
              title="Cart"
            >
              <i className="bi bi-cart-fill fs-5 me-2 me-lg-0"></i>
              <span className="d-lg-none ms-2">
                Cart
              </span>
            </Link>

            {/* Divider */}
            <div className="vr bg-light opacity-50 d-none d-lg-block"></div>

            {/* Profile */}
            <Link
              to="/profile"
              className="text-decoration-none text-white d-flex align-items-center gap-2 p-2 rounded-3"
              onClick={closeMenu}
            >

              <div className="rounded-circle bg-white bg-opacity-25 d-flex justify-content-center align-items-center flex-shrink-0"
                style={{
                  width: "42px",
                  height: "42px",
                }}
              >
                <i className="bi bi-person-fill fs-4 text-white"></i>
              </div>

              <div className="d-flex flex-column text-break">

                <small className="text-white-50">
                  Logged in as
                </small>

                <span className="fw-semibold small">
                  {user ? user.email : "No user logged in"}
                </span>

              </div>

            </Link>

            {/* Logout */}
            <button
              className="btn btn-danger fw-bold rounded-3 px-3 py-2"
              onClick={logout}
            >
              <i className="bi bi-box-arrow-right me-2"></i>
              Logout
            </button>

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;
