const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// Toutes les routes nécessitent authentification
router.use(protect);

// @GET /api/users — Tous les users (admin + professeur)
router.get('/', authorize('admin', 'professeur'), async (req, res) => {
  try {
    const { role, filiere, search, page = 1, limit = 10 } = req.query;
    const query = { actif: true };

    if (role) query.role = role;
    if (filiere) query.filiere = filiere;
    if (search) {
      query.$or = [
        { nom: { $regex: search, $options: 'i' } },
        { prenom: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      total,
      pages: Math.ceil(total / limit),
      data: users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/users — Créer user (admin)
router.post('/', authorize('admin'), async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email déjà utilisé' });
    }
    res.status(500).json({ message: error.message });
  }
});

// @PUT /api/users/:id — Modifier user
router.put('/:id', async (req, res) => {
  try {
    // Empêcher modification du password via cette route
    delete req.body.password;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });

    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @DELETE /api/users/:id — Désactiver user (soft delete)
router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { actif: false },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
    res.json({ success: true, message: 'Utilisateur désactivé' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/users/stats/overview — Statistiques
router.get('/stats/overview', authorize('admin'), async (req, res) => {
  try {
    const stats = await User.aggregate([
      { $match: { actif: true } },
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
