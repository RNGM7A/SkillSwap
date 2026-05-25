const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',  // this links to the User model
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  skillOfferedBySender: {
    type: String,
    required: true
  },
  skillOfferedByReceiver: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  // Whereby video session (created on demand when both sides have accepted)
  meetingId: { type: String, default: null },
  roomUrl:   { type: String, default: null },
  hostRoomUrl: { type: String, default: null },
  roomEndDate: { type: Date, default: null },
  // Incoming-call tracking: set when someone clicks "Start video"
  lastCallStartedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  lastCallStartedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Match', matchSchema);