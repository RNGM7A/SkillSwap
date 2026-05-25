const Match   = require('../models/Match');
const Message = require('../models/Message');
const mongoose = require('mongoose');

/**
 * GET /api/messages/conversations
 * Returns all accepted matches for the logged-in user,
 * augmented with last message + unread count.
 */
const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    const matches = await Match.find({
      status: 'accepted',
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender',   'name')
      .populate('receiver', 'name')
      .lean();

    if (!matches.length) return res.json([]);

    const matchIds = matches.map((m) => m._id);

    // Last message per match
    const lastMsgs = await Message.aggregate([
      { $match: { match: { $in: matchIds } } },
      { $sort:  { createdAt: -1 } },
      { $group: { _id: '$match', text: { $first: '$text' }, createdAt: { $first: '$createdAt' }, sender: { $first: '$sender' } } },
    ]);
    const lastMap = Object.fromEntries(lastMsgs.map((m) => [m._id.toString(), m]));

    // Unread count per match (messages not sent by me and not in my readBy)
    const unreadAgg = await Message.aggregate([
      {
        $match: {
          match: { $in: matchIds },
          sender: { $ne: new mongoose.Types.ObjectId(userId) },
          readBy: { $not: { $elemMatch: { $eq: new mongoose.Types.ObjectId(userId) } } },
        },
      },
      { $group: { _id: '$match', count: { $sum: 1 } } },
    ]);
    const unreadMap = Object.fromEntries(unreadAgg.map((u) => [u._id.toString(), u.count]));

    const conversations = matches.map((m) => {
      const other = m.sender._id.toString() === userId.toString() ? m.receiver : m.sender;
      const last  = lastMap[m._id.toString()];
      return {
        matchId:              m._id,
        other:                { _id: other._id, name: other.name },
        skillOfferedBySender:   m.skillOfferedBySender,
        skillOfferedByReceiver: m.skillOfferedByReceiver,
        lastMessage:          last ? { text: last.text, createdAt: last.createdAt } : null,
        unread:               unreadMap[m._id.toString()] ?? 0,
      };
    });

    // Sort by most recent message, then by match creation
    conversations.sort((a, b) => {
      const ta = a.lastMessage?.createdAt ?? 0;
      const tb = b.lastMessage?.createdAt ?? 0;
      return new Date(tb) - new Date(ta);
    });

    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * GET /api/messages/conversations/:matchId
 * Returns all messages for a match, marks them as read.
 */
const getMessages = async (req, res) => {
  try {
    const userId  = req.user._id;
    const matchId = req.params.matchId;

    // Verify the user belongs to this match
    const match = await Match.findOne({
      _id: matchId,
      $or: [{ sender: userId }, { receiver: userId }],
    });
    if (!match) return res.status(404).json({ message: 'Conversation not found' });

    const messages = await Message.find({ match: matchId })
      .sort({ createdAt: 1 })
      .populate('sender', 'name')
      .lean();

    // Mark incoming messages as read
    await Message.updateMany(
      { match: matchId, sender: { $ne: userId }, readBy: { $ne: userId } },
      { $addToSet: { readBy: userId } }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * POST /api/messages/conversations/:matchId
 * Send a message. Body: { text }
 */
const sendMessage = async (req, res) => {
  try {
    const userId  = req.user._id;
    const matchId = req.params.matchId;
    const { text } = req.body;

    if (!text?.trim()) return res.status(400).json({ message: 'Message text is required' });

    // Verify membership
    const match = await Match.findOne({
      _id: matchId,
      status: 'accepted',
      $or: [{ sender: userId }, { receiver: userId }],
    });
    if (!match) return res.status(404).json({ message: 'Conversation not found' });

    const message = await Message.create({
      match:  matchId,
      sender: userId,
      text:   text.trim(),
      readBy: [userId],
    });

    const populated = await message.populate('sender', 'name');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getConversations, getMessages, sendMessage };
