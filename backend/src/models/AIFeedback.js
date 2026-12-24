import mongoose from 'mongoose';

const aiFeedbackSchema = new mongoose.Schema(
  {
    reportId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      required: true,
      index: true,
    },
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    outcome: {
      type: String,
      enum: [
        'confirmed_correct',
        'corrected_category',
        'corrected_severity',
        'false_detection',
        'incorrect_duplicate',
      ],
      required: true,
      index: true,
    },
    predictedCategory: { type: String, default: '' },
    correctedCategory: { type: String, default: '' },
    predictedSeverity: { type: String, default: '' },
    correctedSeverity: { type: String, default: '' },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    approvedForTraining: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

export const AIFeedback = mongoose.model('AIFeedback', aiFeedbackSchema);
export default AIFeedback;