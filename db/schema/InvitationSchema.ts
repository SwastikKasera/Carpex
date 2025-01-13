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
        buyerEmail:{
          type: [String],
          required: true,
        }
      },
    ],
    scheduleDate: {
      type: String,
      required: true,
    },
    scheduleTime: {
      type: String,
      required: true,
    },
    orgId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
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

export const Invitation = mongoose.models.Invitation || model("Invitation", InvitationSchema);
