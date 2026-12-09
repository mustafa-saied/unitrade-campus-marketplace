import React from "react";
import Reviews from "./Reviews";

export default function SingleItem({ product, goBack, addToCart, inCart, isOwner, onEdit, onDelete, onAddReview }) {
  return (
    <div className="product-details">
      <button className="btn-back" onClick={goBack}>← Go back</button>

      <div className="details-card">
        <img src={product.image} alt={product.title} />
        <div className="details-info">
          <h2>{product.title}</h2>
          <p className="price">Price: {product.price} EGP</p>
          <p><strong>Category:</strong> {product.category}</p>
          <p><strong>Seller:</strong> {product.seller}</p>
          <p><strong>Status:</strong> {product.status}</p>
          <p><strong>Details:</strong> {product.description}</p>

          {!isOwner && (
            <div className="profile-actions">
              <button className="btn-primary" onClick={() => addToCart(product)} disabled={inCart || product.status !== "available"}>
                {product.status !== "available" ? "Not available" : inCart ? "In cart" : "Add to cart"}
              </button>
            </div>
          )}

          {isOwner && product.status === "available" && (
            <div className="profile-actions">
              <button className="btn-secondary" onClick={onEdit}>Edit</button>
              <button className="btn-secondary" onClick={onDelete}>Delete</button>
            </div>
          )}
        </div>
      </div>

      <Reviews productReviews={product.reviews} onSend={(text) => onAddReview(product.id, text)} />
    </div>
  );
}
