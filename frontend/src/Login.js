import React, { useState } from "react";
import { api, setToken } from "./api";
import Card from "./Card";
import Field from "./Field";

export default function Login({ setPage, setStudent }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const data = await api("/login", "POST", form);
      setToken(data.token);
      setStudent(data.user);
      setPage("home");
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <Card title="Welcome Back" subtitle="Login to your UniTrade account" message={message}>
      <form onSubmit={submit}>
        <Field label="University Email" name="email" type="email" form={form} setForm={setForm} />
        <Field label="Password" name="password" type="password" form={form} setForm={setForm} />
        <button type="submit" className="btn-primary">Login</button>
      </form>
      <footer className="auth-footer">
        <p>Don't have an account? <button type="button" className="btn-link" onClick={() => setPage("register")}>Register now</button></p>
      </footer>
    </Card>
  );
}
