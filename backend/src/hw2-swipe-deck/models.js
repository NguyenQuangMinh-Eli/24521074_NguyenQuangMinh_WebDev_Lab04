import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 18 },
    role: { type: String, required: true, trim: true },
    bio: { type: String, default: '', trim: true },
    tags: { type: [String], default: [] },
    imageUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

const swipeSchema = new mongoose.Schema(
  {
    profileId: { type: String, required: true, trim: true },
    direction: {
      type: String,
      required: true,
      enum: ['left', 'right', 'up'],
    },
    type: {
      type: String,
      required: true,
      enum: ['LIKE', 'PASS', 'SUPER_LIKE'],
    },
  },
  { timestamps: true }
);

export const Profile =
  mongoose.models.Profile || mongoose.model('Profile', profileSchema);

export const Swipe =
  mongoose.models.Swipe || mongoose.model('Swipe', swipeSchema);
