import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

// Auth
export const register = (data) => API.post("/auth/register", data);
export const login = (data) => API.post("/auth/login", data);
export const getMe = () => API.get("/auth/me");

// Bookings
export const createBooking = (data) => API.post("/bookings/create", data);
export const getUserBookings = (id) => API.get(`/bookings/user/${id}`);
export const getAllBookings = (params) => API.get("/bookings/all", { params });
export const updateBooking = (id, data) => API.put(`/bookings/update/${id}`, data);
export const deleteBooking = (id) => API.delete(`/bookings/delete/${id}`);

// Upload
export const uploadImages = (formData) =>
  API.post("/upload/image", formData, { headers: { "Content-Type": "multipart/form-data" } });

// Payments
export const createOrder = (data) => API.post("/payment/create-order", data);
export const verifyPayment = (data) => API.post("/payment/verify", data);

// Admin
export const getDashboard = () => API.get("/admin/dashboard");
export const getAnalytics = () => API.get("/admin/analytics");
export const getUsers = () => API.get("/admin/users");
export const toggleUser = (id) => API.put(`/admin/users/${id}/toggle`);

export default API;
