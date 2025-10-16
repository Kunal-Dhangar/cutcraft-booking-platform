"use client"

const WelcomeBanner = ({ user }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-lg overflow-hidden">
        <div className="px-6 py-8 sm:px-8 sm:py-12">
          <div className="max-w-3xl">
            {/* ✅ Safe access with optional chaining */}
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Welcome back, {user?.name || "Guest"}
            </h1>

            <p className="text-xl text-indigo-100 mb-6">
              Ready for your next appointment? Let's find the perfect salon for you!
            </p>

            {/* ✅ Check before rendering booking info */}
            {user?.nextBooking && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 mb-6">
                <h3 className="text-lg font-semibold text-white mb-2">Your Next Booking</h3>
                <div className="text-indigo-100">
                  <p className="font-medium">{user.nextBooking.service}</p>
                  <p className="text-sm">at {user.nextBooking.salon}</p>
                  <p className="text-sm">{user.nextBooking.date}</p>
                </div>
              </div>
            )}

            <button className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors duration-200">
              Book New Appointment
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WelcomeBanner
