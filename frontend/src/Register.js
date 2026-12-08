import React, { useState } from "react";
import { api } from "./api";
import Card from "./Card";
import Field from "./Field";

const empty = { fullName: "", email: "", phone: "", password: "", confirmPassword: "" };
const fields = [
  ["Full Name", "fullName", "text"],
  ["University Email", "email", "email", "example@std.cu.edu.eg"],
  ["Phone Number", "phone", "tel"],
  ["Password", "password", "password"],
  ["Confirm Password", "confirmPassword", "password", "Re-enter your password"],
];

export default function Register({ setPage }) {
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      if (form.password !== form.confirmPassword) throw new Error("Passwords do not match");
      await api("/register", "POST", form);
      setForm(empty);
      setMessage("Account created successfully! You can login now.");
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <Card title="Join UniTrade" subtitle="Campus Marketplace for Students" message={message}>
      <form onSubmit={submit}>
        {fields.map(([label, name, type, placeholder]) => (
          <Field key={name} {...{ label, name, type, placeholder, form, setForm }} />
        ))}
        <button type="submit" className="btn-primary">Create Account</button>
      </form>
      <footer className="auth-footer">
        <p>Already have an account? <button type="button" className="btn-link" onClick={() => setPage("login")}>Login here</button></p>
      </footer>
    </Card>
  );
}
