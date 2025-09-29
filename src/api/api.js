import axios from "axios";

const baseURL = process.env.REACT_APP_BACKEND_URL;
const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      "Unknown error";
    return Promise.reject({
      ...error,
      message,
      status: error?.response?.status,
      data: error?.response?.data,
    });
  }
);

export default api;
