import React from "react";

export default function ItemsList({ products, onSelectProduct }) {
  if (products.length === 0) return <p>No items available.</p>;

  return (
    <div className="products-grid">
      {products.map((p) => (
        <div key={p.id} className="product-card">
          <img src={p.image} alt={p.title} />
          <h3>{p.title}</h3>
          <p className="category-tag">{p.category}</p>
          <p className="price">{p.price} EGP</p>
          <button className="btn-primary" onClick={() => onSelectProduct(p)}>Show details</button>
        </div>
      ))}
    </div>
  );
}
