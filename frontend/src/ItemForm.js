import React, { useState } from "react";
import { categories } from "./api";
import Card from "./Card";
import Field from "./Field";

export default function ItemForm({ title, initial, submitLabel, successMessage, resetOnSubmit, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState("");

  const pickImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, image: reader.result }));
    reader.readAsDataURL(file);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.image) return setMessage("Please upload an image");
    onSubmit({ ...form, price: Number(form.price) });
    setMessage(successMessage);
    if (resetOnSubmit) setForm(initial);
  };

  return (
    <Card title={title} message={message}>
      <form onSubmit={submit}>
        <Field label="Title" name="title" placeholder="Enter item title" form={form} setForm={setForm} />
        <Field label="Category" name="category" as="select" form={form} setForm={setForm}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </Field>
        <Field label="Price (EGP)" name="price" type="number" min="0" placeholder="Enter price" form={form} setForm={setForm} />
        <Field label="Description" name="description" as="textarea" placeholder="Enter item description" form={form} setForm={setForm} />

        <div className="form-group">
          <label>Upload Image</label>
          <input type="file" accept="image/*" onChange={pickImage} required={!form.image} />
          {form.image && <img src={form.image} alt="Preview" className="preview-image" />}
        </div>

        <div className="profile-actions">
          <button type="submit" className="btn-primary">{submitLabel}</button>
          <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </Card>
  );
}
