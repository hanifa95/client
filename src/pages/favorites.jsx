import { useEffect, useState } from "react";
import Header from "../components/header";
import Footer from "../components/footer";


function Favorites() {
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("favorites")) || [];
    setFavorites(data);
  }, []);

  const removeFavorite = (id) => {
    const updated = favorites.filter((item) => item.id !== id);

    setFavorites(updated);
    localStorage.setItem("favorites", JSON.stringify(updated));
  };

  return (
    <div className="container-fluid">
      <Header/>
    
     

        <div className="col-12">
        <h1 className="mb-4 text-danger text-center p-4">❤️ Favorite Products</h1>
        </div>
   
     

      {favorites.length === 0 ? (
        <h3>No favorite products</h3>
      ) : (
        <div className="row">
          {favorites.map((product) => (
            <div className="col-md-4 mb-4 ms-5" key={product.id}>
              <div className="card h-100 shadow">
                <img
                  src={product.image}
                  className="card-img-top p-3"
                  style={{
                    height: "250px",
                    objectFit: "contain",
                  }}
                  alt={product.name}
                />

                <div className="card-body">
                  <h5>{product.title}</h5>
                  <p>{product.description}</p>

                  <h4 className="text-success">{product.price}</h4>

                  <button
                    className="btn btn-danger"
                    onClick={() => removeFavorite(product.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
   <Footer/>
    </div>
  );
}

export default Favorites;
