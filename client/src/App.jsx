import { Routes, Route } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Register from "./pages/Register";
import Login from "./pages/Login";
import UserDashboard from "./components/UserDashboard";
import BarberDashboard from "./pages/BarberDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import SalonBookingApp from "./components/SalonBookingApp";
import Footer from "./components/Footer";

export default function App() {
  return (

    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />

      //Auth required for both dashboards
      <Route
        path="/user-dashboard"
        element={
          <ProtectedRoute>
            <RoleRoute allow={["user"]}>
              <SalonBookingApp/>
              <UserDashboard />

            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/barber-dashboard"
        element={
          <ProtectedRoute>
            <RoleRoute allow={["barber"]}>
              <BarberDashboard />
            </RoleRoute>
          </ProtectedRoute>
        }
      />
    </Routes>

    

  );
}
