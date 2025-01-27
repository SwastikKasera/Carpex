import mongoose from "mongoose";

const EmailSchema = new mongoose.Schema({
    to: {
        type: String,
        required: true
    },
    from: {
        type: String,
    },
    cc: {
        type: [String],
    },
    subject: {
        type: String,
    },
    html: {
        type: String,
    },
    emailSent:{
        type: Boolean,
        default: false
    },
    emailSeen:{
        type: Boolean,
        default: false
    },
    pdfSeen:{
        type: Boolean,
        default: false
    },
    pdfDownloaded:{
        type: Boolean,
        default: false
    },
    pdflink:{
        type: String,
    },
    emailTemplateId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EmailTemplate'
    },
    buyerId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Buyer"
    },
    agentId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Agent"
    },
    workflowId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workflow'
    },
    orgId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization'
    },
    followUpEmailId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Email'
    },
    isDeleted: {
        type: Boolean,
        required:true,
        default:false
    }
}, {
    timestamps: true
})

export const Email = mongoose.models.Email || mongoose.model('Email', EmailSchema);