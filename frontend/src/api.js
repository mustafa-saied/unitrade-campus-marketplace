export const categories = ["Textbooks", "Electronics", "Supplies"];

export async function api(path, method = "GET", body) {
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const res = await fetch(API_URL + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}
