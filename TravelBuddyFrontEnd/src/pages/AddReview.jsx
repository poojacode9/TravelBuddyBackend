
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import "./AddReview.css";

function AddReview() {

  const { user } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!state?.packageId) {
      alert("Tour package information is missing.");
      return;
    }

    const reviewData = {
      rating: Number(rating),
      comment: comment,
      userId: user.id,
      packageId: state.packageId
    };

    try {

      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:8080/reviews",
        reviewData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Review submitted successfully!");

      navigate("/tourhistory");

    } catch (error) {

      console.log(error.response);
      alert("Failed to submit review");

    }
  };

  return (

    <div className="review-container">

      <h1>Give Review</h1>

      <form
        className="review-form"
        onSubmit={handleSubmit}
      >

        <div>

          <label>Rating</label>

          <select
            className="rating-select"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
          >

            <option value="5">⭐⭐⭐⭐⭐</option>
            <option value="4">⭐⭐⭐⭐</option>
            <option value="3">⭐⭐⭐</option>
            <option value="2">⭐⭐</option>
            <option value="1">⭐</option>

          </select>

        </div>

        <div>

          <label>Comment</label>

          <textarea
            className="comment-box"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write your experience..."
            required
          />

        </div>

        <button
          className="submit-btn"
          type="submit"
        >
          Submit Review
        </button>

      </form>

    </div>

  );
}

export default AddReview;

