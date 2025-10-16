"use client"

import { useState, useEffect } from "react"
import { Plus, Edit, Trash2, Eye, EyeOff, Loader2 } from "lucide-react"
import axios from "axios"
import { useToast } from "@/context/ToastContext"
import api from "@/services/api"

export default function ServiceManagement({ barberData, setBarberData, token }) {
  const [isAddingService, setIsAddingService] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [loading, setLoading] = useState(false) // 🔥 for fetching
  const [saving, setSaving] = useState(false) // 🔥 for saving/updating/deleting
  const [previewImage, setPreviewImage] = useState(null)

  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    price: "",
    durationMinutes: "",
    category: "",
    image: null,
    isActive: true,
  })

  const { showToast } = useToast()

  const serviceCategories = [
    "Haircut",
    "Beard Trim",
    "Shave",
    "Hair Styling",
    "Hair Coloring",
    "Hair Treatment",
    "Facial",
    "Other",
  ]

  // ✅ Fetch services
  useEffect(() => {
    const fetchServices = async () => {
      if (!barberData.salon?._id) return
      try {
        setLoading(true)
        const res = await api.get(`/api/services/${barberData.salon._id}/services`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setBarberData((prev) => ({ ...prev, services: res.data.services }))
      } catch (err) {
        showToast(err.response?.data?.message || "Failed to fetch services ❌", "error")
      } finally {
        setLoading(false)
      }
    }
    fetchServices()
  }, [barberData.salon?._id, token])

  const resetForm = () => {
    setServiceForm({
      name: "",
      description: "",
      price: "",
      durationMinutes: "",
      category: "",
      image: null,
      isActive: true,
    })
    setPreviewImage(null)
  }

  const handleInputChange = (field, value) => {
    setServiceForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setServiceForm((prev) => ({ ...prev, image: file }))
      setPreviewImage(URL.createObjectURL(file))
    }
  }

  const handleAddService = () => {
    setIsAddingService(true)
    setEditingService(null)
    resetForm()
  }

  const handleEditService = (service) => {
    setEditingService(service._id)
    setIsAddingService(true)
    setServiceForm({
      name: service.name,
      description: service.description,
      price: service.price,
      durationMinutes: service.durationMinutes,
      category: service.category,
      image: null,
      isActive: service.isActive,
    })
    setPreviewImage(service.imageUrl)
  }

  const handleSaveService = async () => {
    try {
      setSaving(true)
      const formData = new FormData()
      formData.append("name", serviceForm.name)
      formData.append("description", serviceForm.description)
      formData.append("price", serviceForm.price)
      formData.append("durationMinutes", serviceForm.durationMinutes)
      formData.append("category", serviceForm.category)
      formData.append("isActive", serviceForm.isActive)
      if (serviceForm.image) formData.append("image", serviceForm.image)

      let res
      if (editingService) {
        res = await api.patch(`/api/services/update/service/${editingService}`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setBarberData((prev) => ({
          ...prev,
          services: prev.services.map((s) =>
            s._id === editingService ? res.data.service : s
          ),
        }))
        showToast("Service updated successfully ✅", "success")
      } else {
        res = await api.post(`/api/services/create/service`, formData, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setBarberData((prev) => ({
          ...prev,
          services: [...prev.services, res.data.service],
        }))
        showToast("Service created successfully 🎉", "success")
      }

      setIsAddingService(false)
      setEditingService(null)
      resetForm()
    } catch (err) {
      showToast(err.response?.data?.msg || "Failed to save service ❌", "error")
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm("Are you sure you want to delete this service?")) return
    try {
      setSaving(true)
      await api.delete(`/api/services/services/${serviceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setBarberData((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s._id !== serviceId),
      }))
      showToast("Service deleted 🗑️", "success")
    } catch {
      showToast("Failed to delete service ❌", "error")
    } finally {
      setSaving(false)
    }
  }

  const handleToggleServiceStatus = async (service) => {
    try {
      setSaving(true)
      const res = await api.patch(
        `/api/services/update/service/${service._id}`,
        { isActive: !service.isActive },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setBarberData((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s._id === service._id ? res.data.service : s
        ),
      }))
      showToast(
        service.isActive ? "Service deactivated ❌" : "Service activated ✅",
        "success"
      )
    } catch {
      showToast("Failed to update service status ❌", "error")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 relative">
      {/* 🔥 Fullscreen Loader Overlay */}
      {(loading || saving) && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
          <Loader2 className="w-10 h-10 text-white animate-spin" />
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Service Management</h2>
        <button onClick={handleAddService} className="btn btn-primary btn-sm flex items-center gap-2">
          <Plus size={16} /> Add Service
        </button>
      </div>

      {/* Services List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {barberData.services?.map((service) => (
          <div key={service._id} className="card bg-base-100 shadow-md p-4">
            <img
              src={service.imageUrl}
              alt={service.name}
              className="w-full h-32 object-cover rounded mb-2"
            />
            <h3 className="font-semibold">{service.name}</h3>
            <p className="text-sm">{service.description}</p>
            <p className="font-medium">₹{service.price}</p>
            <p className="text-sm">{service.durationMinutes} min</p>
            <p className="badge badge-outline">{service.category}</p>
            <div className="flex gap-2 mt-2">
              <button className="btn btn-sm" onClick={() => handleEditService(service)}>
                <Edit size={14} /> Edit
              </button>
              <button className="btn btn-sm btn-error" onClick={() => handleDeleteService(service._id)}>
                <Trash2 size={14} /> Delete
              </button>
              <button
                className={`btn btn-sm ${service.isActive ? "btn-success" : "btn-warning"}`}
                onClick={() => handleToggleServiceStatus(service)}
              >
                {service.isActive ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Form */}
      {isAddingService && (
        <div className="mt-6 p-4 border rounded-lg bg-base-200">
          <h3 className="text-lg font-semibold mb-2">
            {editingService ? "Edit Service" : "Add New Service"}
          </h3>

          {/* Form Inputs */}
          <div className="flex flex-col gap-2">
            <input
              type="text"
              placeholder="Service name"
              value={serviceForm.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              className="input input-bordered w-full"
            />

            <textarea
              placeholder="Description"
              value={serviceForm.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className="textarea textarea-bordered w-full"
            />

            <input
              type="number"
              placeholder="Price (₹)"
              value={serviceForm.price}
              onChange={(e) => handleInputChange("price", e.target.value)}
              className="input input-bordered w-full"
            />

            <input
              type="number"
              placeholder="Duration (minutes)"
              value={serviceForm.durationMinutes}
              onChange={(e) => handleInputChange("durationMinutes", e.target.value)}
              className="input input-bordered w-full"
            />

            <select
              value={serviceForm.category}
              onChange={(e) => handleInputChange("category", e.target.value)}
              className="select select-bordered w-full"
            >
              <option value="">Select Category</option>
              {serviceCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="file-input file-input-bordered w-full"
            />

            {previewImage && (
              <img
                src={previewImage}
                alt="Preview"
                className="w-32 h-32 object-cover rounded mt-2"
              />
            )}

            <label className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                checked={serviceForm.isActive}
                onChange={(e) => handleInputChange("isActive", e.target.checked)}
                className="checkbox"
              />
              <span>Active</span>
            </label>

            <div className="flex gap-2 mt-4">
              <button onClick={handleSaveService} className="btn btn-primary btn-sm">
                {editingService ? "Update Service" : "Save Service"}
              </button>
              <button
                onClick={() => {
                  setIsAddingService(false)
                  setEditingService(null)
                  resetForm()
                }}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
