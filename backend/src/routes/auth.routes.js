// src/routes/auth.routes.js
import { Router } from "express";
import { registerUser, loginUser } from "../controllers/auth.controller.js";
import { uploadDNI, handleUploadError } from "../middlewares/uploadMiddleware.js";

const router = Router();

// Ruta de registro - con middleware de multer para archivos
router.post("/register", uploadDNI, handleUploadError, registerUser);

// Ruta de login - sin cambios
router.post("/login", loginUser);

export default router;