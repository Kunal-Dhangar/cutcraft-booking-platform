"use client";
import { useEffect, useState } from "react";

const AvailableServices = ({ salonId, token }) => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch all services for this salon
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch(`/api/salons/${salonId}/services`, {
          headers: {
            Authorization: `Bearer ${token}`, // ✅ authMiddleware requires JWT
          },
        });

        if (!res.ok) throw new Error("Failed to fetch services");

        const data = await res.json();
        setServices(data.services);
      } catch (err) {
        console.error("Error fetching services:", err);
      } finally {
        setLoading(false);
      }
    };

    if (salonId) fetchServices();
  }, [salonId, token]);

  // Get next available slot
  const nextSlot = async (serviceId) => {
    try {
      const res = await fetch(`/api/salons/next-slot/${salonId}/${serviceId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.msg || "Failed to fetch slot");
        return;
      }

      alert(
        `Next available slot:\n${data.assignedStartHHMM} - ${data.assignedEndHHMM}`
      );
    } catch (err) {
      console.error("Error fetching next slot:", err);
      alert("Error fetching next slot");
    }
  };

  // Handle booking (later connect to booking API)
  const handleBookService = (serviceId) => {
    alert(`Booking service ${serviceId}... (Booking API will go here)`);
  };

  if (loading) return <p>Loading services...</p>;

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Available Services</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((service) => (
          <div key={service._id} className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h3 className="card-title">{service.name}</h3>
              <p className="text-base-content/70">{service.description}</p>
              <div className="flex justify-between items-center mt-2">
                <span className="text-lg font-bold text-primary">
                  ₹{service.price}
                </span>
                <span className="badge badge-outline">
                  {service.durationMinutes} min
                </span>
              </div>
              <div className="card-actions justify-end mt-4 gap-2">
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => nextSlot(service._id)}
                >
                  Available Slot
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleBookService(service._id)}
                >
                  Book
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AvailableServices;
