import mongoose, { model } from 'mongoose'

const GmailSchema = new mongoose.Schema({
    refreshToken:{
        type: String,
        required: true
    },
    orgId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization',
        required: true
    }
})

export const Gmail = mongoose.models.Gmail || model('Gmail', GmailSchema);