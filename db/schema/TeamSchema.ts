import mongoose, { Schema, model } from 'mongoose';

const TeamSchema = new Schema({
    email:{
        type: String,
        required: true,
        unique:true,
        trim: true
    },
    password:{
        type: String,
        required: true
    },
    orgCode: {
        type: String,
        required: true
    },
    role:{
        type: String,
        required: true,
        enum: ["team", "admin"]
    },
    orgId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization',
        required:true
    }
})

export const Team = mongoose.models.Team || model('Team', TeamSchema);