import axios from "axios";

const API_URL = "http://localhost:8080";

const getToken = () => localStorage.getItem("token");

const authHeader = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`
  }
});

export const getUsers = () => {
  return axios.get(`${API_URL}/users`, authHeader());
};

export const deleteUser = (id) => {
  return axios.delete(`${API_URL}/users/${id}`, authHeader());
};