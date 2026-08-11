import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./TourHistory.css";

function TourHistory() {

  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    if (user?.id) {
      fetchData();
    }

  }, [user]);

  const fetchData = async () => {

    try {

      setLoading(true);

      const token = localStorage.getItem("token");

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [bookingsRes, packagesRes] = await Promise.all([

        axios.get(
          `http://localhost:8080/bookings/user/${user.id}`,
          { headers }
        ),

        axios.get(
          "http://localhost:8080/packages",
          { headers }
        )

      ]);

      const sorted = bookingsRes.data.sort((a, b) => b.id - a.id);

      setBookings(sorted);
      setPackages(packagesRes.data);

    } catch (error) {

      console.log(error);
      alert("Unable to fetch your tour history");

    } finally {

      setLoading(false);

    }

  };

  const getPackage = (packageId) => {
    return packages.find((p) => p.id === packageId);
  };

  const cancelBooking = async (id) => {

    if (!window.confirm("Cancel this booking?")) {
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

      fetchData();

    } catch (error) {

      console.log(error);
      alert("Unable to cancel booking");

    }

  };

  return (

    <div className="history-container">

      <h1>My Tour History</h1>

      {loading ? (

        <h2>Loading your bookings...</h2>

      ) : bookings.length === 0 ? (

        <div className="empty-history">
          <h2>No bookings yet</h2>
          <p>Your booked tours will appear here once you make a booking.</p>
          <Link to="/packages" className="browse-btn">
            Browse Packages
          </Link>
        </div>

      ) : (

        <div className="history-list">

          {bookings.map((booking) => {

            const pkg = getPackage(booking.packageId);

            return (

              <div className="history-card" key={booking.id}>

                <img
                  src={
                    pkg?.imageUrl
                      ? `http://localhost:8080/images/${pkg.imageUrl}`
                      : "https://via.placeholder.com/300"
                  }
                  alt={pkg?.packageName || "Tour package"}
                />

                <div className="history-details">

                  <div className="history-top">

                    <h2>{pkg?.packageName || `Package #${booking.packageId}`}</h2>

                    <span className={`status-badge status-${booking.status?.toLowerCase()}`}>
                      {booking.status}
                    </span>

                  </div>

                  <p><b>Destination:</b> {pkg?.destination || "-"}</p>
                  <p><b>Booking Date:</b> {booking.bookingDate}</p>
                  <p><b>Travel Date:</b> {booking.travelDate}</p>
                  <p><b>Persons:</b> {booking.numberOfPersons}</p>
                  <p><b>Amount Paid:</b> ₹{booking.totalAmount}</p>

                  <div className="history-actions">

                    {booking.status === "CONFIRMED" && (

                      <>
                        <Link
                          to={`/ticket?bookingId=${booking.id}`}
                          className="ticket-btn"
                        >
                          View Ticket
                        </Link>

                        <Link
                          to="/add-review"
                          state={{ packageId: booking.packageId }}
                          className="review-btn"
                        >
                          Add Review
                        </Link>
                      </>

                    )}

                    {booking.status === "PENDING" && (

                      <button
                        className="cancel-btn"
                        onClick={() => cancelBooking(booking.id)}
                      >
                        Cancel Booking
                      </button>

                    )}

                  </div>

                </div>

              </div>

            );

          })}

        </div>

      )}

    </div>

  );

}

export default TourHistory;