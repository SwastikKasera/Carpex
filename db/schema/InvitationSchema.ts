import mongoose, { model } from "mongoose";

const InvitationSchema = new mongoose.Schema(
  {
    invitationName: {
      type: String,
      required: true,
    },
    invitationEmailTemplateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "EmailTemplate",
      required: true,
    },
    invitationList: [
      {
        buyerId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Buyer",
          required: true,
        },
        invitationStatus: {
          type: String,
          enum: ["pending", "accepted", "rejected"],
          default: "pending",
        },
        invitationSeen: {
          type: Boolean,
          default: false,
        },
      },
    ],
    orgId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: true,
    }
  },
  {
    timestamps: true,
  }
);

export const Invitation = mongoose.models.Invitation || model("Invitation", InvitationSchema);
