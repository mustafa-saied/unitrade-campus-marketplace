import React from "react";

export default function Field({ label, name, form, setForm, as: Tag = "input", placeholder = "Enter your " + label.toLowerCase(), ...props }) {
  return (
    <div className="form-group">
      <label>{label}</label>
      <Tag
        name={name}
        placeholder={placeholder}
        {...props}
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        required
      />
    </div>
  );
}
