import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Upload a new product — sends multipart/form-data (supports file uploads)
export async function uploadProduct(formData) {
  const { data } = await axios.post(`${API}/admin/products`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

// Poll this to track live agent progress
export async function getWorkflowStatus(workflowId) {
  const { data } = await axios.get(`${API}/admin/workflow/${workflowId}`);
  return data;
}

// Fetch recent upload history
export async function listWorkflows() {
  const { data } = await axios.get(`${API}/admin/workflows`);
  return data;
}
