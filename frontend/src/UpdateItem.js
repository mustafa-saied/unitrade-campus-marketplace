import React from "react";
import ItemForm from "./ItemForm";

function UpdateItem({ currentItem, onUpdateItem, setPage }) {
  const { title, category, price, description, image } = currentItem;
  return (
    <ItemForm
      title="Update Item"
      initial={{ title, category, price, description, image }}
      submitLabel="Update Item"
      successMessage="Item updated successfully!"
      onSubmit={(data) => onUpdateItem({ ...currentItem, ...data })}
      onCancel={() => setPage("items")}
    />
  );
}

export default UpdateItem;
