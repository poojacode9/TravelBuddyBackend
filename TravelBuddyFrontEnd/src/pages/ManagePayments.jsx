import { useEffect, useState } from "react";
import axios from "axios";
import "./ManagePayments.css";

function ManagePayments() {

  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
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

      const [paymentsRes, usersRes] = await Promise.all([

        // Payment microservice runs on port 8081
        axios.get("http://localhost:8081/payments", { headers }),
        axios.get("http://localhost:8080/users", { headers })

      ]);

      setPayments(paymentsRes.data);
      setUsers(usersRes.data);

    } catch (error) {

      console.log(error);
      alert("Unable to fetch payments");

    } finally {

      setLoading(false);

    }

  };

  const getUserName = (userId) => {

    const user = users.find((u) => u.id === userId);
    return user ? user.name : `User #${userId}`;

  };

  const filteredPayments =
    statusFilter === "ALL"
      ? payments
      : payments.filter((p) => p.paymentStatus === statusFilter);

  const totalRevenue = payments
    .filter((p) => p.paymentStatus === "SUCCESS")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  return (

    <div className="payments-container">

      <h1>Payments</h1>

      <div className="payments-summary">

        <div className="summary-card">
          <h3>{payments.length}</h3>
          <p>Total Transactions</p>
        </div>

        <div className="summary-card">
          <h3>{payments.filter((p) => p.paymentStatus === "SUCCESS").length}</h3>
          <p>Successful</p>
        </div>

        <div className="summary-card">
          <h3>₹{totalRevenue}</h3>
          <p>Total Revenue</p>
        </div>

      </div>

      <div className="payments-filter">

        {["ALL", "SUCCESS", "PENDING", "FAILED"].map((status) => (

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

        <h2>Loading payments...</h2>

      ) : filteredPayments.length === 0 ? (

        <h2>No Payments Found</h2>

      ) : (

        <div className="payments-table-wrapper">

          <table className="payments-table">

            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Razorpay Order ID</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>

              {filteredPayments.map((payment) => (

                <tr key={payment.paymentId}>

                  <td>{payment.paymentId}</td>
                  <td>{payment.bookingId}</td>
                  <td>{getUserName(payment.userId)}</td>
                  <td>₹{payment.amount}</td>
                  <td>{payment.paymentMethod}</td>

                  <td>
                    <span className={`pay-status pay-${payment.paymentStatus?.toLowerCase()}`}>
                      {payment.paymentStatus}
                    </span>
                  </td>

                  <td>{payment.razorpayOrderId || "-"}</td>

                  <td>
                    {payment.paymentDate
                      ? new Date(payment.paymentDate).toLocaleString()
                      : "-"}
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

export default ManagePayments;