import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase-config";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/header";
import Footer from "../components/footer";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Форматирование цены
  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("ru-RU", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // Получение заказов
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "https://6a2fc982a7f8866418d5125a.mockapi.io/orders"
      );

      if (!response.ok) {
        throw new Error("Failed to load orders");
      }

      const data = await response.json();
      console.log("All orders:", data);

      data.forEach((order) => {
        console.log(
          "Order:",
          order.id,
          "Delivery method:",
          order.deliveryMethod
        );
      });
      setOrders(data.reverse());
    } catch (error) {
      console.error("Error fetching orders:", error);
      setError("Error loading orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Выход из аккаунта
  const logout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem("uid");
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Получение стоимости товаров
  const getSubtotal = (order) => {
    if (order.subtotal !== undefined) {
      return Number(order.subtotal) || 0;
    }

    return (order.items || []).reduce((total, product) => {
      const price = Number(product.price) || 0;
      const count = Number(product.count) || 1;

      return total + price * count;
    }, 0);
  };

  // Комиссия
  const getServiceFee = (order) => {
    if (order.serviceFee !== undefined) {
      return Number(order.serviceFee) || 0;
    }

    return getSubtotal(order) * 0.1;
  };

  // Доставка
  const getDeliveryPrice = (order) => {
    if (order.deliveryPrice !== undefined) {
      return Number(order.deliveryPrice) || 0;
    }

    return (Number(order.weight) || 0) * 50;
  };

  // Общая сумма
  const getTotal = (order) => {
    if (order.totalAmount !== undefined) {
      return Number(order.totalAmount) || 0;
    }

    return getSubtotal(order) + getServiceFee(order) + getDeliveryPrice(order);
  };

  const courierOrders = orders.filter(
    (order) => order.deliveryMethod === "courier"
  );

  const handleReturn = async (order, product) => {
    const reason = prompt(`Why do you want to return ${product.title}?`);

    if (!reason || !reason.trim()) return;

    try {
      const alreadyReturned = (order.returns || []).some(
        (item) => String(item.productId) === String(product.id)
      );

      if (alreadyReturned) {
        alert("Return request already exists!");
        return;
      }

      const newReturn = {
        productId: product.id,
        productName: product.title || product.name || "Goods",
        productPrice: Number(product.price) || 0,
        count: Number(product.count) || 1,
        reason: reason.trim(),
        status: "pending",
        returnDate: new Date().toISOString(),
      };

      const response = await axios.put(
        `https://6a2fc982a7f8866418d5125a.mockapi.io/orders/${order.id}`,
        {
          ...order,
          returns: [...(order.returns || []), newReturn],
        }
      );

      if (response.status === 200) {
        alert("Return request submitted successfully!");
        await fetchOrders();
      }
    } catch (error) {
      console.error("Return error:", error);
      alert("Failed to submit return request!");
    }
  };

  return (
    <div className="container-fluid">
      <Header />
      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3 mt-4">
        <div>
          <h1 className="fw-bold text-primary mb-1">
            📦 List of courier orders
          </h1>

          <p className="text-muted mb-0 ps-2">
            Order management and information
          </p>
        </div>

        <div className="d-flex align-items-center gap-3">
          <span className="badge bg-primary fs-6 px-3 py-2">
            {courierOrders.length} courier orders
          </span>

          <button
            className="btn btn-outline-primary fw-bold"
            onClick={fetchOrders}
            disabled={loading}
          >
            ↻ Update
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary"></div>
          <p className="text-muted mt-3">Loading orders...</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="alert alert-danger">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchOrders}
          >
            Repeat
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && courierOrders.length === 0 && (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body text-center py-5">
            <h2>🛒</h2>
            <h4 className="fw-bold">No orders yet</h4>
            <p className="text-muted">Placed orders will be displayed here.</p>

            <a href="/" className="btn btn-primary">
              Go to shopping
            </a>
          </div>
        </div>
      )}

      {/* Orders */}
      {!loading && !error && courierOrders.length > 0 && (
        <div className="row g-4">
          {courierOrders.map((order) => {
            const subtotal = getSubtotal(order);
            const serviceFee = getServiceFee(order);
            const deliveryPrice = getDeliveryPrice(order);
            const totalAmount = getTotal(order);

            return (
              <div className="col-md-6 col-xl-4" key={order.id}>
                <div
                  className="card border-0 shadow rounded-4 h-100"
                  style={{
                    transition: "0.3s",
                  }}
                >
                  {/* Card Header */}
                  <div
                    className="card-header border-0 text-white p-4 rounded-top-4"
                    style={{
                      background: "linear-gradient(135deg, #0d6efd, #6610f2)",
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <small className="opacity-75">Order number</small>

                        <h4 className="fw-bold mb-0">#{order.id}</h4>
                      </div>

                      <span className="badge bg-white text-primary fs-6">
                        📦 Order
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="card-body p-4">
                    {/* Customer */}
                    <h6 className="text-primary fw-bold mb-3">
                      👤 Client information
                    </h6>

                    <div className="mb-2">
                      <small className="text-muted">Client name</small>

                      <div className="fw-semibold">
                        {order.customerName || "Not specified"}
                      </div>
                    </div>

                    <div className="mb-2">
                      <small className="text-muted">Telephone</small>

                      <div className="fw-semibold">
                        {order.customerPhone || "Not specified"}
                      </div>
                    </div>

                    <div className="mb-3">
                      <small className="text-muted">Delivery address</small>

                      <div className="fw-semibold">
                        📍 {order.address || "Not specified"}
                      </div>
                    </div>

                    <hr />

                    {/* Products */}
                    <h6 className="text-primary fw-bold mb-3">
                      🛍️ Goods({order.items?.length || 0})
                    </h6>

                    {order.items?.length > 0 ? (
                      order.items.map((product, index) => (
                        <div
                          key={`${product.id}-${index}`}
                          className="d-flex justify-content-between align-items-start mb-3"
                        >
                          <div className="me-2">
                            <div className="fw-semibold">
                              {product.title ||
                                product.name ||
                                product.description ||
                                "Goods"}
                            </div>

                            <small className="text-muted">
                              {formatPrice(product.price)} som ×{" "}
                              {product.count || 1}
                            </small>
                          </div>

                          <strong className="text-nowrap">
                            {formatPrice(
                              Number(product.price) * Number(product.count || 1)
                            )}{" "}
                            som
                          </strong>

                          {order.items?.map((product, index) => (
                            <div
                              key={`${product.id}-${index}`}
                              className="mb-3"
                            >
                              <div className="fw-semibold">
                                {product.title || product.name || "Goods"}
                              </div>

                              <small className="text-muted">
                                {formatPrice(product.price)} som ×{" "}
                                {product.count || 1}
                              </small>

                              <button
                                className="btn btn-outline-warning w-100 rounded-pill mt-3"
                                onClick={() => handleReturn(order, product)}
                              >
                                ↩ Return Product
                              </button>
                            </div>
                          ))}
                        </div>
                      ))
                    ) : (
                      <p className="text-muted">
                        There is no information about the products
                      </p>
                    )}

                    <hr />

                    {/* Weight */}
                    <div className="d-flex justify-content-between mb-3">
                      <span className="text-muted">⚖️ Order weight</span>

                      <strong>{order.weight || 0} kg</strong>
                    </div>

                    {/* Price Details */}
                    <h6 className="text-primary fw-bold mb-3">
                      💰 Cost calculation
                    </h6>

                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted">Cost of goods</span>

                      <strong>{formatPrice(subtotal)} som</strong>
                    </div>

                    <div className="d-flex justify-content-between mb-2">
                      <span className="text-muted">🚚 Delivery</span>

                      <strong>{formatPrice(deliveryPrice)} som</strong>
                    </div>

                    <div className="d-flex justify-content-between mb-3">
                      <span className="text-muted">
                        Service commission (10%)
                      </span>

                      <strong className="text-danger">
                        {formatPrice(serviceFee)} som
                      </strong>
                    </div>

                    {/* Total */}
                    <div
                      className="rounded-3 p-3 mb-3"
                      style={{
                        background: "#e8f5e9",
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center">
                        <span className="fw-bold">TOTAL</span>

                        <h4 className="text-success fw-bold mb-0">
                          {formatPrice(totalAmount)} som
                        </h4>
                      </div>
                    </div>

                    {/* Status */}
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted">Order status</span>

                      <span className="badge bg-warning text-dark px-3 py-2">
                        {order.status || "pending"}
                      </span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="card-footer bg-white border-0 p-4 pt-0">
                    {/* <button
                      className="btn btn-outline-warning w-100 rounded-pill mt-3 mb-3"
                      onClick={() => handleReturn(product)}
                    >
                      <i className="bi bi-arrow-return-left me-2"></i>
                      Return Product
                    </button> */}
                    <button
                      className="btn btn-primary w-100 rounded-3 fw-bold"
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      View details →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <Footer />
    </div>
  );
};

export default Orders;
