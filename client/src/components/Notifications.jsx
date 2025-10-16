const Notifications = () => {
  const notifications = [
    {
      id: 1,
      type: "confirmation",
      message: "Your haircut appointment at Elite Hair Studio is confirmed for Jan 15, 2:00 PM",
    },
    {
      id: 2,
      type: "reminder",
      message: "Reminder: You have a hair coloring appointment tomorrow at 10:00 AM",
    },
  ]

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4">Notifications</h2>
      <div className="space-y-3">
        {notifications.map((notification) => (
          <div key={notification.id} className="alert alert-info">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
            <span>{notification.message}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Notifications
