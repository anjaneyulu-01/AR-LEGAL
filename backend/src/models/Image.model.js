import mongoose from 'mongoose';

/**
 * Image = a small binary asset (e.g. a team member photo) stored directly in
 * MongoDB Atlas. Kept in its own collection so user/list queries stay light —
 * the bytes are only fetched when the image itself is served.
 *
 * Suitable for avatars and small site images (limited to a couple of MB by the
 * upload middleware, well under MongoDB's 16 MB per-document ceiling). For
 * large files use GridFS instead.
 */
const imageSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number },
    originalName: { type: String },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const Image = mongoose.model('Image', imageSchema);
export default Image;
