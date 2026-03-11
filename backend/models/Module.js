const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema({
  nom: {
    type: String,
    required: [true, 'Le nom du module est requis'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Le code du module est requis'],
    unique: true,
    uppercase: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  professeur: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  semestre: {
    type: Number,
    min: 1,
    max: 10
  },
  volume_horaire: {
    type: Number,
    default: 0
  },
  filiere: {
    type: String,
    trim: true
  },
  actif: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Module', moduleSchema);
