const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nom: { type: String, required: [true, 'Le nom est requis'], trim: true },
  prenom: { type: String, required: [true, 'Le prénom est requis'], trim: true },
  email: { type: String, required: [true, "L'email est requis"], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Email invalide'] },
  password: { type: String, required: [true, 'Le mot de passe est requis'], minlength: 6, select: false },
  role: { type: String, enum: ['admin', 'professeur', 'etudiant'], default: 'etudiant' },
  numero_etudiant: { type: String, trim: true },
  filiere: { type: String, trim: true },
  actif: { type: Boolean, default: true },
  photo: { type: String, default: null }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
