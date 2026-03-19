import mongoose from 'mongoose';

const updateSchema = new mongoose.Schema({
  status: { type: String },
  note: { type: String },
  transactionHash: { type: String },
  timestamp: { type: Date, default: Date.now },
});

const illegalReportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: {
      type: String,
      required: true,
      // corruption, encroachment, illegal_construction, public_nuisance, environmental, other
    },
    description: { type: String, required: true },
    location: { type: String, required: true },
    taluka: { type: String, required: true },
    nagarpalika: { type: String, required: true },
    citizenId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    mediaUrls: [{ type: String }],
    isAnonymous: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['SUBMITTED', 'IN_PROGRESS', 'RESOLVED'],
      default: 'SUBMITTED',
    },
    supporters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    updates: [updateSchema],
  },
  { timestamps: true }
);

const IllegalReport = mongoose.model('IllegalReport', illegalReportSchema);
export default IllegalReport;
