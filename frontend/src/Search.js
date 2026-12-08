import React from "react";
import { categories } from "./api";

export default function Search({ searchTerm, setSearchTerm, category, setCategory, onSearch }) {
  return (
    <form className="search-section" onSubmit={(e) => { e.preventDefault(); onSearch(); }}>
      <input className="search-input" placeholder="Search for product..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      <select className="filter-select" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option>All</option>
        {categories.map((c) => <option key={c}>{c}</option>)}
      </select>
      <button type="submit" className="btn-primary">Search</button>
    </form>
  );
}
