import { Calendar, Scissors, Store } from "lucide-react"

export default function DashboardOverview({ barberData }) {
  return (
    <div className="space-y-6">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl mb-4">Welcome back, {barberData.name}!</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="stat bg-primary/10 rounded-lg">
              <div className="stat-figure text-primary">
                <Calendar size={32} />
              </div>
              <div className="stat-title">Total Bookings</div>
              <div className="stat-value text-primary">{barberData.bookings.length}</div>
            </div>
            <div className="stat bg-success/10 rounded-lg">
              <div className="stat-figure text-success">
                <Scissors size={32} />
              </div>
              <div className="stat-title">Active Services</div>
              <div className="stat-value text-success">{barberData.services.length}</div>
            </div>
            <div className="stat bg-secondary/10 rounded-lg">
              <div className="stat-figure text-secondary">
                <Store size={32} />
              </div>
              <div className="stat-title">Salon Status</div>
              <div className="stat-value text-secondary">{barberData.salon ? "Active" : "Not Created"}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
