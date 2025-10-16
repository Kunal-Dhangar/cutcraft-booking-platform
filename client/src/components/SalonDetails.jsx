"use client";
import { motion } from "framer-motion";

import { useEffect, useState } from "react";
import ServiceCard from "./ServiceCard";
import api from "../services/api";

const SalonDetails = ({ salon, onBack, onBookService }) => {
  const [nextAvailableMap, setNextAvailableMap] = useState({});
  const [loadingMap, setLoadingMap] = useState({});

  // Fetch next slot safely
  const fetchNextSlotForService = async (serviceId) => {
    setLoadingMap((prev) => ({ ...prev, [serviceId]: true }));
    try {
      const res = await api.get(
        `/api/bookings/next-slot/${salon._id}/${serviceId}`
      );
      const data = res.data;
      console.log("🔍 Next slot API response:", data);

      setNextAvailableMap((prev) => ({
        ...prev,
        [serviceId]: data?.slot || null, // ✅ correctly store slot
      }));
    } catch (err) {
      console.error("Error fetching next slot for service:", serviceId, err);
      setNextAvailableMap((prev) => ({ ...prev, [serviceId]: null }));
    } finally {
      setLoadingMap((prev) => ({ ...prev, [serviceId]: false }));
    }
  };

  const fetchAllNextSlots = async () => {
    if (!salon?.services) return;
    await Promise.all(
      salon.services.map((s) => fetchNextSlotForService(s._id))
    );
  };

  useEffect(() => {
    fetchAllNextSlots();
  }, [salon]);

  const handleBook = async (serviceId) => {
    const success = await onBookService(serviceId);
    if (success) {
      // ✅ refresh all slots after a booking (so queue positions update correctly)
      fetchAllNextSlots();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={onBack}
        className="flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 mb-6 transition-colors duration-200"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        <span className="font-medium">Back to Salons</span>
      </button>

      {/* Salon Header */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
        <div className="relative h-64 md:h-80">
          <img
            src={salon.images[0] || "/placeholder.svg"}
            alt={salon.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/30"></div>
          <div className="absolute bottom-6 left-6 text-white">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              {salon.name}
            </h1>
            <p className="text-lg opacity-90">{salon.address}</p>
            {/* ✅ show opening hours */}
            <p className="text-sm opacity-80">
              Open: {salon.openingTime} - {salon.closingTime}
            </p>
          </div>
        </div>
      </div>

      {/* Services */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Available Services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {salon.services.map((service, index) => (
          <motion.div
            key={service._id}
            initial={{ opacity: 0, x: 100 }} // start hidden & shifted right
            animate={{ opacity: 1, x: 0 }}  // slide in to normal
            transition={{
              duration: 0.6,
              ease: "easeOut",
              delay: index * 0.15, // staggered effect
            }}
          >
            <ServiceCard
              salonId={salon._id}
              service={service}
              nextAvailable={nextAvailableMap[service._id]}
              loading={loadingMap[service._id]}
              onBook={handleBook}
              openingTime={salon.openingTime}
              closingTime={salon.closingTime}
            />
          </motion.div>
        ))}
      </div>
      </div>
    </div>
  );
};

export default SalonDetails;
