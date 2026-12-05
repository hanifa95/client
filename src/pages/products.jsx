import { useState } from "react";
import { useEffect } from "react";
import axios from "axios";
import Header from "../components/header";
import { useNavigate } from "react-router-dom";
import Footer from "../components/footer";

const USD_TO_KGS = 87.85;

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem("cart")) || [];
  });
  // const [favorites, setFavorites] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));

  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [favorites, setFavorites] = useState(() => {
    return JSON.parse(localStorage.getItem("favorites")) || [];
  });

  const handleFavorite = (product) => {
    const exists = favorites.some((item) => item.id === product.id);

    let updated;

    if (exists) {
      updated = favorites.filter((item) => item.id !== product.id);
    } else {
      updated = [...favorites, product];
    }

    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(
        "https://6a2fc982a7f8866418d5125a.mockapi.io/products"
      );

      if (response.status === 200) {
        setProducts(
          response.data.map((product) => ({
            ...product,
            view: product.view == null ? 0 : Number(product.view),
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

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  const handleAddToCart = (product) => {
    const existingProduct = cart.find((item) => item.id === product.id);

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

  const addToCart = async (product) => {
    console.log("Adding to cart:", product);
    const cartItem = {
      customerName: "test",
      customerPhone: "+99999999999",
      items: cart,
      address: "Ош",
      totalAmount: 25000,
      status: "confirmed",
      note: "test",
    };
    console.log("Cart item:", cartItem);

    try {
      const response = await axios.post(
        "https://6a2fc982a7f8866418d5125a.mockapi.io/orders",
        cartItem
      );
      if (response.status === 201) {
        console.log("Product added to cart successfully");
      } else {
        console.error("Failed to add product to cart");
      }
    } catch (error) {
      console.error("Error adding product to cart:", error);
    }
  };

  // const handleReturn = async (product) => {
  //   const reason = prompt(`Why do you want to return ${product.title}?`);

  //   if (!reason || !reason.trim()) return;

  //   try {
  //     const response = await axios.put(
  //       `https://6a2fc982a7f8866418d5125a.mockapi.io/products/${product.id}`,
  //       {
  //         return: true,
  //         status: "pending",
  //         returnReason: reason.trim(),
  //         customerName: user?.name || "Guest",
  //         customerPhone: user?.phone || "",
  //         returnDate: new Date().toISOString(),
  //       }
  //     );

  //     if (response.status === 200) {
  //       alert("Return request submitted successfully!");
  //     }
  //   } catch (error) {
  //     console.error("Return error:", error);
  //     alert("Failed to submit return request!");
  //   }
  // };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.description
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || product.category === selectedCategory;

    const matchesMin =
      minPrice === "" || Number(product.price) >= Number(minPrice);

    const matchesMax =
      maxPrice === "" || Number(product.price) <= Number(maxPrice);

    return matchesSearch && matchesCategory && matchesMin && matchesMax;
  });

  const handleView = async (product) => {
    try {
      const currentView = Number(product.view) || 0;

      const updatedProduct = {
        ...product,
        view: currentView === 0 && !product.view ? 0 : currentView + 1,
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

      {/* Loading */}
      {loading && (
        <div className="text-center my-4">
          <div className="spinner-border" style={{ color: "#174477" }}></div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="card border-0 shadow-sm rounded-4 mb-4 mt-3">
        <div className="card-body p-4">
          <h4 className="fw-bold mb-3" style={{ color: "#0B1F3A" }}>
            <i className="bi bi-search me-2"></i>
            Find Products
          </h4>

          <div className="row g-3">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control rounded-3 py-2"
                placeholder="🔍 Search by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <input
                type="number"
                className="form-control rounded-3 py-2"
                placeholder="Min price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>

            <div className="col-md-2">
              <input
                type="number"
                className="form-control rounded-3 py-2"
                placeholder="Max price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <select
                className="form-select rounded-3 py-2"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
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

      {/* Product List */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="fw-bold mb-0" style={{ color: "#0B1F3A" }}>
          <i className="bi bi-grid-fill me-2 ps-2"></i>
          Our Products
        </h3>
        <span
          className="badge rounded-pill px-3 py-2 text-white"
          style={{ background: "#174477" }}
        >
          {filteredProducts.length} Products
        </span>
      </div>

      <div className="row g-4">
        {filteredProducts.map((product) => (
          <div className="col-sm-6 col-lg-4" key={product.id}>
            <div
              className="card border-0 shadow-sm h-100 rounded-4 overflow-hidden"
              style={{
                transition: "all 0.3s ease",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-7px)";
                e.currentTarget.style.boxShadow =
                  "0 15px 35px rgba(11,31,58,0.15)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "";
              }}
            >
              <div
                className="d-flex align-items-center justify-content-center p-3"
                style={{ background: "#F8FAFD" }}
              >
                <img
                  src={product.image}
                  alt={product.title}
                  style={{
                    height: "240px",
                    width: "100%",
                    objectFit: "contain",
                  }}
                />
              </div>
              <div className="text-center"></div>

              <div className="card-body d-flex flex-column p-4">
                <span
                  className="badge rounded-pill align-self-start mb-3"
                  style={{
                    background: "#E4EDF8",
                    color: "#174477",
                  }}
                >
                  {product.category}
                </span>

                <h5 className="fw-bold" style={{ color: "#174477" }}>
                  Name: {product.title}
                </h5>

                <p className="text-secondary">
                  Descriprion: {product.description}
                </p>

                <p className="text-secondary">
                  Weight: {product.weight} <span>{product.measurement}</span>
                </p>

                <div className="mt-auto">
                  <h6 className="fw-bold mb-0 text-secondary">
                    Price: {Number(product.price).toLocaleString("ru-RU")} som
                  </h6>

                  <p className="text-secondary small mb-3 mt-3">
                    USD: {(Number(product.price) / USD_TO_KGS).toFixed(2)} $
                  </p>

                  <p className="text-secondary">
                    <i className="bi bi-eye "></i>
                    Views: {product.view ?? 0}
                  </p>

                  <div>
                    <div className="row ">
                      <div className="col-6 ">
                        <button
                          className="btn btn-primary rounded-4 "
                          onClick={() => handleAddToCart(product)}
                        >
                          <i className="bi bi-cart-plus me-2"></i>
                          Add to Cart
                        </button>
                      </div>
                      <div className="col-6">
                        <button
                          className="btn btn-primary rounded-4"
                          onClick={() => handleView(product)}
                        >
                          <i className="bi bi-eye me-2"></i>
                          More details
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* <button className="btn btn-primary form-control rounded-4 mt-2 mb-3">More details...</button> */}

                  <button
                    className={`btn w-100 rounded-pill mt-3 ${
                      favorites.some((item) => item.id === product.id)
                        ? "btn-danger"
                        : "btn-outline-danger"
                    }`}
                    onClick={() => handleFavorite(product)}
                  >
                    <i className="bi bi-heart-fill me-2"></i>
                    {favorites.some((item) => item.id === product.id)
                      ? "Remove from Favorites"
                      : "Add to Favorites"}
                  </button>

                  {/* <button
                    className="btn btn-outline-warning w-100 rounded-pill mt-3"
                    onClick={() => handleReturn(product)}
                  >
                    <i className="bi bi-arrow-return-left me-2"></i>
                    Return Product
                  </button> */}
                </div>

                {/*  */}
              </div>
            </div>
          </div>
        ))}
      </div>
      <Footer />
    </div>
  );
}

export default Products;
