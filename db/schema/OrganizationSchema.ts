import mongoose, { Schema, model } from 'mongoose';

const OrganizationSchema = new Schema({
    orgName: {
        type: String,
        required: true,
        trim: true
    },
    orgCode:{
        type: String,
        required:true,
        unique:true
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
    googleLinkedId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gmail'
    },
    usedStorage:{
        type: Number,
        default:0,
        required:true
    },
    totalStorage:{
        type: Number,
        default: 25000000000
    },
    planType:{
        type: String,
        required: true,
        default:"essential",
        enum: ["basic", "essential", "growth", "enterprise", "custom"]
    },
    accountType:{
        type: String,
        required: true,
        default: "demo",
        enum:["demo", "paid", "block"],
    },
    planExpiresAt:{
        type:Date,
        required: true
    },
    credits:{
        type: Number,
        default: 10
    },
    teamList: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Team'
    }]
}, {
    timestamps: true
});

export const Organization = mongoose.models.Organization || model('Organization', OrganizationSchema);
