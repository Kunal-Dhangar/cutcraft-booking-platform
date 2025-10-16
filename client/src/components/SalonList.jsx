"use client";

import SalonCard from "./SalonCard";

const SalonList = ({ salons, onViewSalon }) => {
   console.log("SalonList received salons:", salons);
   console.log("SalonList received salons:", salons);
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {salons.length > 0 ? "Available Salons" : "No Salons Found"}
        </h2>
        <p className="text-gray-600">
          {salons.length > 0
            ? `Found ${salons.length} salon${salons.length !== 1 ? "s" : ""} near you`
            : "Try adjusting your search criteria"}
        </p>
      </div>

      <div className="overflow-x-auto flex gap-4 snap-x snap-mandatory">
        {salons.map((salon) => (
          <div
            key={salon._id}
            className="flex-shrink-0 w-full md:w-80 lg:w-96 snap-center"
          >
            <SalonCard salon={salon} onViewSalon={onViewSalon} />
          </div>
        ))}
      </div>

    </div>
  );
};

export default SalonList;
