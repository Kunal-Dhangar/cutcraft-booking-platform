"use client";

import { useEffect, useState } from "react";
import Header from "./Header";
import WelcomeBanner from "./WelcomeBanner";
import SearchFilter from "./SearchFilter";
import NearbySalons from "./NearbySalons";
import AvailableServices from "./AvailableServices";

import Footer from "./Footer";
import api from "../services/api";
import UserBookings from "./UserBookings";

const UserDashboard = () => {
  const [user, setUser] = useState({ name: "" });
  const [todaysBooking, setTodaysBooking] = useState([]);
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch user info and today's bookings on mount
  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch user
        const resUser = await api.get("/api/auth/me");
        console.log("User response:", resUser.data);
        setUser(resUser.data);

        // Fetch today's bookings
        const resBookings = await api.get("/api/bookings/today");
        console.log("Bookings response:", resBookings.data);
        setTodaysBooking(resBookings.data);
      } catch (err) {
        console.error("Error fetching user or bookings:", err);
      }
    }

    fetchData();
  }, []);

  // 🔎 Handle search & "Near Me"
  const handleSearch = async (searchTerm, location) => {
    try {
      setLoading(true);
      console.log("SearchTerm:", searchTerm, "Location:", location);

      let url = "/api/salons/salons";
      let params = { search: searchTerm || "" };

      // If "Near Me" is clicked
      if (location && location.lat && location.lng) {
        url = "/api/salons/nearby";
        params = {
          latitude: location.lat,
          longitude: location.lng,
          maxDistance: 5000,
          search: searchTerm || "",
        };
      }

      const res = await api.get(url, { params });
      console.log("Salons response:", res.data);
      setSalons(res.data || []);
    } catch (err) {
      console.error("Error fetching salons:", err);
      setSalons([]); // fallback empty array
    } finally {
      setLoading(false);
    }
  };

  return (


    <div className="max-h-screen bg-base-100">

        {/* <AvailableServices /> */}

        {/* <Notifications /> */}
        <UserBookings/>


        <Footer />
    </div>
  );
};

export default UserDashboard;
