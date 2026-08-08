import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./GuideBookings.css";

function GuideBookings() {

  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    const fetchBookings = async () => {

      if (!user || !user.id) {
        setLoading(false);
        return;
      }

      try {

        const token = localStorage.getItem("token");

        const response = await axios.get(
          `http://localhost:8080/bookings/guide/${user.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        console.log("Guide Bookings:", response.data);

        setBookings(response.data);

      } catch (error) {

        console.error("Error fetching guide bookings:", error);

        setError("Unable to load bookings.");

      } finally {

        setLoading(false);

      }
    };

    fetchBookings();

  }, [user]);

  if (loading) {
    return (
      <div className="guide-bookings-page">
        <h2>Loading bookings...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="guide-bookings-page">
        <h2>{error}</h2>
      </div>
    );
  }

  return (
    <div className="guide-bookings-page">

      <div className="bookings-header">

        <h1>Customer Bookings</h1>

        <p>
          View all bookings for your tour packages.
        </p>

      </div>

      {bookings.length === 0 ? (

        <div className="no-bookings">

          <h2>📖 No Bookings Yet</h2>

          <p>
            No customers have booked your tour packages yet.
          </p>

        </div>

      ) : (

        <div className="bookings-table-container">

          <table className="bookings-table">

            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer ID</th>
                <th>Package ID</th>
                <th>Booking Date</th>
                <th>Travel Date</th>
                <th>Persons</th>
                <th>Total Amount</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>

              {bookings.map((booking) => (

                <tr key={booking.id}>

                  <td>#{booking.id}</td>

                  <td>{booking.userId}</td>

                  <td>{booking.packageId}</td>

                  <td>{booking.bookingDate}</td>

                  <td>{booking.travelDate}</td>

                  <td>{booking.numberOfPersons}</td>

                  <td>₹ {booking.totalAmount}</td>

                  <td>
                    <span
                      className={`booking-status ${booking.status?.toLowerCase()}`}
                    >
                      {booking.status}
                    </span>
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

export default GuideBookings;