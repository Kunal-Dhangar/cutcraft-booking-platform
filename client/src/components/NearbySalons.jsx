"use client";

import { useEffect, useState } from "react";
import api from "../services/api";

const NearbySalons = ({ onViewSalon }) => {
  const [salons, setSalons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        try {
          const res = await api.get(
            `/api/salons/nearby?latitude=${lat}&longitude=${lng}&maxDistance=5000`
          );
          console.log("Fetched salons from API:", res.data);
          setSalons(res.data);
        } catch (err) {
          console.error(err);
          setError("Failed to fetch salons");
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error(err);
        setError("Location access denied");
        setLoading(false);
      }
    );
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-40">
        <div className="border-t-4 border-green-600 border-solid rounded-full w-12 h-12 animate-spin"></div>
      </div>
    );

  if (error) return <p className="text-red-500 text-center">{error}</p>;

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Nearby Salons</h2>
      {salons.length === 0 ? (
        <p className="text-center text-gray-500">No salons found nearby</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {salons.map((salon) => (
            <div key={salon._id} className="card bg-base-100 shadow-xl">
              <figure>
                <img
                  src={salon.images[0] || "/placeholder.svg"}
                  alt={salon.name}
                  className="h-48 w-full object-cover"
                />
              </figure>
              <div className="card-body">
                <h3 className="card-title">{salon.name}</h3>
                <p className="text-sm text-base-content/70">{salon.address}</p>
                {salon.rating && (
                  <div className="flex items-center gap-2 mb-2">
                    <div className="rating rating-sm">
                      <input
                        type="radio"
                        name={`rating-${salon._id}`}
                        className="mask mask-star-2 bg-orange-400"
                        readOnly
                      />
                    </div>
                    <span className="text-sm font-medium">{salon.rating}</span>
                  </div>
                )}
                <div className="card-actions justify-end">
                  {onViewSalon && (
                    <button
                      className="btn btn-primary"
                      onClick={() => onViewSalon(salon)}
                    >
                      View Services
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NearbySalons;
