import React from "react";
import Card from "./Card";

export default function Cart({ cart, onRemove, onCheckout, setPage }) {
  const total = cart.reduce((sum, i) => sum + i.price, 0);

  return (
    <Card title="Your Cart">
      {cart.length === 0 ? (
        <p style={{ textAlign: "center" }}>Your cart is empty.</p>
      ) : (
        <div className="profile-details">
          {cart.map((i) => (
            <div key={i.id} className="detail-row">
              <span>{i.title} — {i.price} EGP</span>
              <button className="btn-link" onClick={() => onRemove(i.id)}>Remove</button>
            </div>
          ))}
          <div className="detail-row"><strong>Total</strong><strong>{total} EGP</strong></div>
        </div>
      )}
      <div className="profile-actions">
        {cart.length > 0 && <button className="btn-primary" onClick={onCheckout}>Place order</button>}
        <button className="btn-secondary" onClick={() => setPage("items")}>Continue shopping</button>
      </div>
    </Card>
  );
}
