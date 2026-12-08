import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
  withCredentials: true, // IMPORTANT (for session cookie)
});

export default api;
