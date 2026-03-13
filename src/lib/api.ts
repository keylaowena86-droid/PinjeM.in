
export async function apiFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "An unknown error occurred" }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export const api = {
  facilities: {
    getAll: (date?: string) => apiFetch<any[]>(date ? `/api/facilities?date=${date}` : "/api/facilities"),
    create: (data: any) => apiFetch<{ id: number }>("/api/facilities", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: any) => apiFetch<{ success: boolean }>(`/api/facilities/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    delete: (id: number) => apiFetch<{ success: boolean }>(`/api/facilities/${id}`, { method: "DELETE" }),
  },
  requests: {
    getAll: () => apiFetch<any[]>("/api/requests"),
    create: (data: any) => apiFetch<{ id: number }>("/api/requests", { method: "POST", body: JSON.stringify(data) }),
    updateStatus: (id: number, status: string) => apiFetch<{ success: boolean }>(`/api/requests/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  },
  pics: {
    getAll: () => apiFetch<any[]>("/api/pics"),
  },
};
