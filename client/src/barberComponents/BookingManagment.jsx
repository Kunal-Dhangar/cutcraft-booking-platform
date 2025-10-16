"use client";

import { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import api from "@/services/api";

export default function BookingManagement({ barberData, setBarberData }) {
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDate, setFilterDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // ✅ Fetch bookings from backend
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);

        const params = {};
        if (filterStatus && filterStatus !== "all")
          params.status = filterStatus;
        if (filterDate) params.date = filterDate; // backend defaults to today if missing
        if (searchTerm) params.search = searchTerm;

        const res = await api.get(
          "api/barber/barber-all"
        );

        const mappedBookings = res.data.map((b) => ({
          id: b._id,
          customerName: b.userId?.name || "Unknown",
          customerEmail: b.userId?.email || "",
          serviceName: b.serviceId?.name || "",
          servicePrice: b.serviceId?.price || 0,
          duration: b.serviceId?.durationMinutes || 0,
          appointmentDate: new Date(b.startTime).toISOString().split("T")[0],
          appointmentTime: new Date(b.startTime)
            .toISOString()
            .split("T")[1]
            .slice(0, 5),
          status: b.status,
          notes: b.notes || "",
        }));

        setBarberData((prev) => ({
          ...prev,
          bookings: mappedBookings,
        }));
      } catch (err) {
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [filterStatus, filterDate, searchTerm, setBarberData]);

  // ✅ Update booking status
  const handleStatusChange = async (id, newStatus) => {
    try {
      await axios.put(
        `api/barber/${id}/status`
      );

      setBarberData((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === id ? { ...b, status: newStatus } : b
        ),
      }));
    } catch (err) {
      console.error("Error updating booking status:", err);
    }
  };

  // ✅ Delete booking
  const handleDeleteBooking = async (id) => {
    if (!window.confirm("Are you sure you want to delete this booking?"))
      return;

    try {
      await axios.delete(`api/barber/${id}`);

      setBarberData((prev) => ({
        ...prev,
        bookings: prev.bookings.filter((b) => b.id !== id),
      }));
    } catch (err) {
      console.error("Error deleting booking:", err);
    }
  };

  // ✅ Stats calculation
  const stats = useMemo(() => {
    const totals = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
      revenue: 0,
    };

    barberData.bookings.forEach((b) => {
      if (b.status in totals) totals[b.status] += 1;
      if (b.status === "completed") totals.revenue += b.servicePrice;
    });

    return totals;
  }, [barberData.bookings]);

  return (
    <div className="p-4 space-y-6">
      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border rounded p-2"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="border rounded p-2"
        />

        <input
          type="text"
          placeholder="Search by name/email/service"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border rounded p-2 flex-1"
        />
      </div>

      {/* Stats Overview */}
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card className="bg-yellow-200">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-800">Pending</p>
            <h2 className="text-2xl font-bold text-gray-900">
              {stats.pending}
            </h2>
          </CardContent>
        </Card>

        <Card className="bg-blue-200">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-800">Confirmed</p>
            <h2 className="text-2xl font-bold text-gray-900">
              {stats.confirmed}
            </h2>
          </CardContent>
        </Card>

        <Card className="bg-green-200">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-800">Completed</p>
            <h2 className="text-2xl font-bold text-gray-900">
              {stats.completed}
            </h2>
          </CardContent>
        </Card>

        <Card className="bg-red-200">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-800">Cancelled</p>
            <h2 className="text-2xl font-bold text-gray-900">
              {stats.cancelled}
            </h2>
          </CardContent>
        </Card>

        <Card className="bg-purple-200 md:col-span-1 col-span-2">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-gray-800">Revenue</p>
            <h2 className="text-2xl font-bold text-gray-900">
              ₹{stats.revenue}
            </h2>
          </CardContent>
        </Card>
      </div>

      {/* Bookings List */}
      {loading ? (
        <p>Loading bookings...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {barberData.bookings.map((booking) => (
            <Card key={booking.id} className="relative">
              <Button
                size="icon"
                variant="ghost"
                className="absolute top-2 right-2"
                onClick={() => handleDeleteBooking(booking.id)}
              >
                <X className="w-4 h-4" />
              </Button>
              <CardContent className="p-4 space-y-2">
                <h3 className="font-semibold">{booking.customerName}</h3>
                <p>Email: {booking.customerEmail}</p>
                <p>
                  Service: {booking.serviceName} (₹{booking.servicePrice})
                </p>
                <p>
                  Appointment: {booking.appointmentDate} at{" "}
                  {booking.appointmentTime}
                </p>
                <p>Status: {booking.status}</p>
                <select
                  value={booking.status}
                  onChange={(e) =>
                    handleStatusChange(booking.id, e.target.value)
                  }
                  className="border rounded p-1"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
