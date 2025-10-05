import { favoritosService } from '../services/favoritos.service.js';

// Obtener favoritos del cliente
export const getFavoritosCliente = async (req, res) => {
  try {
    const clienteId = req.user.id;
    const favoritos = await favoritosService.getFavoritosByCliente(clienteId);
    res.json(favoritos);
  } catch (error) {
    console.error('Error en getFavoritosCliente:', error);
    res.status(500).json({ error: error.message });
  }
};

// Agregar salón a favoritos
export const addFavorito = async (req, res) => {
  try {
    const clienteId = req.user.id;
    const { salon_id } = req.body;

    if (!salon_id) {
      return res.status(400).json({ error: 'El salon_id es obligatorio' });
    }

    // Verificar que el salón existe
    const { pool } = await import('../db.js');
    const salonResult = await pool.query('SELECT id FROM salones WHERE id = $1', [salon_id]);
    
    if (salonResult.rows.length === 0) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    const favorito = await favoritosService.addFavorito(clienteId, salon_id);
    
    res.status(201).json({
      message: 'Salón agregado a favoritos',
      favorito
    });
  } catch (error) {
    console.error('Error en addFavorito:', error);
    
    // Si ya existe el favorito, retornar 409 (Conflict)
    if (error.message.includes('ya existe')) {
      return res.status(409).json({ error: error.message });
    }
    
    res.status(500).json({ error: error.message });
  }
};

// Eliminar salón de favoritos
export const removeFavorito = async (req, res) => {
  try {
    const clienteId = req.user.id;
    const { salonId } = req.params;

    await favoritosService.removeFavorito(clienteId, salonId);
    
    res.json({ message: 'Salón eliminado de favoritos' });
  } catch (error) {
    console.error('Error en removeFavorito:', error);
    
    if (error.message === 'Favorito no encontrado') {
      return res.status(404).json({ error: error.message });
    }
    
    res.status(500).json({ error: error.message });
  }
};

// Verificar si un salón está en favoritos
export const checkFavorito = async (req, res) => {
  try {
    const clienteId = req.user.id;
    const { salonId } = req.params;

    const esFavorito = await favoritosService.checkFavorito(clienteId, salonId);
    
    res.json({ esFavorito });
  } catch (error) {
    console.error('Error en checkFavorito:', error);
    res.status(500).json({ error: error.message });
  }
};

// Toggle favorito (agregar o quitar)
export const toggleFavorito = async (req, res) => {
  try {
    const clienteId = req.user.id;
    const { salon_id } = req.body;

    if (!salon_id) {
      return res.status(400).json({ error: 'El salon_id es obligatorio' });
    }

    // Verificar que el salón existe
    const { pool } = await import('../db.js');
    const salonResult = await pool.query('SELECT id FROM salones WHERE id = $1', [salon_id]);
    
    if (salonResult.rows.length === 0) {
      return res.status(404).json({ error: 'Salón no encontrado' });
    }

    const result = await favoritosService.toggleFavorito(clienteId, salon_id);
    
    res.json({
      message: result.accion === 'agregado' 
        ? 'Salón agregado a favoritos' 
        : 'Salón eliminado de favoritos',
      esFavorito: result.esFavorito,
      accion: result.accion
    });
  } catch (error) {
    console.error('Error en toggleFavorito:', error);
    res.status(500).json({ error: error.message });
  }
};