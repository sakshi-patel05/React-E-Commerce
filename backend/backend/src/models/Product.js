import mongoose from 'mongoose';

// Fields dummyjson jaise rakhe hain taaki frontend me kam change karna pade
const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title zaroori hai'], trim: true },
    description: { type: String, default: '' },
    category: { type: String, required: [true, 'Category zaroori hai'], lowercase: true, trim: true, index: true },
    price: { type: Number, required: [true, 'Price zaroori hai'], min: 0 },
    discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    stock: { type: Number, default: 0, min: 0 },
    brand: { type: String, default: '', trim: true },
    sku: { type: String, trim: true },
    thumbnail: { type: String, default: '' },
    images: [String],
    tags: [String],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text', brand: 'text', tags: 'text' });
productSchema.index({ price: 1 });

productSchema.set('toJSON', {
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Product', productSchema);
