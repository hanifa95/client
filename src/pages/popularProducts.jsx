import { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/header";
import Footer from "../components/footer";
import { useNavigate } from "react-router-dom";

const PopularProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const USD_TO_KGS = 87.85;

  // Получение товаров
  const fetchProducts = async () => {
    try {
      const response = await axios.get(
        "https://6a2fc982a7f8866418d5125a.mockapi.io/products"
      );

      if (response.status === 200) {
        setProducts(
          response.data.map((product) => ({
            ...product,
            view: Number(product.view) || 0,
          }))
        );
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Сортировка по просмотрам
  const popularProducts = [...products].sort(
    (a, b) => b.view - a.view
  );

  // Увеличение просмотров
  const handleView = async (product) => {
    try {
      const updatedProduct = {
        ...product,
        view: product.view + 1,
      };

      const response = await axios.put(
        `https://6a2fc982a7f8866418d5125a.mockapi.io/products/${product.id}`,
        updatedProduct
      );

      if (response.status === 200) {
        setProducts((prevProducts) =>
          prevProducts.map((item) =>
            item.id === product.id ? response.data : item
          )
        );

        navigate(`/productDetails/${product.id}`);
      }
    } catch (error) {
      console.error("Error updating views:", error);
    }
  };

  return (
    <div className="container-fluid">
      <Header />

      {/* Заголовок */}
      <div className="text-center mt-5 mb-4">
        <h2 className="fw-bold" style={{ color: "#0B1F3A" }}>
          <i className="bi bi-fire text-danger me-2"></i>
          Popular Products
        </h2>

        <p className="text-secondary">
        The most popular products in our store
        </p>
      </div>

      {/* Загрузка */}
      {loading && (
        <div className="text-center my-5">
          <div
            className="spinner-border"
            style={{ color: "#174477" }}
          ></div>
        </div>
      )}

      {/* Список популярных товаров */}
      {!loading && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-4 px-2">
            <h4 className="fw-bold ps-3" style={{ color: "#174477" }}>
              Top Products
            </h4>

            <span
              className="badge rounded-pill px-3 py-2 text-white"
              style={{ background: "#174477" }}
            >
              {popularProducts.length} Products
            </span>
          </div>

          {popularProducts.length === 0 ? (
            <div className="text-center my-5">
              <h5 className="text-secondary">
              There are no popular products yet
              </h5>
            </div>
          ) : (
            <div className="row g-4 mb-5">
              {popularProducts.map((product, index) => (
                <div
                  className="col-sm-6 col-lg-4"
                  key={product.id}
                >
                  <div className="card border-0 shadow-sm h-100 rounded-4 overflow-hidden">

                    {/* Изображение */}
                    <div
                      className="d-flex align-items-center justify-content-center p-3"
                      style={{ background: "#F8FAFD" }}
                    >
                      <img
                        src={product.image}
                        alt={product.title}
                        style={{
                          height: "220px",
                          width: "100%",
                          objectFit: "contain",
                        }}
                      />
                    </div>

                    {/* Информация */}
                    <div className="card-body d-flex flex-column p-4">

                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span
                          className="badge rounded-pill"
                          style={{
                            background: "#E4EDF8",
                            color: "#174477",
                          }}
                        >
                          {product.category}
                        </span>

                        {index === 0 && (
                          <span className="badge bg-warning text-dark rounded-pill">
                            <i className="bi bi-trophy-fill me-1"></i>
                            TOP 1
                          </span>
                        )}

                        {index === 1 && (
                          <span className="badge bg-secondary rounded-pill">
                            TOP 2
                          </span>
                        )}

                        {index === 2 && (
                          <span className="badge bg-danger rounded-pill">
                            TOP 3
                          </span>
                        )}
                      </div>

                      <h5
                        className="fw-bold"
                        style={{ color: "#174477" }}
                      >
                        {product.title}
                      </h5>

                      <p className="text-secondary">
                        {product.description}
                      </p>

                      <p className="text-secondary">
                        Weight: {product.weight} {product.measurement}
                      </p>

                      <div className="mt-auto">
                        <h6 className="fw-bold text-secondary">
                          Price:{" "}
                          {Number(product.price).toLocaleString("ru-RU")} som
                        </h6>

                        <p className="text-secondary small">
                          USD:{" "}
                          {(Number(product.price) / USD_TO_KGS).toFixed(2)} $
                        </p>

                        <div
                          className="d-flex align-items-center justify-content-between mb-3"
                        >
                          <span className="text-secondary">
                            <i className="bi bi-eye me-2"></i>
                            Views
                          </span>

                          <strong style={{ color: "#174477" }}>
                            {product.view}
                          </strong>
                        </div>

                        <button
                          className="btn btn-primary w-100 rounded-pill"
                          onClick={() => handleView(product)}
                        >
                          <i className="bi bi-eye me-2"></i>
                          More details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <Footer />
    </div>
  );
};

export default PopularProducts;
