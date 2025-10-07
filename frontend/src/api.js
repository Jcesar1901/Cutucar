import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
  timeout: 10000,
  headers: {
    'Accept': 'application/json'
  }
});

// Interceptor para definir Content-Type dinamicamente
api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    // Para FormData, deixar o browser definir automaticamente
    delete config.headers['Content-Type'];
  } else {
    // Para JSON, definir explicitamente
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

export default api;
