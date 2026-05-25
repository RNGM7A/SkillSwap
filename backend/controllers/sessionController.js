const Match = require('../models/Match');

const WHEREBY_API = 'https://api.whereby.dev/v1/meetings';

/**
 * Create or fetch the Whereby video session attached to an accepted match.
 * Idempotent: if a non-expired room already exists, reuse it.
 * POST /api/matches/:id/session
 */
async function startSession(req, res) {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: 'Match not found' });

    const userId = req.user._id.toString();
    if (match.sender.toString() !== userId && match.receiver.toString() !== userId) {
      return res.status(403).json({ message: 'Not part of this swap' });
    }
    if (match.status !== 'accepted') {
      return res.status(400).json({ message: 'Match must be accepted before starting a session' });
    }

    // Mark this user as "calling" so the other side can show an incoming-call banner
    match.lastCallStartedBy = req.user._id;
    match.lastCallStartedAt = new Date();

    // Reuse existing room if not expired
    if (match.roomUrl && match.roomEndDate && new Date(match.roomEndDate) > new Date()) {
      await match.save();
      return res.json({
        meetingId: match.meetingId,
        roomUrl: match.roomUrl,
        hostRoomUrl: match.hostRoomUrl,
        roomEndDate: match.roomEndDate,
        reused: true
      });
    }

    if (!process.env.WHEREBY_API_KEY) {
      return res.status(500).json({ message: 'Video service is not configured on this server' });
    }

    const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days

    const response = await fetch(WHEREBY_API, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.WHEREBY_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        endDate,
        roomMode: 'normal',
        fields: ['hostRoomUrl']
      })
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Whereby error:', response.status, text);
      return res.status(502).json({ message: 'Failed to create video room', detail: text });
    }

    const data = await response.json();

    match.meetingId = data.meetingId;
    match.roomUrl = data.roomUrl;
    match.hostRoomUrl = data.hostRoomUrl || data.roomUrl;
    match.roomEndDate = new Date(data.endDate);
    await match.save();

    res.status(201).json({
      meetingId: match.meetingId,
      roomUrl: match.roomUrl,
      hostRoomUrl: match.hostRoomUrl,
      roomEndDate: match.roomEndDate,
      reused: false
    });
  } catch (err) {
    console.error('startSession failed:', err);
    res.status(500).json({ message: err.message });
  }
}

module.exports = { startSession };
