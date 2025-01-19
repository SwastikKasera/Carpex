import { TableProperties } from 'lucide-react';
import mongoose, { Schema, model } from 'mongoose';

const DesignSchema = new Schema({
  quality: {
    type: String,
    required: true
  },
  designNo: {
    type: String,
    required: true
  },
  groundcolor: {
    type: String,
    required: true
  },
  bordercolor: {
    type: String,
    required: true
  },
  carpetshape: {
    type: String,
    enum: ['round', 'rectangle', 'square'],
    required: true
  },
  carpetsize: {
    type: Object,
    required: true,
    properties:{
      width: {
        type: Number,
        required: true
      },
      height: {
        type: Number,
        required: true
      }
    }
  },
  woolenyarn: {
    type: String,
    required: true
  },
  cottonyarn: {
    type: String,
    required: true
  },
  carpetPic: {
    type: String,
    required: true
  },
  carpetZoomPic: {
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
});

export const Design = mongoose.models.Design || model('Design', DesignSchema);
