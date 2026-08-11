import { useEffect, useState } from "react";
import axios from "axios";
import "./ManageBookings.css";

function ManageBookings() {

  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [packages, setPackages] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {

    try {

      setLoading(true);

      const token = localStorage.getItem("token");

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [bookingsRes, usersRes, packagesRes] = await Promise.all([

        axios.get("http://localhost:8080/bookings", { headers }),
        axios.get("http://localhost:8080/users", { headers }),
        axios.get("http://localhost:8080/packages", { headers })

      ]);

      setBookings(bookingsRes.data);
      setUsers(usersRes.data);
      setPackages(packagesRes.data);

    } catch (error) {

      console.log(error);
      alert("Unable to fetch bookings");

    } finally {

      setLoading(false);

    }

  };

  const getUserName = (userId) => {

    const user = users.find((u) => u.id === userId);
    return user ? user.name : `User #${userId}`;

  };

  const getPackageName = (packageId) => {

    const pkg = packages.find((p) => p.id === packageId);
    return pkg ? pkg.packageName : `Package #${packageId}`;

  };

  const confirmBooking = async (id) => {

    try {

      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:8080/bookings/${id}/confirm`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Booking confirmed");

      fetchAll();

    } catch (error) {

      console.log(error);
      alert(error.response?.data?.message || "Unable to confirm booking");

    }

  };

  const cancelBooking = async (id) => {

    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {

      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:8080/bookings/${id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Booking cancelled");

      fetchAll();

    } catch (error) {

      console.log(error);
      alert("Unable to cancel booking");

    }

  };

  const deleteBooking = async (id) => {

    if (!window.confirm("Permanently delete this booking record?")) {
      return;
    }

    try {

      const token = localStorage.getItem("token");

      await axios.delete(
        `http://localhost:8080/bookings/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Booking deleted");

      setBookings((prev) => prev.filter((b) => b.id !== id));

    } catch (error) {

      console.log(error);
      alert("Unable to delete booking");

    }

  };

  const filteredBookings =
    statusFilter === "ALL"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  return (

    <div className="bookings-container">

      <h1>Manage Bookings</h1>

      <div className="bookings-filter">

        {["ALL", "PENDING", "CONFIRMED", "CANCELLED"].map((status) => (

          <button
            key={status}
            className={statusFilter === status ? "active" : ""}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>

        ))}

      </div>

      {loading ? (

        <h2>Loading bookings...</h2>

      ) : filteredBookings.length === 0 ? (

        <h2>No Bookings Found</h2>

      ) : (

        <div className="bookings-table-wrapper">

          <table className="bookings-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Package</th>
                <th>Booking Date</th>
                <th>Travel Date</th>
                <th>Persons</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredBookings.map((booking) => (

                <tr key={booking.id}>

                  <td>{booking.id}</td>
                  <td>{getUserName(booking.userId)}</td>
                  <td>{getPackageName(booking.packageId)}</td>
                  <td>{booking.bookingDate}</td>
                  <td>{booking.travelDate}</td>
                  <td>{booking.numberOfPersons}</td>
                  <td>₹{booking.totalAmount}</td>

                  <td>
                    <span className={`status-badge status-${booking.status?.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </td>

                  <td className="actions-cell">

                    {booking.status === "PENDING" && (
                      <button
                        className="confirm-btn"
                        onClick={() => confirmBooking(booking.id)}
                      >
                        Confirm
                      </button>
                    )}

                    {booking.status !== "CANCELLED" && (
                      <button
                        className="cancel-btn"
                        onClick={() => cancelBooking(booking.id)}
                      >
                        Cancel
                      </button>
                    )}

                    <button
                      className="delete-btn"
                      onClick={() => deleteBooking(booking.id)}
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>

  );

}

export default ManageBookings;