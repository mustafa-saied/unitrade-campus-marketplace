import React from "react";

export default function Card({ title, subtitle, message, children }) {
  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <header className="auth-header">
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </header>
        <div className="message-box">{message}</div>
        {children}
      </div>
    </div>
  );
}
