import React, { useState } from "react";

export default function Reviews({ productReviews, onSend }) {
  const [text, setText] = useState("");

  const send = () => {
    if (text.trim()) {
      onSend(text.trim());
      setText("");
    }
  };

  return (
    <div className="reviews-section">
      <h3>Reviews</h3>
      {productReviews.length === 0 && <p>No reviews yet.</p>}
      {productReviews.map((r) => (
        <div key={r.id} className="review-card"><strong>{r.user}:</strong> {r.comment}</div>
      ))}
      <div className="add-review">
        <input placeholder="Write a review..." value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary" onClick={send}>Send</button>
      </div>
    </div>
  );
}
