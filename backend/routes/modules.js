const express = require('express');
const router = express.Router();
const Module = require('../models/Module');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// @GET /api/modules
router.get('/', async (req, res) => {
  try {
    const { filiere, semestre, search } = req.query;
    const query = { actif: true };

    if (filiere) query.filiere = filiere;
    if (semestre) query.semestre = semestre;
    if (search) {
      query.$or = [
        { nom: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } }
      ];
    }

    const modules = await Module.find(query)
      .populate('professeur', 'nom prenom email')
      .sort({ nom: 1 });

    res.json({ success: true, count: modules.length, data: modules });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/modules/:id
router.get('/:id', async (req, res) => {
  try {
    const module = await Module.findById(req.params.id)
      .populate('professeur', 'nom prenom email');
    if (!module) return res.status(404).json({ message: 'Module non trouvé' });
    res.json({ success: true, data: module });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/modules
router.post('/', authorize('admin'), async (req, res) => {
  try {
    const module = await Module.create(req.body);
    res.status(201).json({ success: true, data: module });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Code module déjà utilisé' });
    }
    res.status(500).json({ message: error.message });
  }
});

// @PUT /api/modules/:id
router.put('/:id', authorize('admin', 'professeur'), async (req, res) => {
  try {
    const module = await Module.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('professeur', 'nom prenom');

    if (!module) return res.status(404).json({ message: 'Module non trouvé' });
    res.json({ success: true, data: module });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @DELETE /api/modules/:id
router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    const module = await Module.findByIdAndUpdate(
      req.params.id,
      { actif: false },
      { new: true }
    );
    if (!module) return res.status(404).json({ message: 'Module non trouvé' });
    res.json({ success: true, message: 'Module supprimé' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
