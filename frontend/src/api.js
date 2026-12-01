export const categories = ["Textbooks", "Electronics", "Supplies"];

export async function api(path, method = "GET", body) {
  const res = await fetch("http://localhost:5000/api" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}
