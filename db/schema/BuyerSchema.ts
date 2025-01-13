import mongoose, { Schema, model } from 'mongoose';

const BuyerSchema = new Schema({

    companyName: {
        type: String,
        required: true
    },
    email:{
        type: [String],
        required: true
    },
    country: {
        type: String,
        required: true
    },
    phone: {
        type: String,
    },
    contactPerson: {
        type: String,
        required: true
    },
    address: {
        type: String,
    },
    agentIds:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Agent',
    }],
    orgId: {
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

export const Buyers = mongoose.models.Buyer || model('Buyer', BuyerSchema);