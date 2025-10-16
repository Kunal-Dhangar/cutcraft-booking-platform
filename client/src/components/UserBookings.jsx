import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import { ChevronLeft, ChevronRight, Scissors } from "lucide-react"; // added Scissors icon

const UserBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("upcoming"); // default = upcoming
  const scrollRef = useRef(null);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get("/api/bookings/user-bookings", {
          withCredentials: true,
        });
        console.log("Bookings response 123:", res.data);
        setBookings(res.data);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      }
    };
    fetchBookings();
  }, []);

  const formatDateTime = (dateStr) => {
    return new Date(dateStr).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatus = (endTime) => {
    return new Date(endTime) < new Date() ? "Completed" : "Upcoming";
  };

  // Apply filters
  const filteredBookings = bookings.filter((b) => {
    if (filter === "upcoming") {
      return new Date(b.endTime) >= new Date();
    }
    if (filter === "completed") {
      const endDate = new Date(b.endTime);
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      return endDate < new Date() && endDate >= sixMonthsAgo;
    }
    return true;
  });

  const scroll = (direction) => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = direction === "left" ? -clientWidth : clientWidth;
      scrollRef.current.scrollTo({
        left: scrollLeft + scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="p-6">
      {/* Header with buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">User Bookings</h1>
        <div className="mt-3 sm:mt-0 flex gap-3">
          <button
            onClick={() => setFilter("upcoming")}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              filter === "upcoming"
                ? "bg-yellow-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setFilter("completed")}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              filter === "completed"
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Completed (Last 6 Months)
          </button>
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-full text-sm font-medium ${
              filter === "all"
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            All
          </button>
        </div>
      </div>

      {/* Bookings Slider */}
      <div className="relative">
        {/* Left Arrow */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 bg-white shadow-md rounded-full p-2 z-10 hover:bg-gray-100"
        >
          <ChevronLeft className="w-5 h-5 text-gray-700" />
        </button>

        {/* Scrollable Row */}
        <div
          ref={scrollRef}
          className="overflow-x-auto flex gap-6 pb-4 snap-x snap-mandatory scroll-smooth"
        >
          {filteredBookings.length === 0 && (
            <p className="text-gray-500 text-center w-full">No bookings found.</p>
          )}

          {filteredBookings.map((b) => (
            <div
              key={b._id}
              className="min-w-[300px] max-w-[300px] flex-shrink-0 bg-white rounded-2xl shadow-md hover:shadow-lg transition duration-300 border border-gray-200 overflow-hidden snap-center"
            >
              {/* Image Section */}
              <div className="w-full h-40 bg-gray-100">
                <img
                  src={b.serviceId?.imageUrl || "/default-service.png"}
                  alt={b.serviceId?.name || "Service"}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Content Section */}
              <div className="p-4 space-y-2">
                <h2 className="text-lg font-semibold text-gray-800">
                  {b.serviceId?.name || "Service"}
                </h2>

                {/* Salon Name with Scissors Icon */}
                <p className="text-md font-bold text-indigo-600 italic tracking-wide flex items-center gap-2">
                  <Scissors className="w-5 h-5 text-indigo-500" />
                  {b.salonId?.name || "Salon"}
                </p>

                <p className="text-sm text-gray-500">
                  {b.salonId?.address || "No address"}
                </p>

                <div className="text-sm text-gray-700 space-y-1">
                  <p>
                    ⏰ {formatDateTime(b.startTime)} → {formatDateTime(b.endTime)}
                  </p>
                  <p>💰 Price: ₹{b.serviceId?.price ?? "N/A"}</p>
                  <p>⏳ Duration: {b.serviceId?.durationMinutes ?? "N/A"} mins</p>
                </div>

                {/* Status Badge */}
                <div className="pt-2">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      getStatus(b.endTime) === "Completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {getStatus(b.endTime)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 bg-white shadow-md rounded-full p-2 z-10 hover:bg-gray-100"
        >
          <ChevronRight className="w-5 h-5 text-gray-700" />
        </button>
      </div>
    </div>
  );
};

export default UserBookings;
