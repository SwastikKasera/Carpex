import mongoose from 'mongoose';

const WorkflowSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  buyerData: {
    type: [{
      buyerEmail: [String],
      buyerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Buyer'
      },
      agentId: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Agent'
      }],
      agentEmail: [String]
    }],
  },
  agentData: {
    agentIds: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agent'
    }],
    agentEmail: [String]
  },
  designData:{
    type: [{
      designId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Design'
      },
      designPrice: Number,
      designPriceCurrency: String,
      designUnit: String,
    }],
    required: true,
  },
  pdfTemplateId: {
    type: String,
    required: true
  },
  addAgentInCc: {
    type: Boolean,
    default: false,
  },
  sendDirectToAgent: {
    type: Boolean,
    default: false,
  },
  directAgentEmailData: {
    body: {
      type: String,
    },
    subject: {
      type: String,
    }
  },
  scheduleDate: {
    type: Date,
    required: true,
  },
  scheduleTime: {
    type: String,
    required: true,
  },
  emailTemplateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmailTemplate',
    // required: true
  },
  followUp: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
    required: true,
  },
  wantFollowUp: {
    type: Boolean,
    default: false,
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
}, { timestamps: true });

export const Workflow = mongoose.models.Workflow || mongoose.model('Workflow', WorkflowSchema);
