const mongoose = require('mongoose');

const absenceSchema = new mongoose.Schema({
  etudiant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, "L'étudiant est requis"]
  },
  module: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module',
    required: [true, 'Le module est requis']
  },
  date: {
    type: Date,
    required: [true, 'La date est requise'],
    default: Date.now
  },
  duree_heures: {
    type: Number,
    required: [true, 'La durée est requise'],
    min: 1,
    default: 1
  },
  justifiee: {
    type: Boolean,
    default: false
  },
  motif: {
    type: String,
    trim: true
  },
  justificatif: {
    type: String, // chemin vers le fichier
    trim: true
  },
  saisi_par: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  statut: {
    type: String,
    enum: ['en_attente', 'approuvee', 'rejetee'],
    default: 'en_attente'
  }
}, {
  timestamps: true
});

// Index pour les recherches fréquentes
absenceSchema.index({ etudiant: 1, date: -1 });
absenceSchema.index({ module: 1, date: -1 });

module.exports = mongoose.model('Absence', absenceSchema);
