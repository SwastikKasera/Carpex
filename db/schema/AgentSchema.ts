import mongoose, { Schema, model } from 'mongoose';

const AgentSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    buyerIds: {
        type: [mongoose.Schema.Types.ObjectId],
        ref: 'Buyer'
    },
    address: {
        type: String,
    },
    state: {
        type: String,
    },
    district: {
        type: String,
    },
    phone: {
        type: String,
        required: true
    },
    orgId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization'
    },
    isDeleted: {
        type: Boolean,
        required:true,
        default:false
    }
}, {
    timestamps: true
})

export const Agents = mongoose.models.Agent || model('Agent', AgentSchema);
