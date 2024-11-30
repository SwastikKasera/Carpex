import mongoose, { Schema, model } from 'mongoose';

const DesignSchema = new Schema({
  quality: {
    type: String,
    required: true
  },
  design: {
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
    enum: ['circluar', 'rectangle', 'square'],
    required: true
  },
  carpetsize: {
    width: {
      type: Number,
      required: true
    },
    height: {
      type: Number,
      required: true
    }
  },
  woolenyarn: {
    type: String,
    required: true
  },
  rate: {
    type: String,
    enum: ['USD', 'EURO', 'POUND', 'INR'],
    required: true
  },
  carpetPic: {
    type: String,
    required: true
  },
  orgId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization'
}
}, {
  timestamps: true
});

export const Design = mongoose.models.Design || model('Design', DesignSchema);
