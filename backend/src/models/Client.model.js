import mongoose from 'mongoose';

/**
 * Client = the firm's customer record. A Client may optionally have a linked
 * User account (role: client) for portal access. Public case tracking is keyed
 * on caseNumber + this.phone, so phone is indexed.
 */
const clientSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Client name is required'], trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: {
      type: String,
      required: [true, 'Client phone is required'],
      trim: true,
      index: true,
    },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    company: { type: String, trim: true },
    type: { type: String, enum: ['Individual', 'Corporate'], default: 'Individual' },
    notes: { type: String, trim: true },

    // Linked portal login (created on demand by admin/staff)
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

clientSchema.index({ name: 'text', company: 'text', email: 'text' });

// Virtual: cases belonging to this client
clientSchema.virtual('cases', {
  ref: 'Case',
  localField: '_id',
  foreignField: 'client',
});

clientSchema.set('toJSON', { virtuals: true });
clientSchema.set('toObject', { virtuals: true });

const Client = mongoose.model('Client', clientSchema);
export default Client;
