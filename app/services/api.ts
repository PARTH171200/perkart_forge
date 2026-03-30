import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://api.perkart.in/api";

/* ======================================================
   INTERNAL AUTH FETCH (Reusable)
====================================================== */

async function authFetch(endpoint: string, options: RequestInit = {}) {
  const token = await AsyncStorage.getItem("token");

  if (!token) {
    throw new Error("Authentication required");
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await res.text();

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Invalid server response");
  }

  if (!res.ok) {
    throw new Error(data?.error || data?.message || "Request failed");
  }

  return data;
}

/* ======================================================
   AUTH
====================================================== */

export async function signup(
  name: string,
  email: string,
  password: string
) {
  const res = await fetch(`${BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message || "Signup failed");
  }

  if (data?.token) {
    await AsyncStorage.setItem("token", data.token);
  }

  if (data?.user_id) {
    await AsyncStorage.setItem("user_id", data.user_id.toString());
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
    throw new Error(data?.message || "Login failed");
  }

  if (!data?.token) {
    throw new Error("Server did not return authentication token");
  }

  await AsyncStorage.setItem("token", data.token);

  if (data?.user?.id) {
    await AsyncStorage.setItem("user_id", data.user.id.toString());
  }

  return data;
}

export async function logout() {
  await AsyncStorage.multiRemove(["token", "user_id"]);
}

export async function getToken() {
  return AsyncStorage.getItem("token");
}

export async function getUserId() {
  return AsyncStorage.getItem("user_id");
}

/* ======================================================
   FORGOT PASSWORD
====================================================== */

// Step 1 — Send OTP to email
export async function sendForgotPasswordOtp(email: string) {
  const res = await fetch(`${BASE_URL}/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message || "Failed to send OTP");
  }

  return data;
}

// Step 2 — Verify OTP
export async function verifyForgotPasswordOtp(email: string, otp: string) {
  const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message || "Invalid or expired OTP");
  }

  return data;
}

// Step 3 — Reset password with verified OTP
export async function resetPassword(
  email: string,
  otp: string,
  newPassword: string
) {
  const res = await fetch(`${BASE_URL}/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp, new_password: newPassword }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.message || "Failed to reset password");
  }

  return data;
}

/* ======================================================
   USER PROFILE
====================================================== */

export async function getUserProfile() {
  const token = await AsyncStorage.getItem("token");

  if (!token) {
    throw new Error("Authentication required");
  }

  // Get basic user
  const userRes = await fetch(`${BASE_URL}/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const userData = await userRes.json();

  if (!userRes.ok) {
    throw new Error(userData?.message || "Failed to fetch user");
  }

  // Get profile
  const profileRes = await fetch(`${BASE_URL}/me/profile`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const profileData = await profileRes.json();

  if (!profileRes.ok) {
    throw new Error(profileData?.message || "Failed to fetch profile");
  }

  return {
    ...userData,
    ...(profileData || {}),
  };
}

export async function upsertUserProfile(profile: any) {
  return authFetch("/me/profile", {
    method: "PUT",
    body: JSON.stringify(profile),
  });
}

/* ======================================================
   AI - INITIAL GENERATE
   POST /api/ai/generate
====================================================== */

export async function generateAnalyze({
  prompt,
  image_url,
}: {
  prompt?: string;
  image_url?: string;
}) {
  const token = await AsyncStorage.getItem("token");
  const user_id = await AsyncStorage.getItem("user_id");

  if (!token) {
    throw new Error("Authentication required");
  }

  if (!user_id) {
    throw new Error("User ID missing from storage");
  }

  const res = await fetch(`${BASE_URL}/ai/generate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_url,
      user_id,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error || "Analyze failed");
  }

  return data;
}

/* ======================================================
   AI - CHAT CONTINUATION
   POST /api/ai/chat
====================================================== */

export async function chatContinuation(
  conversation_id: number,
  message: string
) {
  return authFetch("/ai/chat", {
    method: "POST",
    body: JSON.stringify({
      conversation_id,
      message,
    }),
  });
}

/* ======================================================
   AI - GET USER CONVERSATIONS
   GET /api/ai/conversations/:user_id
====================================================== */

export async function getUserConversations() {
  const user_id = await AsyncStorage.getItem("user_id");

  if (!user_id) {
    throw new Error("User ID not found");
  }

  return authFetch(`/ai/conversations/${user_id}`, {
    method: "GET",
  });
}

/* ======================================================
   AI - GET CONVERSATION MESSAGES
   GET /api/ai/messages/:conversation_id
====================================================== */

export async function getConversationMessages(
  conversation_id: number
) {
  return authFetch(`/ai/messages/${conversation_id}`, {
    method: "GET",
  });
}


export async function startPulseSession(
  news_id: number
) {
  return authFetch("/ai/start-news-session", {
    method: "POST",
    body: JSON.stringify({ news_id }),
  });
}