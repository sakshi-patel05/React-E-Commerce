import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name zaroori hai'], trim: true, maxlength: 80 },
    email: { type: String, required: [true, 'Email zaroori hai'], lowercase: true, trim: true },
    message: { type: String, required: [true, 'Message zaroori hai'], trim: true, maxlength: 2000 },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

contactSchema.set('toJSON', {
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Contact', contactSchema);
