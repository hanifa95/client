
import React, { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase-config";
import { useNavigate, Link } from "react-router-dom";
import "./Header.css";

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

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const logout = async () => {
    try {
      console.log("Current user:", auth.currentUser);

      await signOut(auth);

      localStorage.removeItem("uid");
      localStorage.removeItem("user");

      closeMenu();
      navigate("/login2", { replace: true });

      console.log("Выход выполнен успешно");
    } catch (error) {
      console.error("Ошибка выхода:", error.code, error.message);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow rounded-4 mt-2 custom-header">

      <div className="container-fluid px-4">

        {/* Logo */}
        <h2 className="navbar-brand fw-bold fs-4 ps-lg-3 mb-0">
          Products
        </h2>

        {/* Mobile menu button */}
        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <i className="fa-solid fa-xmark fs-3 text-white"></i>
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
          <ul className="navbar-nav mx-auto gap-lg-2 header-links">

            <li className="nav-item">
              <Link
                className="nav-link px-3"
                to="/products"
                onClick={closeMenu}
              >
                Products
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3"
                to="/orders"
                onClick={closeMenu}
              >
                Orders
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3"
                to="/pickupOrders"
                onClick={closeMenu}
              >
                PickupOrders
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3"
                to="/inventory"
                onClick={closeMenu}
              >
                Inventory
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3"
                to="/pickupPointsList"
                onClick={closeMenu}
              >
                Pickup
              </Link>
            </li>

            <li className="nav-item">
              <Link
                className="nav-link px-3"
                to="/popularProducts"
                onClick={closeMenu}
              >
                Popular
              </Link>
            </li>

          </ul>

          {/* User actions */}
          <div className="d-flex align-items-center gap-3 header-actions">

            {/* Favorites */}
            <Link
              to="/favorites"
              className="btn btn-outline-danger border-0"
              onClick={closeMenu}
            >
              <i className="fa-solid fa-heart fs-5"></i>
            </Link>

            {/* Cart */}
            <Link
              to="/checkout"
              className="btn btn-outline-light border-0"
              onClick={closeMenu}
            >
              <i className="fa-solid fa-cart-shopping fs-5"></i>
            </Link>

            <div className="vr bg-secondary mx-2 header-divider"></div>

            {/* Profile */}
            <div className="d-flex align-items-center text-white header-user">

              <Link
                to="/profile"
                className="rounded-circle bg-primary d-flex justify-content-center align-items-center me-2 header-avatar"
                onClick={closeMenu}
              >
                <i className="fa-solid fa-user text-light fs-4"></i>
              </Link>

              <div className="header-user-info">
                <small className="text-light d-block">
                  Logged in as
                </small>

                <span className="fw-semibold header-email">
                  {user ? user.email : "No user logged in"}
                </span>
              </div>

            </div>

            {/* Logout */}
            <button
              className="btn btn-danger fw-bold header-logout"
              onClick={logout}
            >
              <i className="fa-solid fa-right-from-bracket me-2"></i>
              Logout
            </button>

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Header;
