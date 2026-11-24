import React from "react";


const Footer = () => {
  return (
    <footer className="bg-primary text-white mt-3 pt-4 rounded-4">
      <div className="container">
        <div className="row">
          {/* About */}
          <div className="col-md-4 mb-4">
            <h3 className="fw-bold">
              <i className="fa-solid fa-store me-2"></i>
              My Store
            </h3>
            <p className="mt-3">
              Welcome to our online store! We offer quality products at
              affordable prices.
            </p>
          </div>

          {/* Links */}
          <div className="col-md-4 mb-4">
            <h5 className="fw-bold">Quick Links</h5>
            <ul className="list-unstyled mt-3">
              <li className="mb-2">
                <a href="" className="text-white text-decoration-none">
                  Home
                </a>
              </li>
              <li className="mb-2">
                <a href="/products" className="text-white text-decoration-none">
                  Products
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-md-4 mb-4">
            <h5 className="fw-bold">Contact Us</h5>
            <p className="mt-3">
              <i className="fa-solid fa-envelope me-2"></i>
              info@mystore.com
            </p>
            <p>
              <i className="fa-solid fa-phone me-2"></i>
              +996 555 123 456
            </p>
            <div className="d-flex gap-3 mt-3">
              <a href="#" className="text-white fs-4">
                <i className="fa-brands fa-instagram"></i>
              </a>
              <a href="#" className="text-white fs-4">
                <i className="fa-brands fa-facebook"></i>
              </a>
              <a href="#" className="text-white fs-4">
                <i className="fa-brands fa-telegram"></i>
              </a>
            </div>
          </div>
        </div>

        <hr className="border-white" />

        <div className="text-center">
          <p className="pb-3">
            © {new Date().getFullYear()} My Store. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
