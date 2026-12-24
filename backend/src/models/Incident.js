import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema(
  {
    incidentId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        'pothole',
        'garbage',
        'streetlight',
        'drainage',
        'footpath',
        'water_leakage',
        'other',
      ],
      required: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
    geoLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    evidenceImages: [
      {
        url: String,
        publicId: String,
      },
    ],
    relatedReports: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Report',
      },
    ],
    severity: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      default: 'medium',
      index: true,
    },
    priorityScore: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
      index: true,
    },
    priorityFactors: {
      severity: { type: Number, default: 50 },
      damageExtent: { type: Number, default: 50 },
      reportFrequency: { type: Number, default: 10 },
      locationImportance: { type: Number, default: 50 },
      citizenConfirmations: { type: Number, default: 0 },
      explanation: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: [
        'submitted',
        'under_review',
        'assigned',
        'in_progress',
        'resolved',
        'rejected',
      ],
      default: 'submitted',
      index: true,
    },
    assignedDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true,
    },
    assignedAuthority: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    citizenConfirmationCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    confirmedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    comments: [
      {
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        authorName: String,
        text: { type: String, required: true, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    auditLog: [
      {
        action: String,
        actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        details: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

incidentSchema.index({ geoLocation: '2dsphere' });
incidentSchema.index({ status: 1, priorityScore: -1 });

export const Incident = mongoose.model('Incident', incidentSchema);
export default Incident;