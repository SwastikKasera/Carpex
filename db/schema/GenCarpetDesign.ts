import mongoose, { model } from "mongoose";

const GenCarpetDesign = new mongoose.Schema({
    url: {
        type: String,
        required: true
    },
    orgId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Organization'
    },
    customprompt: {
        type: String,
    }
},{
    timestamps: true
})

export const GenCarpetDesigns = mongoose.models.GenCarpetDesign || model('GenCarpetDesign', GenCarpetDesign);