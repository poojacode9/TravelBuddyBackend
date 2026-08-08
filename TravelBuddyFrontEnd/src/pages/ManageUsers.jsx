import { useEffect, useState } from "react";
import { getUsers, deleteUser } from "../services/adminService";
import "./ManageUsers.css";

function ManageUsers() {

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await getUsers();
      setUsers(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async (id) => {

    if (!window.confirm("Delete this user?")) return;

    try {
      await deleteUser(id);

      setSuccessMessage("User deleted successfully");

        setTimeout(() => {
    setSuccessMessage("");
        }, 3000);

loadUsers();

      loadUsers();

    } catch (error) {
  setErrorMessage(
    error.response?.data?.message || "Unable to delete user."
  );

  setTimeout(() => {
    setErrorMessage("");
  }, 3000);
}
  };

  const filteredUsers = users.filter(user => {

    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "ALL" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (

    <div className="manage-users">

      <h2>Manage Users</h2>
      {errorMessage && (
        <div className="error-message">
        {errorMessage}
        </div>
        )}

      <div className="top-bar">

        <input
          type="text"
          placeholder="Search by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="ALL">All Roles</option>
          <option value="CUSTOMER">Customer</option>
          <option value="GUIDE">Guide</option>
          <option value="ADMIN">Admin</option>
        </select>

      </div>

      <table>

        <thead>

          <tr>

            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Action</th>

          </tr>

        </thead>

        <tbody>

          {filteredUsers.map(user => (

            <tr key={user.id}>

              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.phone}</td>
              <td>{user.role}</td>

              <td>

                <button
                  className="delete-btn"
                  onClick={() => handleDelete(user.id)}
                >
                  Delete
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}

export default ManageUsers;