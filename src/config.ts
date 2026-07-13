export const API_BASE_URL =
  (typeof window !== "undefined" && (window as any).__API_BASE_URL__) ||
  import.meta?.env?.VITE_API_BASE_URL ||
  "http://localhost:3001";

export const ENDPOINTS = {
  execute: `${API_BASE_URL}/api/execute`,
  explain: `${API_BASE_URL}/api/explain`,
  fix: `${API_BASE_URL}/api/fix`,
};


