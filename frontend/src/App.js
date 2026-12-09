import React, { useState, useEffect } from "react";
import "./App.css";
import { api, getToken, setToken } from "./api";
import Login from "./Login";
import Register from "./Register";
import Profile from "./Profile";
import Home from "./Home";
import Search from "./Search";
import ItemsList from "./ItemsList";
import SingleItem from "./SingleItem";
import ItemForm from "./ItemForm";
import DeleteItem from "./DeleteItem";
import Cart from "./Cart";
import Orders from "./Orders";

const emptyItem = { title: "", category: "Textbooks", price: "", description: "", image: "" };

const restorablePages = ["home", "items", "create", "cart", "orders", "profile"];

const loadSavedStudent = () => {
  try {
    return getToken() ? JSON.parse(sessionStorage.getItem("unitrade_student")) : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [student, setStudent] = useState(loadSavedStudent);
  const [page, setPage] = useState(() => {
    if (!loadSavedStudent()) return "login";
    const savedPage = sessionStorage.getItem("unitrade_page");
    return restorablePages.includes(savedPage) ? savedPage : "home";
  });
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState({ purchases: [], sales: [] });
  const [selected, setSelected] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const id = student?._id;

  const loadItems = () => {
    const query = new URLSearchParams({ search: searchTerm.trim(), category });
    setLoading(true);
    setLoadError("");
    return api("/items?" + query)
      .then((d) => setItems(d.items))
      .catch((e) => setLoadError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (student) sessionStorage.setItem("unitrade_student", JSON.stringify(student));
    else sessionStorage.removeItem("unitrade_student");
  }, [student]);

  useEffect(() => {
    if (student) sessionStorage.setItem("unitrade_page", page);
  }, [page, student]);

  useEffect(() => {
    const expire = () => {
      setToken(null);
      setStudent(null);
      setCart([]);
      setPage("login");
    };
    window.addEventListener("unitrade:unauthorized", expire);
    return () => window.removeEventListener("unitrade:unauthorized", expire);
  }, []);

  useEffect(() => {
    if (!id) return;
    api("/cart").then((d) => setCart(d.cart)).catch(() => {});
    api("/orders").then(setOrders).catch(() => {});
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!student) {
    return page === "register"
      ? <Register setPage={setPage} />
      : <Login setPage={setPage} setStudent={setStudent} />;
  }

  const act = async (fn) => {
    try {
      await fn();
    } catch (e) {
      alert(e.message);
    }
  };

  const saveItem = (item) => {
    setItems((prev) => prev.map((i) => (i.id === item.id ? item : i)));
    setSelected(item);
  };

  const addItem = (item) =>
    act(async () => {
      const d = await api("/items", "POST", item);
      setItems((prev) => [d.item, ...prev]);
    });

  const updateItem = (item) =>
    act(async () => {
      const { item: saved } = await api("/items/" + item.id, "PUT", item);
      saveItem(saved);
      const { title, price, category } = saved;
      setCart((prev) => prev.map((c) => (c.id === saved.id ? { ...c, title, price, category } : c)));
    });

  const deleteItem = (itemId) =>
    act(async () => {
      await api(`/items/${itemId}`, "DELETE");
      setItems((prev) => prev.filter((i) => i.id !== itemId));
      setCart((prev) => prev.filter((i) => i.id !== itemId));
      setSelected(null);
      setPage("items");
    });

  const addReview = (itemId, comment) =>
    act(async () => {
      const d = await api(`/items/${itemId}/reviews`, "POST", { comment });
      saveItem(d.item);
    });

  const addToCart = (item) =>
    act(async () => {
      const d = await api("/cart", "POST", { itemId: item.id });
      setCart(d.cart);
    });

  const removeFromCart = (itemId) =>
    act(async () => {
      const d = await api(`/cart/${itemId}`, "DELETE");
      setCart(d.cart);
    });

  const loadOrders = () => api("/orders").then(setOrders);

  const checkout = () =>
    act(async () => {
      const d = await api("/orders", "POST");
      setCart([]);
      if (d.skipped.length) alert("These items were no longer available: " + d.skipped.join(", "));
      await loadOrders();
      loadItems();
      setPage("orders");
    });

  const orderAction = (orderId, action) =>
    act(async () => {
      await api(`/orders/${orderId}/status`, "PATCH", { action });
      await loadOrders();
      loadItems();
    });

  const logout = () => {
    setToken(null);
    setStudent(null);
    setCart([]);
    setPage("login");
  };

  const pages = {
    home: <Home setPage={setPage} student={student} />,
    profile: <Profile student={student} setStudent={setStudent} onLogout={logout} />,
    items: (
      <div className="page-container">
        <h2>Browse Items</h2>
        <Search {...{ searchTerm, setSearchTerm, category, setCategory }} onSearch={loadItems} />
        {loading ? (
          <p>Loading items...</p>
        ) : loadError ? (
          <p>Could not load items: {loadError}</p>
        ) : (
          <ItemsList
            products={items}
            onSelectProduct={(item) => {
              setSelected(item);
              setPage("details");
            }}
          />
        )}
      </div>
    ),
    details: selected && (
      <div className="page-container">
        <SingleItem
          product={selected}
          goBack={() => setPage("items")}
          addToCart={addToCart}
          inCart={cart.some((c) => c.id === selected.id)}
          isOwner={selected.sellerId === id}
          onEdit={() => setPage("update")}
          onDelete={() => setPage("delete")}
          onAddReview={addReview}
        />
      </div>
    ),
    create: (
      <ItemForm
        key="create"
        title="Post New Item"
        initial={emptyItem}
        submitLabel="Create Item"
        successMessage="Item created successfully!"
        resetOnSubmit
        onSubmit={addItem}
        onCancel={() => setPage("items")}
      />
    ),
    update: selected && (
      <ItemForm
        key="update"
        title="Update Item"
        initial={selected}
        submitLabel="Update Item"
        successMessage="Item updated successfully!"
        onSubmit={updateItem}
        onCancel={() => setPage("details")}
      />
    ),
    delete: selected && (
      <DeleteItem item={selected} onConfirmDelete={deleteItem} onCancel={() => setPage("details")} />
    ),
    cart: <Cart cart={cart} onRemove={removeFromCart} onCheckout={checkout} setPage={setPage} />,
    orders: <Orders orders={orders} onAction={orderAction} />,
  };

  const nav = [["home", "Home"], ["items", "Browse"], ["create", "Sell"], ["cart", `Cart (${cart.length})`], ["orders", "Orders"], ["profile", "Profile"]];

  return (
    <div className="App">
      <nav className="navbar">
        <strong className="logo" onClick={() => setPage("home")}>UniTrade</strong>
        <div className="nav-links">
          {nav.map(([p, label]) => <button key={p} onClick={() => { setPage(p); if (p === "items") loadItems(); if (p === "orders") act(loadOrders); }}>{label}</button>)}
          <button onClick={logout}>Logout</button>
        </div>
      </nav>
      {pages[page]}
    </div>
  );
}