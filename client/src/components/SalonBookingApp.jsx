"use client";

import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import WelcomeBanner from "./WelcomeBanner";
import SearchFilter from "./SearchFilter";
import SalonList from "./SalonList";
import SalonDetails from "./SalonDetails";
import api from "../services/api";
import { useSelector } from "react-redux";
import UserBookings from "./UserBookings";
const SalonBookingApp = () => {
  const [currentView, setCurrentView] = useState("dashboard");
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [salons, setSalons] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  const user = useSelector((state) => state.auth.user);

  // Load nearby salons on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setUserLocation(location);
          fetchNearbySalons(location, "");
        },
        (err) => console.error("Error getting location:", err)
      );
    }
  }, []);

  const fetchNearbySalons = async (location, query = "") => {
    if (!location) return;
    setLoading(true);
    try {
      const res = await api.get(
        `/api/salons/nearby?latitude=${location.lat}&longitude=${location.lng}&maxDistance=5000`,
        { withCredentials: true }
      );
      let data = res.data;

      if (query) {
        data = data.filter(
          (salon) =>
            salon.name.toLowerCase().includes(query.toLowerCase()) ||
            salon.services?.some((service) =>
              service.name.toLowerCase().includes(query.toLowerCase())
            )
        );
      }

      setSalons(data);
    } catch (err) {
      console.error("Error fetching salons:", err);
      setSalons([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query, location) => {
    setSearchQuery(query);
    const loc = location || userLocation;
    if (!loc) return alert("Please allow location to search nearby salons.");
    fetchNearbySalons(loc, query);
  };

  const handleViewSalon = async (salon) => {
    try {
      const res = await api.get(`/api/services/${salon._id}/services`, { withCredentials: true });
      setSelectedSalon({ ...salon, services: res.data.services });
      setCurrentView("salonDetails");
    } catch (err) {
      console.error("Error fetching salon details:", err);
    }
  };

  const handleBackToDashboard = () => {
    setCurrentView("dashboard");
    setSelectedSalon(null);
  };

  // ✅ Updated: returns success boolean
  const handleBookService = async (serviceId) => {
    try {
      const res = await api.post(
        "/api/bookings/book",
        { salonId: selectedSalon._id, serviceId },
        { withCredentials: true }
      );

      if (res.status === 200 || res.status === 201) {
        alert(res.data.msg || "Booking confirmed!");
        return true;
      } else {
        alert(res.data.msg || "Booking failed");
        return false;
      }
    } catch (err) {
      console.error("Error booking service:", err.response?.data || err.message);
      alert(err.response?.data?.msg || "Something went wrong");
      return false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">

      <Navbar user={user} onNavigate={handleBackToDashboard} />

      {currentView === "dashboard" && (
        <>
          <WelcomeBanner user={user} />
          <SearchFilter onSearch={handleSearch} />
          {loading ? (
            <p className="text-center py-4">Loading salons...</p>
          ) : salons.length > 0 ? (
            <SalonList salons={salons} onViewSalon={handleViewSalon} />
          ) : (
            <p className="text-center py-4">No salons found near you.</p>
          )}
        </>
      )}

      {currentView === "salonDetails" && selectedSalon && (
        <SalonDetails
          salon={selectedSalon}
          onBack={handleBackToDashboard}
          onBookService={handleBookService}
        />
      )}

    </div>
  );
};

export default SalonBookingApp;
