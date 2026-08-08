import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./Profile.css";

function Profile() {

  const { user, login } = useAuth();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const token = localStorage.getItem("token");

        const response = await axios.get(
          "http://localhost:8080/users/me",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        console.log("Profile:", response.data);

        setProfile(response.data);

      } catch (error) {

        console.error("Error loading profile:", error);

        setError("Unable to load profile.");

      } finally {

        setLoading(false);

      }
    };

    fetchProfile();

  }, []);

  const handleChange = (e) => {

    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });

  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    setMessage("");
    setError("");

    try {

      const token = localStorage.getItem("token");

      const response = await axios.put(
        `http://localhost:8080/users/${user.id}/profile`,
        {
          name: profile.name,
          email: profile.email,
          phone: profile.phone
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("Updated Profile:", response.data);

      // Update localStorage
      localStorage.setItem("name", profile.name);
      localStorage.setItem("email", profile.email);
      localStorage.setItem("phone", profile.phone);

      // Update AuthContext
      login({
        ...user,
        name: profile.name,
        email: profile.email,
        phone: profile.phone
      });

      setMessage("Profile updated successfully!");

    } catch (error) {

      console.error("Profile update error:", error);

      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError("Failed to update profile.");
      }

    }

  };

  if (loading) {
    return (
      <div className="profile-page">
        <h2>Loading profile...</h2>
      </div>
    );
  }

  return (

    <div className="profile-page">

      <div className="profile-card">

        <h1>My Profile</h1>

        <p className="profile-subtitle">
          View and update your profile information
        </p>

        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label>Name</label>

            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              required
            />

          </div>

          <div className="form-group">

            <label>Email</label>

            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              required
            />

          </div>

          <div className="form-group">

            <label>Phone</label>

            <input
              type="text"
              name="phone"
              value={profile.phone || ""}
              onChange={handleChange}
              maxLength="10"
            />

          </div>

          <div className="form-group">

            <label>Role</label>

            <input
              type="text"
              value={profile.role || ""}
              readOnly
            />

          </div>

          <button type="submit" className="update-profile-btn">
            Update Profile
          </button>

        </form>

      </div>

    </div>

  );
}

export default Profile;