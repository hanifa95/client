
import { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/header";
import { useNavigate } from "react-router-dom";
import Footer from "../components/footer";
import "./Products.css";

const USD_TO_KGS = 87.85;

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem("cart")) || [];
  });

  const [favorites, setFavorites] = useState(() => {
    return JSON.parse(localStorage.getItem("favorites")) || [];
  });

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const navigate = useNavigate();

  // Fetch products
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
            rating: Number(product.rating) || 0,
            ratingCount: Number(product.ratingCount) || 0,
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

  // Categories
  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  // Add to cart
  const handleAddToCart = (product) => {
    const existingProduct = cart.find(
      (item) => item.id === product.id
    );

    let updatedCart;

    if (existingProduct) {
      updatedCart = cart.map((item) =>
        item.id === product.id
          ? { ...item, count: (Number(item.count) || 1) + 1 }
          : item
      );
    } else {
      updatedCart = [
        ...cart,
        {
          ...product,
          count: 1,
        },
      ];
    }

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  // Favorites
  const handleFavorite = (product) => {
    const exists = favorites.some(
      (item) => item.id === product.id
    );

    const updated = exists
      ? favorites.filter((item) => item.id !== product.id)
      : [...favorites, product];

    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  // Rating
  const handleRating = async (product, selectedRating) => {
    try {
      const currentRating = Number(product.rating) || 0;
      const currentCount = Number(product.ratingCount) || 0;

      const newCount = currentCount + 1;

      const newRating =
        (currentRating * currentCount + selectedRating) / newCount;

      const updatedProduct = {
        ...product,
        rating: Number(newRating.toFixed(1)),
        ratingCount: newCount,
      };

      const response = await axios.put(
        `https://6a2fc982a7f8866418d5125a.mockapi.io/products/${product.id}`,
        updatedProduct
      );

      if (response.status === 200) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === product.id
              ? {
                  ...response.data,
                  rating: Number(response.data.rating) || 0,
                  ratingCount: Number(response.data.ratingCount) || 0,
                }
              : item
          )
        );
      }
    } catch (error) {
      console.error("Error updating rating:", error);
      alert("Не удалось сохранить оценку!");
    }
  };

  // Views and details
  const handleView = async (product) => {
    try {
      const currentView = Number(product.view) || 0;

      const updatedProduct = {
        ...product,
        view: currentView + 1,
      };

      const response = await axios.put(
        `https://6a2fc982a7f8866418d5125a.mockapi.io/products/${product.id}`,
        updatedProduct
      );

      if (response.status === 200) {
        setProducts((prev) =>
          prev.map((item) =>
            item.id === product.id ? response.data : item
          )
        );

        navigate(`/productDetails/${product.id}`);
      }
    } catch (error) {
      console.error("Error updating views:", error);
      navigate(`/productDetails/${product.id}`);
    }
  };

  // Filter and sort
  const maxViews = Math.max(
    ...products.map((p) => Number(p.view) || 0),
    1
  );

  const filteredProducts = products
    .filter((product) => {
      const matchesSearch =
        (product.title || "")
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (product.description || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const matchesMin =
        minPrice === "" ||
        Number(product.price) >= Number(minPrice);

      const matchesMax =
        maxPrice === "" ||
        Number(product.price) <= Number(maxPrice);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesMin &&
        matchesMax
      );
    })
    .map((product) => {
      const views = Number(product.view) || 0;
      const rating = Number(product.rating) || 0;

      const score =
        (views / maxViews) * 40 +
        (rating / 5) * 60;

      return {
        ...product,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);

  return (
    <div className="container-fluid products-page">
      <Header />

      {/* Loading */}
      {loading && (
        <div className="text-center my-5">
          <div
            className="spinner-border"
            style={{ color: "#174477" }}
          ></div>
          <p className="mt-2">Loading products...</p>
        </div>
      )}

      {/* Search and Filters */}
      <div className="card border-0 shadow-sm rounded-4 mb-4 mt-4 filter-card">
        <div className="card-body p-4">

          <h4 className="fw-bold mb-3 filter-title">
            <i className="bi bi-search me-2"></i>
            Find Products
          </h4>

          <div className="row g-3">

            <div className="col-12 col-md-4">
              <input
                type="text"
                className="form-control rounded-3 py-2"
                placeholder="🔍 Search by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-6 col-md-2">
              <input
                type="number"
                className="form-control rounded-3 py-2"
                placeholder="Min price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div className="col-6 col-md-2">
              <input
                type="number"
                className="form-control rounded-3 py-2"
                placeholder="Max price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-4">
              <select
                className="form-select rounded-3 py-2"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value)
                }
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>
      </div>

      {/* Products Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 products-heading">

        <h3 className="fw-bold mb-0 products-title">
          <i className="bi bi-grid-fill me-2"></i>
          Our Products
        </h3>

        <span className="badge rounded-pill px-3 py-2 text-white product-count">
          {filteredProducts.length} Products
        </span>

      </div>

      {/* Product List */}
      {!loading && (
        <div className="row g-4 product-list">

          {filteredProducts.length === 0 ? (
            <div className="col-12 text-center py-5">
              <i className="bi bi-box-seam empty-icon"></i>
              <h4 className="mt-3">Products not found</h4>
              <p className="text-secondary">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            filteredProducts.map((product) => (

              <div className="col-12 col-sm-6 col-lg-4" key={product.id}>

                <div className="card border-0 shadow-sm product-card h-100">

                  {/* Image */}
                  <div className="product-image-box">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="product-image"
                    />
                  </div>

                  {/* Body */}
                  <div className="card-body d-flex flex-column p-4">

                    <span className="badge rounded-pill product-category align-self-start mb-3">
                      {product.category}
                    </span>

                    <h5 className="fw-bold product-name">
                      {product.title}
                    </h5>

                    <p className="text-secondary product-description">
                      {product.description}
                    </p>

                    <p className="text-secondary mb-2">
                      <strong>Weight:</strong> {product.weight}{" "}
                      {product.measurement}
                    </p>

                    <div className="mt-auto">

                      {/* Price */}
                      <h6 className="fw-bold text-secondary">
                        Price:{" "}
                        {Number(product.price).toLocaleString("ru-RU")} som
                      </h6>

                      <p className="text-secondary small">
                        USD:{" "}
                        {(Number(product.price) / USD_TO_KGS).toFixed(2)} $
                      </p>

                      {/* Rating */}
                      <div className="product-rating mb-3">

                        <div className="d-flex align-items-center gap-1">

                          {[1, 2, 3, 4, 5].map((star) => (
                            <i
                              key={star}
                              onClick={() =>
                                handleRating(product, star)
                              }
                              className={`bi ${
                                star <= Math.round(
                                  Number(product.rating) || 0
                                )
                                  ? "bi-star-fill"
                                  : "bi-star"
                              }`}
                              style={{
                                color: "#FFC107",
                                fontSize: "22px",
                                cursor: "pointer",
                              }}
                            ></i>
                          ))}

                          <span className="ms-2 fw-bold">
                            {Number(product.rating) > 0
                              ? Number(product.rating).toFixed(1)
                              : "Нет оценок"}
                          </span>

                        </div>

                        <small className="text-secondary">
                          ({product.ratingCount || 0} reviews)
                        </small>

                      </div>

                      {/* Views */}
                      <p className="text-secondary mb-3">
                        <i className="bi bi-eye me-2"></i>
                        Views: {product.view ?? 0}
                      </p>

                      {/* Buttons */}
                      <div className="product-buttons">

                        <button
                          className="btn btn-primary rounded-4"
                          onClick={() => handleAddToCart(product)}
                        >
                          <i className="bi bi-cart-plus me-2"></i>
                          Add to Cart
                        </button>

                        <button
                          className="btn btn-primary rounded-4"
                          onClick={() => handleView(product)}
                        >
                          <i className="bi bi-eye me-2"></i>
                          More details
                        </button>

                      </div>

                      {/* Favorites */}
                      <button
                        className={`btn w-100 rounded-pill mt-3 ${
                          favorites.some(
                            (item) => item.id === product.id
                          )
                            ? "btn-danger"
                            : "btn-outline-danger"
                        }`}
                        onClick={() => handleFavorite(product)}
                      >
                        <i className="bi bi-heart-fill me-2"></i>

                        {favorites.some(
                          (item) => item.id === product.id
                        )
                          ? "Remove from Favorites"
                          : "Add to Favorites"}
                      </button>

                    </div>
                  </div>
                </div>
              </div>

            ))
          )}

        </div>
      )}

      <Footer />
    </div>
  );
}

export default Products;
