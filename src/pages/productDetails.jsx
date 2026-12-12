import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/header";
import Footer from "../components/footer";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);

  useEffect(() => {
    const savedRating = localStorage.getItem(`rating-${id}`);
    setRating(savedRating ? Number(savedRating) : 0);
  }, [id]);

  const handleRating = async (value) => {
    try {
      const oldRating = Number(product.rating) || 0;
      const oldCount = Number(product.ratingCount) || 0;
  
      // Проверяем предыдущую оценку пользователя
      const savedRating = Number(
        localStorage.getItem(`rating-${id}`)
      ) || 0;
  
      let newCount;
      let newAverage;
  
      if (savedRating > 0) {
        // Заменяем старую оценку новой
        newCount = oldCount;
  
        newAverage =
          ((oldRating * oldCount) - savedRating + value) /
          oldCount;
      } else {
        // Добавляем новую оценку
        newCount = oldCount + 1;
  
        newAverage =
          (oldRating * oldCount + value) / newCount;
      }
  
      const response = await axios.put(
        `https://6a2fc982a7f8866418d5125a.mockapi.io/products/${id}`,
        {
          ...product,
          rating: Number(newAverage.toFixed(1)),
          ratingCount: newCount,
        }
      );
  
      if (response.status === 200) {
        setProduct(response.data);
        setRating(value);
  
        localStorage.setItem(`rating-${id}`, value);
      }
    } catch (error) {
      console.error("Rating error:", error);
    }
  };

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);

      try {
        const response = await axios.get(
          `https://6a2fc982a7f8866418d5125a.mockapi.io/products/${id}`
        );

        setProduct(response.data);

        const allProducts = await axios.get(
          "https://6a2fc982a7f8866418d5125a.mockapi.io/products"
        );

        const similar = allProducts.data.filter(
          (item) =>
            item.id !== response.data.id &&
            item.category === response.data.category
        );

        setSimilarProducts(similar.slice(0, 6));
      } catch (error) {
        console.log(error);
        setProduct(null);
        setSimilarProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return <p className="text-center my-5">Загрузка...</p>;
  }

  if (!product) {
    return <p>Товар не найден</p>;
  }

  return (
    <div className="container-fluid">
      <Header />

      <h2 className="text-center fw-bold mb-5 pt-4">Product Details</h2>

      {/* Product Details */}
      <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
        <div className="row g-0">
          <div className="col-md-6 bg-light d-flex align-items-center justify-content-center p-4">
            <img
              src={product.image}
              alt={product.title}
              className="img-fluid rounded-3"
              style={{
                maxHeight: "450px",
                width: "100%",
                objectFit: "contain",
              }}
            />
          </div>

          <div className="col-md-6">
            <div className="card-body p-4 p-lg-5">
              <span className="badge bg-primary mb-3 px-3 py-2">
                {product.category}
              </span>

              <h2 className="fw-bold mb-3">{product.title}</h2>

              <h3 className="text-success fw-bold mb-4">{product.price} Som</h3>

              <hr />

              <h5 className="fw-bold mb-3">Product Information</h5>

              <p className="text-secondary lh-lg">{product.description}</p>

              {/* Product Rating */}
              <div className="mt-4 mb-4">
                <h5 className="fw-bold mb-3">Rate this product</h5>

                <div className="d-flex align-items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <i
                      key={star}
                      className={`bi ${
                        star <= rating ? "bi-star-fill" : "bi-star"
                      }`}
                      onClick={() => handleRating(star)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.2)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                      }}
                      style={{
                        fontSize: "32px",
                        color: star <= rating ? "#FFC107" : "#BDBDBD",
                        cursor: "pointer",
                        transition: "0.2s",
                      }}
                    ></i>
                  ))}
                </div>

                <p className="text-muted mt-2">
                  {rating === 0
                    ? "Please rate this product"
                    : `Your rating: ${rating} / 5 ⭐`}
                </p>
              </div>

              <div className="bg-light rounded-3 p-3 mb-4">
                <div className="d-flex justify-content-between">
                  <span className="text-muted">Weight:</span>
                  <strong>
                    {product.weight} {product.measurement}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <div className="mt-5 mb-5">
          <h3 className="fw-bold mb-4" style={{ color: "#0B1F3A" }}>
            <i className="bi bi-grid me-2"></i>
            Similar Products - {product.category}
          </h3>

          <div className="row g-4">
            {similarProducts.map((item) => (
              <div className="col-sm-6 col-md-4 col-lg-3" key={item.id}>
                <div
                  className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden"
                  style={{
                    cursor: "pointer",
                    transition: "0.3s",
                  }}
                  onClick={() => navigate(`/productDetails/${item.id}`)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-7px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <div
                    className="d-flex align-items-center justify-content-center p-3"
                    style={{ background: "#F8FAFD" }}
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{
                        height: "200px",
                        width: "100%",
                        objectFit: "contain",
                      }}
                    />
                  </div>

                  <div className="card-body d-flex flex-column">
                    <span
                      className="badge rounded-pill align-self-start mb-2"
                      style={{
                        background: "#E4EDF8",
                        color: "#174477",
                      }}
                    >
                      {item.category}
                    </span>

                    <h6 className="fw-bold">{item.title}</h6>

                    <p className="text-secondary small">{item.description}</p>

                    <div className="mt-auto">
                      <h6 className="fw-bold text-success">{item.price} Som</h6>

                      <button
                        className="btn btn-primary rounded-pill w-100 mt-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/productDetails/${item.id}`);
                        }}
                      >
                        <i className="bi bi-eye me-2"></i>
                        More Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProductDetails;
