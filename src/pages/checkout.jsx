
import { useState, useEffect } from "react";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import Header from "../components/header";
import Footer from "../components/footer";

// Настройка иконки Leaflet
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Бишкек
const BISHKEK = [42.8746, 74.5698];

// Пункты выдачи заказов в Бишкеке
// Координаты здесь демонстрационные.
// Замени их на реальные координаты своих пунктов.

// Тарифы
const DELIVERY_PRICE_PER_KG = 50;
const SERVICE_FEE_PERCENT = 10;

// Обработка клика по карте
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });

  return null;
}

function Checkout() {
  // Загрузка корзины
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");

  const [markerLat, setMarkerLat] = useState(BISHKEK[0]);
  const [markerLng, setMarkerLng] = useState(BISHKEK[1]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Способ получения
  const [deliveryMethod, setDeliveryMethod] = useState("pickup");

  // Пункты выдачи из MockAPI
  const [pickupPoints, setPickupPoints] = useState([]);

  // Загрузка пунктов
  const [pickupLoading, setPickupLoading] = useState(false);

  // Ошибка загрузки
  const [pickupError, setPickupError] = useState("");

  // Выбранный пункт выдачи
  const [selectedPickupId, setSelectedPickupId] = useState("1");

  // Получение выбранного пункта
  const selectedPickup = pickupPoints.find(
    (point) => String(point.id) === String(selectedPickupId)
  );

  // Получение пунктов выдачи из MockAPI
  useEffect(() => {
    const getPickupPoints = async () => {
      try {
        setPickupLoading(true);
        setPickupError("");

        const response = await axios.get(
          "https://6953a084a319a928023c1129.mockapi.io/pickupPoints"
        );

        setPickupPoints(response.data);

        // Выбираем первый открытый пункт
        const firstOpenPoint = response.data.find(
          (point) => point.status === "Открыт"
        );

        if (firstOpenPoint) {
          setSelectedPickupId(String(firstOpenPoint.id));
        }
      } catch (error) {
        console.error("Ошибка загрузки пунктов:", error);

        setPickupError("Не удалось загрузить пункты выдачи.");
      } finally {
        setPickupLoading(false);
      }
    };

    getPickupPoints();
  }, []);

  //   // Способ получения
  //   const [deliveryMethod, setDeliveryMethod] = useState("pickup");

  //   // Выбранный пункт выдачи
  //   const [selectedPickupId, setSelectedPickupId] = useState(1);

  //   // Получение выбранного пункта
  //   const selectedPickup = PICKUP_POINTS.find(
  //     (point) => point.id === Number(selectedPickupId)
  //   );

  // Форматирование денег
  const formatPrice = (price) =>
    Number(price).toLocaleString("ru-RU", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // Сумма товаров
  const subtotal = cart.reduce((total, product) => {
    const price = Number(product.price) || 0;
    const count = Number(product.count) || 1;

    return total + price * count;
  }, 0);

  console.log("Корзина:", cart);

  cart.forEach((product) => {
    console.log({
      name: product.title,
      weight: product.weight,
      measurement: product.measurement,
      count: product.count,
    });
  });

  console.log("ТОВАРЫ В КОРЗИНЕ:");

  cart.forEach((product) => {
    console.log({
      title: product.title,
      weight: product.weight,
      measurement: product.measurement,
      count: product.count,
      weightType: typeof product.weight,
    });
  });

  // Автоматический расчёт веса в килограммах

  const orderWeight = cart.reduce((total, product) => {
    const productWeight = parseFloat(product.weight) || 0;
    const count = Number(product.count) || 1;

    const measurement = String(product.measurement || "")
      .toLowerCase()
      .trim();

    let weightInKg = 0;

    // Граммы
    if (
      [
        "г",
        "гр",
        "грамм",
        "грамма",
        "граммов",
        "граммы",
        "g",
        "gram",
        "grams",
      ].includes(measurement)
    ) {
      weightInKg = productWeight / 1000;
    }

    // Килограммы
    else if (
      [
        "кг",
        "кг.",
        "килограмм",
        "килограмма",
        "килограммов",
        "kg",
        "kgs",
        "kilogram",
        "kilograms",
      ].includes(measurement)
    ) {
      weightInKg = productWeight;
    }

    return total + weightInKg * count;
  }, 0);

  // Округление веса для отображения
  const roundedWeight = Number(orderWeight.toFixed(3));

  // Стоимость доставки
  const deliveryPrice =
    deliveryMethod === "courier" ? orderWeight * DELIVERY_PRICE_PER_KG : 0;

  // Комиссия
  const serviceFee = subtotal * (SERVICE_FEE_PERCENT / 100);

  // Общая сумма
  const totalAmount = subtotal + serviceFee + deliveryPrice;

  // Выбор адреса на карте
  const handleMapClick = (latlng) => {
    setMarkerLat(latlng.lat);
    setMarkerLng(latlng.lng);
  };

  // Удаление товара
  const removeProduct = (id) => {
    const updatedCart = cart.filter((product) => product.id !== id);

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  };

  // Оформление заказа

  const addToCart = async () => {
    setMessage("");

    if (cart.length === 0) {
      setMessage("Корзина пуста!");
      return;
    }

    if (!customerName.trim()) {
      setMessage("Введите имя!");
      return;
    }

    if (!customerPhone.trim()) {
      setMessage("Введите номер телефона!");
      return;
    }

    // Проверка адреса только для курьера
    if (deliveryMethod === "courier" && !address.trim()) {
      setMessage("Введите адрес доставки!");
      return;
    }

    // Проверка пункта выдачи
    if (deliveryMethod === "pickup" && !selectedPickup) {
      setMessage("Выберите пункт выдачи!");
      return;
    }

    if (orderWeight <= 0) {
      setMessage(
        "Вес товаров не определён. Проверьте вес и единицы измерения товаров!"
      );
      return;
    }

    // Формирование заказа
    const cartItem = {
      customerName: customerName.trim(),

      customerPhone: customerPhone.trim(),

      items: cart,

      deliveryMethod: deliveryMethod,

      // Адрес автоматически выбирается по способу получения
      address:
        deliveryMethod === "courier" ? address.trim() : selectedPickup.address,

      // Информация о пункте выдачи
      pickupPoint: deliveryMethod === "pickup" ? selectedPickup : null,

      // Вес заказа
      weight: roundedWeight,

      // Координаты
      lat:
        deliveryMethod === "courier" ? markerLat : Number(selectedPickup.lat),

      long:
        deliveryMethod === "courier" ? markerLng : Number(selectedPickup.long),

      subtotal: Number(subtotal.toFixed(2)),

      deliveryPrice: Number(deliveryPrice.toFixed(2)),

      serviceFee: Number(serviceFee.toFixed(2)),

      serviceFeePercent: SERVICE_FEE_PERCENT,

      totalAmount: Number(totalAmount.toFixed(2)),

      status: "pending",

      createdAt: new Date().toISOString(),
    };

    console.log("Отправляем заказ:", cartItem);

    try {
      setLoading(true);

      const response = await axios.post(
        "https://6a2fc982a7f8866418d5125a.mockapi.io/orders",
        cartItem
      );

      if (response.status === 201) {
        setMessage("Заказ успешно оформлен!");

        // Очистка корзины
        localStorage.removeItem("cart");
        setCart([]);

        // Очистка формы
        setCustomerName("");
        setCustomerPhone("");
        setAddress("");
      }
    } catch (error) {
      console.error("Order error:", error);

      setMessage("Ошибка оформления заказа. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid">
      <Header />
      <h1 className="text-center fw-bold mb-5 mt-3">🛒 Оформление заказа</h1>

      <div className="row g-4">
        {/* Левая колонка */}
        <div className="col-lg-8">
          {/* Корзина */}
          <div className="card shadow border-0 rounded-4 mb-4">
            <div className="card-body">
              <h4 className="fw-bold mb-4">🛒 Моя корзина ({cart.length})</h4>

              {cart.length === 0 ? (
                <div className="text-center py-4 text-muted">
                  <h5>Корзина пуста</h5>

                  <a href="/products" className="btn btn-success mt-3">
                    Вернуться к товарам
                  </a>
                </div>
              ) : (
                cart.map((product) => {
                  const price = Number(product.price) || 0;
                  const count = Number(product.count) || 1;

                  return (
                    <div
                      key={product.id}
                      className="card border-0 shadow-sm mb-3"
                    >
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <h5 className="fw-bold">
                              {product.title ||
                                product.name ||
                                product.description}
                            </h5>

                            <p className="text-muted mb-1">
                              Цена: {formatPrice(price)} сом
                            </p>

                            <p className="mb-1">Количество: {count}</p>

                            <p className="text-secondary mb-0">
                              Вес: {product.weight} {product.measurement}
                            </p>
                          </div>

                          <div className="text-end">
                            <h5 className="text-success fw-bold">
                              {formatPrice(price * count)} сом
                            </h5>

                            <button
                              className="btn btn-outline-danger btn-sm mt-2"
                              onClick={() => removeProduct(product.id)}
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Способ получения */}
                      <div className="mb-4">
                        <label className="form-label fw-bold">
                          Способ получения
                        </label>

                        <div className="btn-group w-100">
                          <button
                            type="button"
                            className={`btn ${
                              deliveryMethod === "courier"
                                ? "btn-primary"
                                : "btn-outline-primary"
                            }`}
                            onClick={() => setDeliveryMethod("courier")}
                          >
                            🚴 Курьером
                          </button>

                          <button
                            type="button"
                            className={`btn ${
                              deliveryMethod === "pickup"
                                ? "btn-primary"
                                : "btn-outline-primary"
                            }`}
                            onClick={() => setDeliveryMethod("pickup")}
                          >
                            📦 Пункт выдачи
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Карта */}
          <div className="card shadow border-0 rounded-4 mb-4">
            <div className="card-body">
              <h4 className="fw-bold mb-2">
                {deliveryMethod === "courier"
                  ? "🚴 Выберите место доставки"
                  : "📦 Пункты выдачи на карте"}
              </h4>

              <p className="text-muted">
                {deliveryMethod === "courier"
                  ? "Нажмите на карту, чтобы выбрать место доставки курьером."
                  : "Нажмите на маркер пункта выдачи или выберите его в списке справа."}
              </p>

              <MapContainer
                center={BISHKEK}
                zoom={13}
                style={{
                  height: "450px",
                  width: "100%",
                  borderRadius: "12px",
                }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap"
                />

                {/* РЕЖИМ КУРЬЕРА */}
                {deliveryMethod === "courier" && (
                  <>
                    <MapClickHandler
                      onMapClick={(latlng) => {
                        setMarkerLat(latlng.lat);
                        setMarkerLng(latlng.lng);
                      }}
                    />

                    <Marker position={[markerLat, markerLng]} />
                  </>
                )}

                {/* РЕЖИМ ПУНКТА ВЫДАЧИ */}
                {deliveryMethod === "pickup" && (
                  <>
                    {pickupPoints.map((point) => (
                      <Marker
                        key={point.id}
                        position={[Number(point.lat), Number(point.long)]}
                        eventHandlers={{
                          click: () => {
                            if (point.status === "Открыт") {
                              setSelectedPickupId(String(point.id));
                            }
                          },
                        }}
                      />
                    ))}
                  </>
                )}
              </MapContainer>

              {/* Информация о курьере */}
              {deliveryMethod === "courier" && (
                <div className="alert alert-info mt-3 mb-0">
                  <strong>Выбранное место доставки</strong>

                  <p className="mb-0">Широта: {markerLat.toFixed(6)}</p>

                  <p className="mb-0">Долгота: {markerLng.toFixed(6)}</p>
                </div>
              )}

              {/* Информация о пункте выдачи */}
              {deliveryMethod === "pickup" && selectedPickup && (
                <div className="mt-3">
                  <h5 className="fw-bold mb-3">📍 Выберите пункт выдачи</h5>

                  {pickupPoints.map((point) => (
                    <div
                      key={point.id}
                      className={`card mb-2 ${
                        String(selectedPickupId) === String(point.id)
                          ? "border-primary bg-light"
                          : "border"
                      }`}
                      style={{
                        cursor: "pointer",
                      }}
                      onClick={() => {
                        if (point.status === "Открыт") {
                          setSelectedPickupId(String(point.id));
                        }
                      }}
                    >
                      <div className="card-body py-3">
                        <div className="d-flex justify-content-between">
                          <strong className="text-primary">
                            📍 {point.name}
                          </strong>

                          {String(selectedPickupId) === String(point.id) && (
                            <span className="text-success">✓ Выбран</span>
                          )}
                        </div>

                        <p className="text-muted mb-1">
                          Адрес: {point.address}
                        </p>

                        <p className="text-muted mb-1">
                          🕒 График: {point.schedule}
                        </p>

                        <p className="text-muted mb-1">☎ Тел: {point.phone}</p>

                        <p className="mb-0">
                          Статус:{" "}
                          <span
                            className={
                              point.status === "Открыт"
                                ? "text-success"
                                : "text-danger"
                            }
                          >
                            {point.status}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Правая колонка */}
        <div className="col-lg-4">
          <div className="card shadow-lg border-0 rounded-4">
            <div className="card-header bg-primary text-white rounded-top-4">
              <h4 className="mb-0">Order Summary</h4>
            </div>

            <div className="card-body">
              {/* Способ получения */}
              {/* <div className="mb-4">
                <label className="form-label fw-bold">Способ получения</label>

                <div className="btn-group w-100">
                  <button
                    type="button"
                    className={`btn ${
                      deliveryMethod === "courier"
                        ? "btn-primary"
                        : "btn-outline-primary"
                    }`}
                    onClick={() => setDeliveryMethod("courier")}
                  >
                    🚴 Курьером
                  </button>

                  <button
                    type="button"
                    className={`btn ${
                      deliveryMethod === "pickup"
                        ? "btn-primary"
                        : "btn-outline-primary"
                    }`}
                    onClick={() => setDeliveryMethod("pickup")}
                  >
                    📦 Пункт выдачи
                  </button>
                </div>
              </div> */}

              {/* Способ получения */}
              <div className="mb-4">
                <label className="form-label fw-bold">Способ получения</label>

                <div className="btn-group w-100">
                  <button
                    type="button"
                    className={`btn ${
                      deliveryMethod === "courier"
                        ? "btn-primary"
                        : "btn-outline-primary"
                    }`}
                    onClick={() => setDeliveryMethod("courier")}
                  >
                    🚴 Курьером
                  </button>

                  <button
                    type="button"
                    className={`btn ${
                      deliveryMethod === "pickup"
                        ? "btn-primary"
                        : "btn-outline-primary"
                    }`}
                    onClick={() => setDeliveryMethod("pickup")}
                  >
                    📦 Пункт выдачи
                  </button>
                </div>
              </div>

              {/* Расчёты */}
              <div className="d-flex justify-content-between mb-3">
                <span>Товары:</span>
                <strong>{formatPrice(subtotal)} сом</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span>Общий вес:</span>
                <strong>{roundedWeight} кг</strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span>Доставка:</span>

                <strong className={deliveryPrice === 0 ? "text-success" : ""}>
                  {deliveryMethod === "pickup"
                    ? "Бесплатно"
                    : `${formatPrice(deliveryPrice)} сом`}
                </strong>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <span>Комиссия (10%):</span>
                <strong className="text-danger">
                  {formatPrice(serviceFee)} сом
                </strong>
              </div>

              <hr />

              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="fw-bold">Итого:</h5>

                <h4 className="text-success fw-bold">
                  {formatPrice(totalAmount)} сом
                </h4>
              </div>

              {/* Имя */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Имя клиента</label>

                <input
                  type="text"
                  className="form-control rounded-3"
                  placeholder="Введите имя"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              {/* Телефон */}
              <div className="mb-3">
                <label className="form-label fw-semibold">Телефон</label>

                <input
                  type="tel"
                  className="form-control rounded-3"
                  placeholder="+996..."
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              {/* Адрес */}
              {/* Адрес */}
              {deliveryMethod === "courier" ? (
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Адрес доставки
                  </label>

                  <textarea
                    rows="3"
                    className="form-control rounded-3"
                    placeholder="Введите адрес доставки"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              ) : (
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Пункт выдачи заказа
                  </label>

                  <select
                    className="form-select rounded-3"
                    value={selectedPickupId}
                    onChange={(e) => setSelectedPickupId(e.target.value)}
                  >
                    <option value="">Выберите пункт выдачи</option>

                    {pickupPoints
                      .filter((point) => point.status === "Открыт")
                      .map((point) => (
                        <option key={point.id} value={String(point.id)}>
                          {point.name} — {point.address}
                        </option>
                      ))}
                  </select>

                  {selectedPickup && (
                    <div className="card bg-light border-0 mt-2">
                      <div className="card-body">
                        <strong className="text-primary">
                          📍 {selectedPickup.name}
                        </strong>

                        <p className="text-muted mb-1">
                          Адрес: {selectedPickup.address}
                        </p>

                        <p className="text-muted mb-1">
                          🕒 {selectedPickup.schedule}
                        </p>

                        <p className="text-muted mb-0">
                          ☎ {selectedPickup.phone}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Автоматический вес */}
              <div className="mb-3">
                <label className="form-label fw-semibold">
                  Общий вес заказа
                </label>

                <input
                  type="text"
                  className="form-control rounded-3"
                  value={`${roundedWeight} кг`}
                  readOnly
                />

                <small className="text-muted">
                  Вес рассчитывается автоматически из корзины. Доставка: 50 сом
                  за 1 кг.
                </small>
              </div>

              {/* Сообщение */}
              {message && (
                <div
                  className={`alert ${
                    message.includes("успешно")
                      ? "alert-success"
                      : "alert-danger"
                  }`}
                >
                  {message}
                </div>
              )}

              {/* Кнопки */}
              <div className="d-grid gap-3">
                <button
                  className="btn btn-success btn-lg"
                  onClick={addToCart}
                  disabled={loading || cart.length === 0}
                >
                  {loading ? "Оформление..." : "Place Order"}
                </button>

                <a href="/orders" className="btn btn-outline-primary btn-lg">
                  View Orders
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    <Footer/>
    </div>
  );
}

export default Checkout;