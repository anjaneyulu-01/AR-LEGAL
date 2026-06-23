import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { ROLES, STAFF_DESIGNATIONS } from '../utils/constants.js';

/**
 * User = any authenticated principal of the platform.
 * Admin and Staff are internal team members; Client users are linked to a
 * Client profile via `clientProfile`. Designation/qualification/bio power the
 * public Team page for internal staff.
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    phone: { type: String, trim: true },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: Object.values(ROLES),
      default: ROLES.STAFF,
      index: true,
    },

    // ----- Staff / team profile (shown publicly for internal members) -----
    designation: { type: String, enum: STAFF_DESIGNATIONS },
    qualification: { type: String, trim: true }, // e.g. "BA LLB", "BBA LLB (Hons.)"
    lawSchool: { type: String, trim: true }, // college / university
    practiceSince: { type: Number }, // year practice began
    previousAssociation: { type: String, trim: true }, // prior chambers / seniors
    experienceYears: { type: Number, min: 0 },
    bio: { type: String, trim: true, maxlength: 1000 },
    photo: { type: String }, // relative path or URL
    isPublic: { type: Boolean, default: false }, // visible on public Team page
    specializations: [{ type: String }],

    // ----- Client linkage -----
    clientProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },

    // ----- Account state -----
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },

    // ----- Password reset -----
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    passwordChangedAt: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, isActive: 1 });
userSchema.index({ isPublic: 1, designation: 1 });

/* ---------- Hooks ---------- */
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date(Date.now() - 1000);
  next();
});

/* ---------- Methods ---------- */
userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.changedPasswordAfter = function changedPasswordAfter(jwtIssuedAt) {
  if (!this.passwordChangedAt) return false;
  return jwtIssuedAt < Math.floor(this.passwordChangedAt.getTime() / 1000);
};

userSchema.methods.createPasswordResetToken = function createPasswordResetToken(expiresMin) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  this.passwordResetExpires = new Date(Date.now() + expiresMin * 60 * 1000);
  return rawToken; // raw token is emailed; only the hash is stored
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  delete obj.passwordChangedAt;
  return obj;
};

const User = mongoose.model('User', userSchema);
export default User;
