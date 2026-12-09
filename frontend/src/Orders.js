import React from "react";
import Card from "./Card";

// Which actions each side may take, per status (the server enforces the same rules).
const buyerActions = { pending: ["cancel"], accepted: ["cancel"] };
const sellerActions = { pending: ["accept", "reject"], accepted: ["complete"] };
const labels = { accept: "Accept", reject: "Reject", cancel: "Cancel", complete: "Mark as sold" };

function OrderRow({ order, role, onAction }) {
  const other = role === "buyer" ? order.seller : order.buyer;
  const actions = (role === "buyer" ? buyerActions : sellerActions)[order.status] || [];
  return (
    <div className="detail-row" style={{ flexWrap: "wrap", gap: 8 }}>
      <span>
        <strong>{order.itemTitle}</strong> — {order.price} EGP — <em>{order.status}</em>
        <br />
        {role === "buyer" ? "Seller" : "Buyer"}: {other.fullName}
        {other.phone && ` · ${other.phone} · ${other.email}`}
      </span>
      <span>
        {actions.map((a) => (
          <button key={a} className="btn-link" onClick={() => onAction(order.id, a)}>{labels[a]}</button>
        ))}
      </span>
    </div>
  );
}

function Section({ title, orders, role, onAction, empty }) {
  return (
    <>
      <h3>{title}</h3>
      {orders.length === 0 ? <p>{empty}</p> : orders.map((o) => <OrderRow key={o.id} {...{ order: o, role, onAction }} />)}
    </>
  );
}

export default function Orders({ orders, onAction }) {
  return (
    <Card title="Orders">
      <div className="profile-details">
        <Section title="My purchases" orders={orders.purchases} role="buyer" onAction={onAction} empty="You haven't bought anything yet." />
        <Section title="Sales requests" orders={orders.sales} role="seller" onAction={onAction} empty="Nobody has ordered your items yet." />
      </div>
    </Card>
  );
}
