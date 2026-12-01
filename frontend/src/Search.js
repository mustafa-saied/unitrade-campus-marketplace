import React from "react";
import { categories } from "./api";

export default function Search({ searchTerm, setSearchTerm, category, setCategory }) {
  return (
    <div className="search-section">
      <input className="search-input" placeholder="Search for product..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
    </div>
  );
}
