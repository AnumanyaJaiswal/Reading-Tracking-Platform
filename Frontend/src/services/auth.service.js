import { api } from "./api";

export function signupUser(userData) {
  return api("/auth/signup", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}

export function loginUser(credentials) {
  return api("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function verifyEmail(token) {
  return api("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export function resendVerificationEmail(email) {
  return api("/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function requestPasswordReset(email) {
  return api("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPassword(token, password) {
  return api("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

export function logoutUser() {
  return api("/auth/logout", {
    method: "POST",
  });
}

export function getCurrentUser() {
  return api("/auth/me");
}