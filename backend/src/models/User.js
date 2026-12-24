import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    googleId: { type: String, default: null },
    acadenceId: { type: String, unique: true, sparse: true },
    acadenceToken: { type: String, select: false },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;
