export const categories = ["Textbooks", "Electronics", "Supplies"];

const TOKEN_KEY = "unitrade_token";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? sessionStorage.setItem(TOKEN_KEY, token) : sessionStorage.removeItem(TOKEN_KEY);

export async function api(path, method = "GET", body) {
  const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";
  const token = getToken();
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  // An expired/invalid token on a protected call logs the user out (App listens for this).
  if (res.status === 401 && token) window.dispatchEvent(new Event("unitrade:unauthorized"));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}
