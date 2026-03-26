import axios from "axios";


const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000, 
});


API.interceptors.request.use(
  (req) => {
    const accessToken = localStorage.getItem("access_token");

    if (accessToken) {
      req.headers.Authorization = `Bearer ${accessToken}`;
    }

    return req;
  },
  (error) => Promise.reject(error)
);

// Handle responses globally
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    // Handle unauthorized (token expired)
    if (status === 401) {
      console.warn("Access token expired. Redirecting to login...");

      // Clear stored data
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");

      // Redirect to login
      window.location.href = "/login";
    }

    // Optional: handle server error
    if (status === 500) {
      console.error("Server error. Please try again later.");
    }

    return Promise.reject(error);
  }
);

export default API;