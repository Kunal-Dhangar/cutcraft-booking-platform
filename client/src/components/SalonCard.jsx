"use client";

const SalonCard = ({salonId, salon, onViewSalon }) => {
  console.log("SalonCard props:", salon);
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col
  h-[400px] sm:h-[420px] md:h-[450px] lg:h-[480px]">

  {/* Salon Image */}
  <div className="relative h-40 sm:h-44 md:h-48 lg:h-52 overflow-hidden">
    <img
      src={salon.images[0] || "/placeholder.svg"}
      alt={salon.name}
      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
    />
    {/* Rating badge */}
    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1">
      <div className="flex items-center space-x-1">
        <svg className="h-4 w-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921..." />
        </svg>
        <span className="text-sm font-medium text-gray-700">{salon.rating || 0}</span>
      </div>
    </div>
  </div>

  {/* Salon Info */}
  <div className="p-4 sm:p-5 md:p-6 flex flex-col flex-1">
    <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 line-clamp-1">{salon.name}</h3>
    <p className="text-gray-600 text-sm mb-2 line-clamp-2">{salon.address}</p>

    <div className="flex items-center justify-between text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
      <span>{salon.openTime} - {salon.closeTime}</span>
      {salon.distance && <span>{salon.distance}</span>}
    </div>

    {/* Reviews */}
    <div className="flex items-center mb-3 sm:mb-4">
      <div className="flex items-center space-x-1">
        {[...Array(5)].map((_, i) => (
          <svg
            key={i}
            className={`h-3 sm:h-4 w-3 sm:w-4 ${i < Math.floor(salon.rating || 0) ? "text-yellow-400" : "text-gray-300"}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921..." />
          </svg>
        ))}
      </div>
      <span className="ml-2 text-xs sm:text-sm text-gray-600">({salon.reviews || 0} reviews)</span>
    </div>

    {/* Button pinned bottom */}
    <div className="mt-auto">
      <button
        onClick={() => onViewSalon(salon)}
        className="w-full bg-indigo-600 text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg hover:bg-indigo-700 transition-colors duration-200 font-medium text-sm sm:text-base"
      >
        View Services
      </button>
    </div>
  </div>
</div>
  );
};

export default SalonCard;
