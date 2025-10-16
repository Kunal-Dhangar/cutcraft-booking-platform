"use client"

import { Home, Store, Scissors, Calendar, MapPin, LogOut } from "lucide-react"

export default function BarberNavbar({ barber, onLogout, currentView, onViewChange }) {
  const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "salon", label: "My Salon", icon: Store },
    { id: "services", label: "Services", icon: Scissors },
    { id: "bookings", label: "Bookings", icon: Calendar },
    { id: "nearby", label: "Nearby Salons", icon: MapPin },
  ]

  return (
    <div className="navbar bg-base-100 shadow-lg">
      {/* Left: Brand */}
      <div className="navbar-start">
        <div className="text-xl font-bold text-primary">BarberPro</div>
      </div>

      {/* Center: Desktop Navigation */}
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          {navigationItems.map((item) => {
            const IconComponent = item.icon
            return (
              <li key={item.id}>
                <button
                  onClick={() => onViewChange(item.id)}
                  className={`btn btn-ghost ${
                    currentView === item.id ? "btn-active text-primary font-semibold" : ""
                  }`}
                >
                  <IconComponent size={16} />
                  {item.label}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Right: Profile + Mobile Menu */}
      <div className="navbar-end">
        {/* Profile dropdown */}
        <div className="dropdown dropdown-end">
          <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
            <div className="w-10 rounded-full">
              <img
                alt={barber?.name || "Barber Avatar"}
                src={barber?.profilePicture || "/barber-avatar.jpg"}
                onError={(e) => {
                  if (e.target.src !== window.location.origin + "/barber-avatar.jpg") {
                    e.target.src = "/barber-avatar.jpg"
                  }
                }}
              />
            </div>
          </div>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content bg-white text-gray-800 rounded-box z-50 mt-3 w-64 p-3 shadow-lg max-h-72 overflow-y-auto"
          >
            <li className="menu-title">
              <span className="font-semibold">{barber?.name || "Unknown Barber"}</span>
              <span className="text-xs opacity-60">{barber?.email || "No email provided"}</span>
            </li>
            <li>
              <button onClick={onLogout} className="text-error flex items-center gap-2">
                <LogOut size={16} />
                Logout
              </button>
            </li>
          </ul>
        </div>

        {/* Mobile menu */}
        <div className="dropdown lg:hidden">
          <div tabIndex={0} role="button" className="btn btn-ghost">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </div>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content absolute right-0 bg-white text-gray-800 rounded-box z-50 mt-3 w-56 p-2 shadow-lg max-h-80 overflow-y-auto"
          >
            {navigationItems.map((item) => {
              const IconComponent = item.icon
              return (
                <li key={item.id}>
                  <button
                    onClick={() => onViewChange(item.id)}
                    className={`flex items-center gap-2 w-full text-left ${
                      currentView === item.id
                        ? "bg-blue-100 text-blue-600 font-semibold rounded-md"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    <IconComponent size={16} />
                    {item.label}
                  </button>
                </li>
              )
            })}
          </ul>

        </div>
      </div>
    </div>
  )
}
