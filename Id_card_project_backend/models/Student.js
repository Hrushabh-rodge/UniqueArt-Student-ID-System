import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  studentName: { type: String, required: true },
  photo: { type: String }, // Base64 or URL
  idNumber: { type: String, unique: true },
  rollNo: { type: String, required: false },
  schoolCollegeName: { type: String },
  className: { type: String, required: false },
  division: { type: String },
  contactNo: { type: String, required: false },
  parentContactNo: { type: String },
  email: { type: String },
  bloodGroup: { type: String },
  address: { type: String },
  academicYear: { type: String },
  orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  snapshotTemplate: { type: Object }, // Store the design at time of registration
  status: { type: String, enum: ['active', 'pending'], default: 'active' },
  submittedAt: { type: Date, default: Date.now }
}, { strict: false });

studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

export default mongoose.models.Student || mongoose.model('Student', studentSchema);
