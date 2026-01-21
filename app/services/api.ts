import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://10.125.46.234:8000"; // ✅ YOUR WIFI IP (wlp3s0)

// ----------------------
// INTERNAL AUTH FETCH
// ----------------------

async function authFetch(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = await AsyncStorage.getItem("token");

  if (!token) {
    throw new Error("Please login to continue.");
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.detail || "Request failed");
  }

  return data;
}

// ----------------------
// AUTH APIS
// ----------------------

export async function signup(
  name: string,
  email: string,
  password: string
) {
  console.log("Signup called with backend:", { name, email });

  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      password,
    }),
  });

  const data = await res.json();
  console.log("Signup response:", data);

  if (!res.ok) {
    throw new Error(data.detail || "Signup failed");
  }

  return data;
}

export async function login(email: string, password: string) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.detail || "Login failed");
  }

  // 🔐 Store JWT
  await AsyncStorage.setItem("token", data.access_token);

  return data;
}

export async function logout() {
  await AsyncStorage.removeItem("token");
}

export async function getToken() {
  return AsyncStorage.getItem("token");
}

// ----------------------
// USER APIs (NEW)
// ----------------------

/**
 * Minimal auth check
 * GET /me
 */
export async function getMe() {
  return authFetch("/me");
}

/**
 * Full user profile
 * GET /me/details
 */
export async function getUserDetails() {
  return authFetch("/me/details");
}

export async function getProfile() {
  const token = await AsyncStorage.getItem("token");

  const res = await fetch(`${BASE_URL}/me/details`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.detail || "Failed to fetch profile");
  }

  return data;
}

export async function updateProfile(name: string, email: string) {
  const token = await AsyncStorage.getItem("token");

  const res = await fetch(`${BASE_URL}/me/details`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ name, email }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.detail || "Profile update failed");
  }

  return data;
}
export const CLOUDINARY_CLOUD_NAME = "djhxoeytk"; // ❗ NOT preset
export const CLOUDINARY_UPLOAD_PRESET = "perkart_froge";

export const CLOUDINARY_URL =
  `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
