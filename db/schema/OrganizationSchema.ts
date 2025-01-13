import mongoose, { Schema, model } from 'mongoose';

const OrganizationSchema = new Schema({
    orgName: {
        type: String,
        required: true,
        trim: true
    },
    orgUserName:{
        type: String,
        required:true
    },
    orgEmail: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    orgWebsite: {
        type: String,
        trim: true
    },
    orgPhone: {
        type: String,
        trim: true
    },
    orgPassword: {
        type: String,
        required: true
    },
    emailToSend:{
        type: String,
        required: true
    },
    googleLinkedId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gmail'
    }
});

export const Organization = mongoose.models.Organization || model('Organization', OrganizationSchema);
