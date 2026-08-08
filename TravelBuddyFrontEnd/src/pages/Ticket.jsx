import { useEffect, useState } from "react";
import axios from "axios";
import "./Ticket.css";

function Ticket() {

    const [ticket, setTicket] = useState(null);

    const bookingId = localStorage.getItem("bookingId");

    useEffect(() => {

        const token = localStorage.getItem("token");

        axios.get(
            `http://localhost:8080/tickets/booking/${bookingId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )
        .then((res) => {
            setTicket(res.data);
        })
        .catch((err) => {
            console.log(err);
        });

    }, [bookingId]);


    if (!ticket) {
        return (
            <div className="ticket-loading">
                <h2>Loading Ticket...</h2>
            </div>
        );
    }


    return (
        <div className="ticket-page">

            <div className="ticket-card">

                {/* BLUE HEADER */}

                <div className="ticket-header">

                    <h2>TravelBuddy E-Ticket</h2>

                    <span className="ticket-status">
                        CONFIRMED
                    </span>

                </div>


                {/* TICKET DETAILS */}

                <div className="ticket-details">

                    <div className="ticket-row">
                        <span className="ticket-label">
                            Ticket No
                        </span>

                        <span className="ticket-value">
                            {ticket.ticketNumber}
                        </span>
                    </div>


                    <div className="ticket-row">
                        <span className="ticket-label">
                            Customer
                        </span>

                        <span className="ticket-value">
                            {ticket.customerName}
                        </span>
                    </div>


                    <div className="ticket-row">
                        <span className="ticket-label">
                            Package
                        </span>

                        <span className="ticket-value">
                            {ticket.packageName}
                        </span>
                    </div>


                    <div className="ticket-row">
                        <span className="ticket-label">
                            Destination
                        </span>

                        <span className="ticket-value">
                            {ticket.destination}
                        </span>
                    </div>


                    <div className="ticket-row">
                        <span className="ticket-label">
                            Travel Date
                        </span>

                        <span className="ticket-value">
                            {ticket.travelDate}
                        </span>
                    </div>


                    <div className="ticket-row">
                        <span className="ticket-label">
                            Persons
                        </span>

                        <span className="ticket-value">
                            {ticket.numberOfPersons}
                        </span>
                    </div>


                    <div className="ticket-row">
                        <span className="ticket-label">
                            Amount
                        </span>

                        <span className="ticket-value">
                            ₹{ticket.amount}
                        </span>
                    </div>


                    {/* PRINT */}

                    <button
                        className="print-ticket-btn"
                        onClick={() => window.print()}
                    >
                        Print Ticket
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Ticket;