// const express = require('express')// method-1
import express from "express"; // method-2
import dotenv from "dotenv";
import connectDB, { sequelize } from "./config/database.js";
import userRoute from "./routes/userRoute.js";
import messageRoute from "./routes/messageRoute.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { app, server } from "./socket/socket.js";
// Import associations to ensure they are set up
import "./models/associations.js";

dotenv.config({});


const PORT = process.env.PORT || 5000;

// middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
const corsOption = {
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true
};
app.use(cors(corsOption));


// routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/message", messageRoute);
app.use("/uploads", express.static("uploads"));


server.listen(PORT, async () => {
    await connectDB();
    // Sync all models
    // await sequelize.sync({ force: false }); // Enable this if you want to create tables automatically. set force: true to drop and recreate.
    await sequelize.sync({ alter: true });
    console.log(`Server listen at prot ${PORT}`);
});

