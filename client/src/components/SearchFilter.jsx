"use client";

import { useState } from "react";

const SearchFilter = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = () => {
    if (searchTerm.trim()) {
      if (typeof onSearch === "function") {
        onSearch(searchTerm, null);
      } else {
        console.warn("⚠️ onSearch is not provided or not a function");
      }
    }
  };

  const handleLocationSearch = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.");
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        if (typeof onSearch === "function") {
          onSearch(searchTerm, location);
        } else {
          console.warn("⚠️ onSearch is not provided or not a function");
        }
        setIsLoading(false);
      },
      (error) => {
        console.error("Location error:", error);
        alert("Unable to get your location. Please try searching manually.");
        setIsLoading(false);
      }
    );
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Find Your Perfect Salon
        </h2>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by salon name, service, or location..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg
                         focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500
                         transition-colors duration-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg
                         hover:bg-indigo-700 transition-colors duration-200 font-medium"
            >
              Search
            </button>

            <button
              onClick={handleLocationSearch}
              disabled={isLoading}
              className="px-6 py-3 bg-green-600 text-white rounded-lg
                         hover:bg-green-700 transition-colors duration-200
                         font-medium flex items-center space-x-2
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <svg
                  className="animate-spin h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373
                       0 12h4zm2 5.291A7.962 7.962 0
                       014 12H0c0 3.042 1.135 5.824 3
                       7.938l3-2.647z"
                  ></path>
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17.657 16.657L13.414 20.9a1.998
                       1.998 0 01-2.827 0l-4.244-4.243a8
                       8 0 1111.314 0z"
                  ></path>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  ></path>
                </svg>
              )}
              <span>{isLoading ? "Finding..." : "Near Me"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchFilter;
