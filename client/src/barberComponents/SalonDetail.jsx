import { useEffect, useState } from "react"
import axios from "axios"

export default function SalonDetails({ salonId }) {
  const [salon, setSalon] = useState(null)

  useEffect(() => {
    if (salonId) {
      axios.get(`/api/salon/${salonId}`)
        .then(res => setSalon(res.data))
        .catch(err => console.error(err))
    }
  }, [salonId])

  if (!salon) return <p>Loading...</p>

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow space-y-4">
      <h2 className="text-2xl font-bold">{salon.name}</h2>
      <p className="text-gray-600">{salon.address}</p>
      <p>{salon.description}</p>
      {salon.photoUrl && (
        <img src={salon.photoUrl} alt={salon.name} className="mt-4 w-full h-64 object-cover rounded" />
      )}
    </div>
  )
}
