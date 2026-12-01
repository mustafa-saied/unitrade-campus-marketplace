import React from "react";
import Card from "./Card";

export default function DeleteItem({ item, onConfirmDelete, onCancel }) {
  return (
    <Card title="Delete Item" subtitle={`Are you sure you want to delete "${item.title}"?`}>
      <div className="profile-actions">
        <button className="btn-primary" onClick={() => onConfirmDelete(item.id)}>Confirm Delete</button>
        <button className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </Card>
  );
}
