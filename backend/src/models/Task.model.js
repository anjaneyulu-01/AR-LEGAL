import mongoose from 'mongoose';
import { TASK_STATUS, PRIORITY } from '../utils/constants.js';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Task title is required'], trim: true },
    description: { type: String, trim: true },

    // Optional case linkage; tasks can be standalone firm work too.
    case: { type: mongoose.Schema.Types.ObjectId, ref: 'Case', index: true },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    dueDate: { type: Date, index: true },
    priority: { type: String, enum: PRIORITY, default: 'Medium' },
    status: { type: String, enum: TASK_STATUS, default: 'Pending', index: true },

    completedAt: { type: Date },
  },
  { timestamps: true }
);

taskSchema.index({ assignedTo: 1, status: 1, dueDate: 1 });

taskSchema.pre('save', function stampCompletion(next) {
  if (this.isModified('status')) {
    this.completedAt = this.status === 'Completed' ? this.completedAt || new Date() : undefined;
  }
  next();
});

const Task = mongoose.model('Task', taskSchema);
export default Task;
