import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL;
const ADMIN_URL = `${BASE_URL}/admin`;

const authInterceptor = (req) => {
  const accessToken = JSON.parse(localStorage.getItem("profile"))?.accessToken;
  if (accessToken) {
    req.headers.Authorization = `Bearer ${accessToken}`;
  }
  return req;
};

const adminAuthInterceptor = (req) => {
  const adminData = localStorage.getItem("admin");
  
  // Debug logging
  console.log("🔍 Admin Auth Interceptor Debug:");
  console.log("   localStorage['admin']:", adminData ? "exists" : "NOT FOUND");
  
  if (adminData) {
    try {
      const parsedData = JSON.parse(adminData);
      console.log("   Parsed data keys:", Object.keys(parsedData));
      console.log("   Has accessToken:", !!parsedData.accessToken);
      
      if (parsedData.accessToken) {
        req.headers.Authorization = `Bearer ${parsedData.accessToken}`;
        console.log("   ✅ Authorization header set");
      } else {
        console.log("   ❌ No accessToken in parsed data");
      }
    } catch (e) {
      console.log("   ❌ Failed to parse admin data:", e.message);
    }
  }
  
  return req;
};

export const API = axios.create({
  baseURL: BASE_URL,
});

export const ADMIN_API = axios.create({
  baseURL: ADMIN_URL,
});

export const COMMUNITY_API = axios.create({
  baseURL: BASE_URL,
});

API.interceptors.request.use(authInterceptor);
ADMIN_API.interceptors.request.use(adminAuthInterceptor);
COMMUNITY_API.interceptors.request.use((req) => {
  req.headers["Content-Type"] = "application/json";
  return authInterceptor(req);
});

export const handleApiError = async (error) => {
  try {
    const errorMessage =
      error.response?.data?.message || "An unexpected error occurred.";
    const data = null;
    console.error("🔴 API Error:", errorMessage);
    return { error: errorMessage, data };
  } catch (err) {
    throw new Error("An unexpected error occurred.");
  }
};
