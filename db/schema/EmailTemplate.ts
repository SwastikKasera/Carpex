import mongoose from 'mongoose';

const EmailTemplateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    type:{
      type: String,
      enum: ['primary', 'mail_seen', 'mail_not_seen', 'attach_opened', 'attach_not_opened', 'invitation', 'other'],
      required: true,
    },
    orgId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    isDeleted: {
      type: Boolean,
      required:true,
      default:false
    }
  },
  {
    timestamps: true,
  }
);

export const EmailTemplate = mongoose.models.EmailTemplate || mongoose.model('EmailTemplate', EmailTemplateSchema);