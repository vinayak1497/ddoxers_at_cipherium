export function getAuthHeaders(): HeadersInit {
  return {
    Authorization: "Bearer local-dev-token",
    "Content-Type": "application/json",
  };
}
