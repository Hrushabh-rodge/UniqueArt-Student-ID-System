import mongoose from 'mongoose';

const orgSchema = new mongoose.Schema({
  name: { type: String, required: true },
  shortCode: { type: String },
  type: { type: String },
  address: { type: String },
  template: { type: String, default: 'classic' },
  academicYear: { type: String },
  token: { type: String, required: true, unique: true },
  expiry: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  studentCount: { type: Number, default: 0 },
  nextIdSequence: { type: Number, default: 1 },
  customTemplate: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

orgSchema.set('toJSON', { virtuals: true });
orgSchema.set('toObject', { virtuals: true });

export default mongoose.model('Organization', orgSchema);