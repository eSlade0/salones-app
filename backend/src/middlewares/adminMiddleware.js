// src/middlewares/adminMiddleware.js
import jwt from "jsonwebtoken";

export const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Token requerido" });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: "Token inválido o expirado" });
    
    // Verificar que sea admin (rol_id = 1)
    if (user.role !== 1) {
      return res.status(403).json({ error: "Acceso denegado. Se requieren permisos de administrador" });
    }
    
    req.user = user;
    next();
  });
};
