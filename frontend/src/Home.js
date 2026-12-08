import React from "react";
import Card from "./Card";

export default function Home({ setPage, student }) {
  return (
    <Card
      title="UniTrade Campus Marketplace"
      subtitle={`Welcome, ${student.fullName}! Buy, sell, and exchange textbooks, electronics, and study supplies.`}
    >
      <div className="profile-actions">
        <button className="btn-primary" onClick={() => setPage("items")}>Browse Items</button>
        <button className="btn-secondary" onClick={() => setPage("create")}>Post New Item</button>
      </div>
    </Card>
  );
}
