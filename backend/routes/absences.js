const express = require('express');
const router = express.Router();
const Absence = require('../models/Absence');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// @GET /api/absences
router.get('/', async (req, res) => {
  try {
    const { etudiant, module, justifiee, statut, dateDebut, dateFin, page = 1, limit = 20 } = req.query;
    const query = {};

    // Étudiant voit seulement ses propres absences
    if (req.user.role === 'etudiant') {
      query.etudiant = req.user._id;
    } else {
      if (etudiant) query.etudiant = etudiant;
    }

    if (module) query.module = module;
    if (justifiee !== undefined) query.justifiee = justifiee === 'true';
    if (statut) query.statut = statut;
    if (dateDebut || dateFin) {
      query.date = {};
      if (dateDebut) query.date.$gte = new Date(dateDebut);
      if (dateFin) query.date.$lte = new Date(dateFin);
    }

    const total = await Absence.countDocuments(query);
    const absences = await Absence.find(query)
      .populate('etudiant', 'nom prenom email numero_etudiant')
      .populate('module', 'nom code')
      .populate('saisi_par', 'nom prenom')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ date: -1 });

    res.json({
      success: true,
      count: absences.length,
      total,
      pages: Math.ceil(total / limit),
      data: absences
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/absences/stats — Statistiques globales
router.get('/stats', authorize('admin', 'professeur'), async (req, res) => {
  try {
    const { module, dateDebut, dateFin } = req.query;
    const match = {};
    if (module) match.module = require('mongoose').Types.ObjectId(module);
    if (dateDebut || dateFin) {
      match.date = {};
      if (dateDebut) match.date.$gte = new Date(dateDebut);
      if (dateFin) match.date.$lte = new Date(dateFin);
    }

    const stats = await Absence.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          justifiees: { $sum: { $cond: ['$justifiee', 1, 0] } },
          non_justifiees: { $sum: { $cond: ['$justifiee', 0, 1] } },
          heures_total: { $sum: '$duree_heures' }
        }
      }
    ]);

    const parModule = await Absence.aggregate([
      { $match: match },
      { $group: { _id: '$module', total: { $sum: 1 }, heures: { $sum: '$duree_heures' } } },
      { $lookup: { from: 'modules', localField: '_id', foreignField: '_id', as: 'module' } },
      { $unwind: '$module' },
      { $project: { nom: '$module.nom', code: '$module.code', total: 1, heures: 1 } },
      { $sort: { total: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || { total: 0, justifiees: 0, non_justifiees: 0, heures_total: 0 },
        par_module: parModule
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/absences/:id
router.get('/:id', async (req, res) => {
  try {
    const absence = await Absence.findById(req.params.id)
      .populate('etudiant', 'nom prenom email')
      .populate('module', 'nom code');
    if (!absence) return res.status(404).json({ message: 'Absence non trouvée' });
    res.json({ success: true, data: absence });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/absences
router.post('/', authorize('admin', 'professeur'), async (req, res) => {
  try {
    const absence = await Absence.create({
      ...req.body,
      saisi_par: req.user._id
    });

    const populated = await Absence.findById(absence._id)
      .populate('etudiant', 'nom prenom')
      .populate('module', 'nom code');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @PUT /api/absences/:id
router.put('/:id', authorize('admin', 'professeur'), async (req, res) => {
  try {
    const absence = await Absence.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('etudiant', 'nom prenom').populate('module', 'nom code');

    if (!absence) return res.status(404).json({ message: 'Absence non trouvée' });
    res.json({ success: true, data: absence });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @DELETE /api/absences/:id
router.delete('/:id', authorize('admin'), async (req, res) => {
  try {
    const absence = await Absence.findByIdAndDelete(req.params.id);
    if (!absence) return res.status(404).json({ message: 'Absence non trouvée' });
    res.json({ success: true, message: 'Absence supprimée' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @PATCH /api/absences/:id/justifier
router.patch('/:id/justifier', authorize('admin'), async (req, res) => {
  try {
    const absence = await Absence.findByIdAndUpdate(
      req.params.id,
      { justifiee: true, motif: req.body.motif, statut: 'approuvee' },
      { new: true }
    );
    if (!absence) return res.status(404).json({ message: 'Absence non trouvée' });
    res.json({ success: true, data: absence });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
