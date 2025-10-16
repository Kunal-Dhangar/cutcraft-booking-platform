"use client";

import { useState, useEffect } from "react";

// Utility to format date nicely
const formatDate = (dateString) => {
  if (!dateString) return "Invalid Date";
  const date = new Date(dateString);
  if (isNaN(date)) return "Invalid Date";
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// ✅ helper to check if slot is inside salon hours
const isWithinSalonHours = (slotStart, slotEnd, openingTime, closingTime) => {
  if (!slotStart || !slotEnd || !openingTime || !closingTime) return true;
  const start = new Date(slotStart);

  const [oH, oM] = openingTime.split(":").map(Number);
  const [cH, cM] = closingTime.split(":").map(Number);

  const open = new Date(start);
  open.setHours(oH, oM, 0, 0);

  const close = new Date(start);
  close.setHours(cH, cM, 0, 0);

  return start >= open && start <= close;
};

const ServiceCard = ({
  service,
  salonId,
  nextAvailable, // comes from API -> nextAvailable.slot
  onBook,
  loading,
  openingTime,
  closingTime,
}) => {
  const isValidSlot =
    nextAvailable &&
    isWithinSalonHours(
      nextAvailable.startTime,
      nextAvailable.endTime,
      openingTime,
      closingTime
    );

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden relative">
      {/* Service Image */}
      <div className="relative h-40 overflow-hidden">
        <img
          src={service.imageUrl || "/default-service.jpg"}
          alt={service.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs font-semibold px-2 py-1 rounded-md shadow">
          ₹{service.price}
        </div>
      </div>

      {/* Service Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-800">{service.name}</h3>
        <p className="text-sm text-gray-500 mb-2">{service.description}</p>
        <p className="text-sm text-gray-600 mb-4">
          Duration: {service.durationMinutes} mins
        </p>

        {/* Next Available Slot */}
        {loading ? (
          <p className="text-sm text-gray-500 mb-4">
            Loading next available slot...
          </p>
        ) : nextAvailable ? (
          isValidSlot ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 relative">
              <div className="absolute top-2 right-2 bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded-full shadow">
                ✅
              </div>
              <div className="flex items-center space-x-2">
                <svg
                  className="h-4 w-4 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p className="text-sm font-medium text-green-800">
                    Next Available
                  </p>
                  <p className="text-sm text-green-600">
                    {formatDate(nextAvailable.startTime)} —{" "}
                    {nextAvailable.startTimeFormatted} to{" "}
                    {nextAvailable.endTimeFormatted}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-red-500 mb-4">
              Salon Closed during this slot
            </p>
          )
        ) : (
          <p className="text-sm text-gray-500 mb-4">No available slot</p>
        )}

        {/* Book Button */}
        <button
          onClick={() => onBook(service._id)}
          className="w-full bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
        >
          Book Now
        </button>
      </div>
    </div>
  );
};

export default ServiceCard;
