import React from "react";

function AddToCart({ cartCount }) {
  return <span className="cart-info">Cart: {cartCount} {cartCount === 1 ? "product" : "products"}</span>;
}

export default AddToCart;
