require('dotenv').config(); // ✅ Load .env variables first

const express = require('express');
const mongoose = require('mongoose');
const cookieParser=require("cookie-parser");


const cors = require('cors');

const app = express();

app.use(express.json());
app.use(cookieParser())

app.use(cors({
    origin: "http://localhost:5173",  // frontend URL
    credentials: true                 // allow cookies (for JWT)
}));


const authRoutes = require("./routes/auth");
const salonRoutes=require("./routes/salon")
const bookingRoutes=require("./routes/booking")
const barberRoutes=require("./routes/barber")
const dashboardRoutes=require("./routes/dashboardRoutes")

const servicesRoutes=require("./routes/services");


app.use("/api/auth", authRoutes);

app.use("/api/services",servicesRoutes);

app.use("/api/salons",salonRoutes);

app.use("/api/bookings",bookingRoutes);

app.use("/api/barber",barberRoutes);

app.use("/api/dashboard",dashboardRoutes);



// Connect MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(5000, () => console.log("Server running on port 5000"));
  })
  .catch((err) => console.log(err));
