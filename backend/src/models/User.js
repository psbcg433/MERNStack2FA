import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    isMfaActive: {
      type: Boolean,
      default: false,
    },
    twoFactorSecret: {
      type: String,
    },
  },
  { timestamps: true }
);


userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});


userSchema.methods.comparePassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};


userSchema.statics.register = async function ({ username, password }) {
 
  const existingUser = await this.findOne({ username });
  if (existingUser) throw new Error("Username already exists");

 
  const user = new this({ username, password });
  await user.save();


  const savedUser = await this.findOne({ username });
  if (!savedUser) throw new Error("Some error occurred while registration");

  return true; 
};

const User = mongoose.model("User", userSchema);
export default User;
