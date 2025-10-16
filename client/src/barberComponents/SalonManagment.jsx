"use client"

import { useState } from "react"
import { MapPin, X } from "lucide-react"
import api from "@/services/api"

export default function SalonManagement({ barberData, setBarberData }) {
  const [isEditing, setIsEditing] = useState(!barberData.salon)
  const [loadingLocation, setLoadingLocation] = useState(false)
  const [message, setMessage] = useState(null)

  const [salonForm, setSalonForm] = useState({
    name: barberData.salon?.name || "",
    address: barberData.salon?.address || "",
    openTime: barberData.salon?.openTime || "09:00",
    closeTime: barberData.salon?.closeTime || "18:00",
    location: barberData.salon?.location || null,
    photo: null, // single new photo
  })

  const [previewUrl, setPreviewUrl] = useState(null)
  const [existingImage, setExistingImage] = useState(barberData.salon?.images?.[0] || null)

  const handleInputChange = (field, value) => {
    setSalonForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    setSalonForm((prev) => ({ ...prev, photo: file }))
    setPreviewUrl(file ? URL.createObjectURL(file) : null)
  }

  const handleUseLocation = async () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser")
      return
    }

    setLoadingLocation(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        setSalonForm((prev) => ({
          ...prev,
          location: { type: "Point", coordinates: [longitude, latitude] },
        }))
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          )
          const data = await res.json()
          setSalonForm((prev) => ({
            ...prev,
            address: data.display_name || prev.address,
          }))
        } catch (err) {
          console.error("Reverse geocoding failed:", err)
        }
        setLoadingLocation(false)
      },
      (error) => {
        console.error("Error getting location:", error)
        alert("Unable to fetch your location")
        setLoadingLocation(false)
      }
    )
  }

  const handleSaveSalon = async () => {
    try {
      const formData = new FormData()
      formData.append("name", salonForm.name)
      formData.append("address", salonForm.address)
      formData.append("openTime", salonForm.openTime)
      formData.append("closeTime", salonForm.closeTime)
      if (salonForm.location) formData.append("location", JSON.stringify(salonForm.location))
      if (salonForm.photo) formData.append("image", salonForm.photo)

      let response
      if (barberData.salon) {
        response = await api.put(
          `/api/salons/update/salon/${barberData.salon._id}`,
          formData,
          { withCredentials: true, headers: { "Content-Type": "multipart/form-data" } }
        )
      } else {
        response = await api.post("/api/salons/create/salon", formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        })
      }

      setBarberData((prev) => ({ ...prev, salon: response.data.salon }))
      setExistingImage(response.data.salon.images?.[0] || null)
      setPreviewUrl(null)
      setIsEditing(false)
      setMessage(barberData.salon ? "Salon updated successfully ✅" : "Salon created successfully 🎉")
      setTimeout(() => setMessage(null), 3000)
    } catch (err) {
      console.error("Save salon failed:", err)
      setMessage("❌ " + (err.response?.data?.msg || "Failed to save salon"))
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const isFormValid = salonForm.name.trim() && salonForm.address.trim() && salonForm.openTime && salonForm.closeTime

  return (
    <div className="p-4 max-w-2xl mx-auto">
      {message && (
        <div className="toast toast-top toast-center z-50">
          <div className={`alert ${message.startsWith("❌") ? "alert-error" : "alert-success"}`}>
            <span>{message}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="form-control">
          <label className="label"><span className="label-text">Salon Name *</span></label>
          <input
            type="text"
            value={salonForm.name}
            onChange={(e) => handleInputChange("name", e.target.value)}
            className="input input-bordered w-full"
            required
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text">Opening Time *</span></label>
          <input
            type="time"
            value={salonForm.openTime}
            onChange={(e) => handleInputChange("openTime", e.target.value)}
            className="input input-bordered w-full"
            required
          />
        </div>

        <div className="form-control">
          <label className="label"><span className="label-text">Closing Time *</span></label>
          <input
            type="time"
            value={salonForm.closeTime}
            onChange={(e) => handleInputChange("closeTime", e.target.value)}
            className="input input-bordered w-full"
            required
          />
        </div>

        <div className="form-control md:col-span-2">
          <label className="label"><span className="label-text">Address *</span></label>
          <div className="flex flex-col md:flex-row gap-2">
            <input
              type="text"
              value={salonForm.address}
              onChange={(e) => handleInputChange("address", e.target.value)}
              className="input input-bordered flex-1"
              required
            />
            <button type="button" onClick={handleUseLocation} className="btn btn-primary" disabled={loadingLocation}>
              <MapPin size={16} /> {loadingLocation ? "Locating..." : "Use My Location"}
            </button>
          </div>
        </div>

        <div className="form-control md:col-span-2">
          <label className="label"><span className="label-text">Salon Image</span></label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="file-input file-input-bordered w-full"
          />

          <div className="flex gap-4 mt-2">
            {/* Existing image preview */}
            {existingImage && !previewUrl && (
              <div className="relative w-32 h-32">
                <img src={existingImage} alt="Existing" className="w-full h-full object-cover rounded-lg" />
              </div>
            )}

            {/* New image preview */}
            {previewUrl && (
              <div className="relative w-32 h-32">
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                <button
                  type="button"
                  onClick={() => { setPreviewUrl(null); setSalonForm(prev => ({ ...prev, photo: null })) }}
                  className="btn btn-circle btn-sm btn-error absolute top-1 right-1"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          onClick={handleSaveSalon}
          className="btn btn-success w-full md:w-auto"
          disabled={!isFormValid}
        >
          {barberData.salon ? "Update Salon" : "Create Salon"}
        </button>
      </div>
    </div>
  )
}
