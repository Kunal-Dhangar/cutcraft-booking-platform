"use client"

import { useState, useEffect } from "react"
import { useDispatch } from "react-redux"
import { useNavigate } from "react-router-dom"
import { logout } from "../store/authSlice"
import api from "../services/api"

const Navbar = () => {
  const [activeTab, setActiveTab] = useState("home")
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  // Fetch user details
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/api/auth/me", { withCredentials: true })
        setUser(res.data)
      } catch (err) {
        console.error("Error fetching user:", err)
        setError("Failed to fetch user")
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  const handleNavClick = (tab) => {
    setActiveTab(tab)
    if (tab === "home") {
      navigate("/") // go home
    } else {
      navigate(`/${tab}`)
    }
  }

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout", {}, { withCredentials: true })
      dispatch(logout())
      setUser(null)
      navigate("/") // ✅ after logout always go to welcome page
    } catch (err) {
      console.error("Logout failed:", err)
    }
  }

  if (loading) {
    return (
      <div className="bg-white shadow-lg border-b border-gray-200 p-4 text-center">
        Loading...
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="bg-white shadow-lg border-b border-gray-200 p-4 text-center text-red-500">
        {error || "Not authenticated"}
      </div>
    )
  }

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-indigo-600">SalonBook</h1>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {["home", "bookings", "profile"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleNavClick(tab)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    activeTab === tab
                      ? "bg-indigo-100 text-indigo-700"
                      : "text-gray-600 hover:text-indigo-600 hover:bg-gray-50"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* User Profile */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <img
                className="h-8 w-8 rounded-full object-cover"
                src={user.imageUrl || "/placeholder.svg"}
                alt={user.name}
              />
              <span className="text-sm font-medium text-gray-700 hidden sm:block">
                {user.name}
              </span>
            </div>
            <button
              className="text-gray-600 hover:text-red-600 transition-colors duration-200"
              onClick={handleLogout}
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
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
