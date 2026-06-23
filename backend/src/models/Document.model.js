import mongoose from 'mongoose';
import { DOCUMENT_CATEGORIES } from '../utils/constants.js';

/**
 * Document metadata. The binary lives on disk (src/uploads) today; `storageKey`
 * + `provider` make the record S3-ready without a schema change.
 */
const documentSchema = new mongoose.Schema(
  {
    case: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Case',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: DOCUMENT_CATEGORIES, default: 'Other', index: true },

    originalName: { type: String, required: true },
    fileName: { type: String, required: true }, // stored name on disk
    storageKey: { type: String, required: true }, // relative path / future S3 key
    provider: { type: String, enum: ['local', 's3'], default: 'local' },
    mimeType: { type: String },
    size: { type: Number }, // bytes

    description: { type: String, trim: true },
    visibleToClient: { type: Boolean, default: false },

    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

documentSchema.index({ case: 1, category: 1 });

const Document = mongoose.model('Document', documentSchema);
export default Document;
