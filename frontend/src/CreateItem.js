import React from "react";
import ItemForm from "./ItemForm";

const empty = { title: "", category: "Textbooks", price: "", description: "", image: "" };

function CreateItem({ onAddItem, setPage }) {
  return (
    <ItemForm
      title="Post New Item"
      initial={empty}
      submitLabel="Create Item"
      successMessage="Item created successfully!"
      resetOnSubmit
      onSubmit={(data) => onAddItem({ ...data, id: Date.now() })}
      onCancel={() => setPage("items")}
    />
  );
}

export default CreateItem;
