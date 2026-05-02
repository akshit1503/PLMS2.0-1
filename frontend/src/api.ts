const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

async function request<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE}/api${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg = (data && data.detail) || (data && data.message) || `Request failed (${res.status})`;
    throw new Error(typeof msg === 'string' ? msg : 'Request failed');
  }
  return data as T;
}

export const api = {
  // Auth
  sendOtp: (email: string) =>
    request<{ success: boolean; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  verifyOtp: (email: string, otp: string) =>
    request<{ success: boolean; message: string; user?: any; token?: string }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  // Vehicles
  getVehicles: (status?: string) =>
    request<any[]>(`/vehicles${status ? `?status=${status}` : ''}`),
  getVehicleStats: () => request<any>('/vehicles/stats'),
  createVehicle: (body: any) =>
    request<any>('/vehicles', { method: 'POST', body: JSON.stringify(body) }),
  exitVehicle: (vehicle_id: string) =>
    request<any>('/vehicles/exit', { method: 'POST', body: JSON.stringify({ vehicle_id }) }),

  // Parking spots
  getParkingStats: () => request<any>('/parking-spots/stats'),
  getParkingSpots: (params?: { department?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.department) qs.set('department', params.department);
    if (params?.status) qs.set('status', params.status);
    const query = qs.toString();
    return request<any[]>(`/parking-spots${query ? `?${query}` : ''}`);
  },

  // Events
  getEvents: (status?: string) =>
    request<any[]>(`/events${status ? `?status=${status}` : ''}`),
  createEvent: (body: any) =>
    request<any>('/events', { method: 'POST', body: JSON.stringify(body) }),
  updateEventStatus: (id: string, status: string) =>
    request<any>(`/events/${id}?status=${encodeURIComponent(status)}`, { method: 'PUT' }),
  deleteEvent: (id: string) =>
    request<any>(`/events/${id}`, { method: 'DELETE' }),

  // Security staff
  getStaff: (status?: string) =>
    request<any[]>(`/security-staff${status ? `?status=${status}` : ''}`),
  createStaff: (body: any) =>
    request<any>('/security-staff', { method: 'POST', body: JSON.stringify(body) }),
  updateStaffStatus: (id: string, status: string) =>
    request<any>(`/security-staff/${id}?status=${encodeURIComponent(status)}`, { method: 'PUT' }),

  // Duty schedules
  getSchedules: (date?: string) =>
    request<any[]>(`/duty-schedules${date ? `?date=${date}` : ''}`),

  // Reports
  getDailyReport: () => request<any>('/reports/daily'),
  getDepartmentReport: () => request<any>('/reports/department-wise'),
};
