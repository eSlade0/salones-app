import { Router } from "express";
import { registerUser, loginUser, cambiarPassword } from "../controllers/auth.controller.js";
import { uploadDNI, handleUploadError } from "../middlewares/uploadMiddleware.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

const router = Router();

// Ruta de registro - con middleware de multer para archivos
router.post("/register", uploadDNI, handleUploadError, registerUser);

// Ruta de login - sin cambios
router.post("/login", loginUser);

// Ruta para cambiar contraseña
router.post("/change-password", verifyToken, cambiarPassword);

export default router;
