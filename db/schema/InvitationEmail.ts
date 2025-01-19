import mongoose, { model } from "mongoose";

const InvitationEmailSchema = new mongoose.Schema({
    to: {
        type: String,
        required: true
    },
    emailTemplateId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EmailTemplate',
    },
    subject: {
        type: String,
        required: true
    },
    invitationStatus:{
        type: String,
        enum: ["pending", "accepted", "rejected"],
        default: "pending"
    },
    invitationSeen:{
        type: Boolean,
        default: false
    },
    buyerId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Buyer',
    },
    invitationId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Invitation',
    },
    orgId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization',
        required: true
    },
    isDeleted: {
        type: Boolean,
        required:true,
        default:false
    }
}, {
    timestamps: true
})

export const InvitationEmail = mongoose.models.InvitationEmail || model('InvitationEmail', InvitationEmailSchema)