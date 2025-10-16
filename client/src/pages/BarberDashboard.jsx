"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import BarberNavbar from "../barberComponents/BarberNavbar";
import DashboardOverview from "../barberComponents/DashboardOverview";
import SalonManagement from "../barberComponents/SalonManagment";
import ServiceManagement from "../barberComponents/ServiceManagment";
import BookingManagement from "../barberComponents/BookingManagment";
import Footer from "@/components/Footer";
import api from "@/services/api";
import NearbySalons from "@/components/NearbySalons";
// import NearbySalons from "./NearbySalons"

export default function BarberDashboard() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [barberData, setBarberData] = useState(null); // initially null
  const [selectedSalon, setSelectedSalon] = useState(null)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Fetch barber data from /me
  useEffect(() => {
    const fetchBarberData = async () => {
      try {
        const res = await api.get("/api/auth/barber/me", {
          withCredentials: true,
        });
        setBarberData(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchBarberData();
  }, []);

  const handleLogout = () => {
    console.log("Logging out...");
    // Clear tokens/cookies here if needed
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  const renderCurrentView = () => {
    if (!barberData) return null;

    switch (currentView) {
      case "dashboard":
        return <DashboardOverview barberData={barberData} />;
      case "salon":
        return (
          <SalonManagement
            barberData={barberData}
            setBarberData={setBarberData}
          />
        );
      case "services":
        return (
          <ServiceManagement
            barberData={barberData}
            setBarberData={setBarberData}
          />
        );
      case "bookings":
        return (
          <BookingManagement
            barberData={barberData}
            setBarberData={setBarberData}
          />
        );
      case "nearby":
        return (
          <NearbySalons
            onViewSalon={(salon) => {
              setCurrentView("salonDetails"); // navigate to salon details page
              setSelectedSalon(salon); // save which salon was clicked
            }}
          />
        );
      default:
        return <DashboardOverview barberData={barberData} />;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen text-red-500">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <BarberNavbar
        barber={barberData}
        onLogout={handleLogout}
        currentView={currentView}
        onViewChange={handleViewChange}
      />
      <main className="container mx-auto px-4 py-8">{renderCurrentView()}</main>
      <Footer />
    </div>
  );
}
