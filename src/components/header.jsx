import React from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase-config";
import { useNavigate } from "react-router-dom";


const Header = () => {
  const storedUser = localStorage.getItem("user");
  const navigate = useNavigate();

  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch (error) {
    console.error("Ошибка при чтении пользователя:", error);
  }

  const logout = async () => {
    try {
      console.log("Current user:", auth.currentUser);
      await signOut(auth);
  
      localStorage.removeItem("uid");
      localStorage.removeItem("user");
  
      navigate("/login2", { replace: true });
  
      console.log("Выход выполнен успешно");
    } catch (error) {
      console.error("Ошибка выхода:", error.code, error.message);
    }
  };


  return (
    <>
      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow rounded-4 mt-2">
        <div className="container-fluid px-4">
          <h2 className="navbar-brand fw-bold fs-4 ps-3" >
            Products
          </h2>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarContent"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="navbarContent">
            <ul className="navbar-nav mx-auto gap-lg-2">

            <li className="nav-item">
                <a className="nav-link px-3" href="/products">
                  Products
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link px-3" href="/orders">
                  Orders
                </a>
              </li>

              <li className="nav-item">
                <a className="nav-link px-3" href="/pickupOrders">
                  PickupOrders
                </a>
              </li>

              <li className="nav-item">
                <a className="nav-link px-3" href="/inventory">
                  Inventory
                </a>
              </li>

              <li className="nav-item">
                <a className="nav-link px-3" href="/pickupPointsList">
                  Pickup
                </a>
              </li>

              <li className="nav-item">
                <a className="nav-link px-3" href="/popularProducts">
                  Popular
                </a>
              </li>

         
            </ul>

            <div className="d-flex align-items-center gap-3">
              <a href="/favorites">
                <button className="btn btn-outline-danger border-0">
                  <i class="fa-solid fa-heart fs-5 ms-3"></i>
                </button>
              </a>

              <a href="/checkout">
                <button className="btn btn-outline-light border-0">
                  <i className="fa-solid fa-cart-shopping fs-5"></i>
                </button>
              </a>

              <div className="vr bg-secondary mx-2"></div>

              <div className="d-flex align-items-center text-white">
                <div
                  className="rounded-circle bg-primary d-flex justify-content-center align-items-center me-2"
                  style={{ width: "40px", height: "40px" }}
                >
                  <a href="/profile">
                    <i className="fa-solid fa-user text-light fs-4"></i>
                  </a>
                </div>

                <div>
                  <small className="text-light d-block ps-4 ">Logged in as</small>

                  <span className="fw-semibold  pe-5">
                    {user ? user.email : "No user logged in"}
                  </span>
                </div>

                <button className="btn btn-danger fw-bold" onClick={logout}>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Header;
