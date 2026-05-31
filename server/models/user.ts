import { model, Schema } from "mongoose";

// ocean/asrs/mctq each have a data field named "type" which conflicts with
// Mongoose's SchemaType syntax — use Mixed to store them as-is.
const M = Schema.Types.Mixed;

const userSchema = new Schema(
  {
    email: { type: String, unique: true, required: true, lowercase: true },
    password: { type: String, required: true },
    created: { type: Number, default: Date.now, immutable: true },
    modified: { type: Number, default: Date.now },
    username: String,
    deviceId: String,
    camera: {
      status: { type: Boolean, default: false },
      auto: { type: Boolean, default: false },
    },
    subjects: { type: [M], default: [] },
    ocean: { type: M, default: null },
    asrs: { type: M, default: null },
    mctq: { type: M, default: null },
  },
  { strict: false }
);

export const User = model("User", userSchema);
