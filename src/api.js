const BASE_URL = import.meta.env.VITE_API_URL;

const API_URL = `${BASE_URL}/api/products`;
const CATEGORIES_URL = `${BASE_URL}/api/categories`;
const USERS_URL = `${BASE_URL}/api/users`;

export const fetchProducts = async (
  search = "",
  sortBy = "",
  categoryId = "",
  page = 1,
  limit = 9,
) => {
  let url = API_URL;
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (sortBy) params.append("sort_by", sortBy);
  if (categoryId) params.append("category_id", categoryId);
  params.append("page", page);
  params.append("limit", limit);

  const queryString = params.toString();
  if (queryString) {
    url += `?${queryString}`;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }
  return response.json();
};

export const fetchCategories = async () => {
  const response = await fetch(CATEGORIES_URL);
  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }
  return response.json();
};

const getAuthHeaders = () => {
  const token = localStorage.getItem("access_token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
};

const parseResponseError = async (response) => {
  try {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = await response.json();
      if (body?.detail) {
        if (Array.isArray(body.detail)) {
          return body.detail
            .map((item) => {
              if (typeof item === "string") return item;
              if (item?.msg) return item.msg;
              return JSON.stringify(item);
            })
            .join(" ");
        }
        return body.detail;
      }
      if (body?.message) {
        return body.message;
      }
      return JSON.stringify(body);
    }
    const text = await response.text();
    return text || `${response.status} ${response.statusText}`;
  } catch (_) {
    return `${response.status} ${response.statusText}`;
  }
};

export const registerUser = async (user) => {
  try {
    const response = await fetch(`${USERS_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });
    if (!response.ok) {
      const message = await parseResponseError(response);
      throw new Error(message || "Registration failed");
    }
    return response.json();
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(`Failed to register`);
    }
    throw err;
  }
};

export const loginUser = async (creds) => {
  try {
    const response = await fetch(`${USERS_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creds),
    });
    if (!response.ok) {
      const message = await parseResponseError(response);
      throw new Error(message || "Login failed");
    }
    return response.json();
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(`Network error: Could not reach backend at ${USERS_URL}`);
    }
    throw err;
  }
};

export const createProduct = async (product) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(product),
  });
  if (!response.ok) {
    throw new Error("Failed to create product");
  }
  return response.json();
};

export const updateProduct = async (id, product) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(product),
  });
  if (!response.ok) {
    throw new Error("Failed to update product");
  }
  return response.json();
};

export const deleteProduct = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error("Failed to delete product");
  }
  return response.json();
};
