const User = require('../models/User');

// GET /api/users/me
const getMyProfile = async (req, res) => {
  res.json(req.user);
};

// PUT /api/users/me/skills
const updateSkills = async (req, res) => {
  try {
    const { skillsToTeach, skillsToLearn } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { skillsToTeach, skillsToLearn },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/me  (update name, bio, skills — anything safe)
const updateMyProfile = async (req, res) => {
  try {
    const update = {};
    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      update.name = req.body.name.trim().slice(0, 80);
    }
    if (typeof req.body.bio === 'string') {
      update.bio = req.body.bio.trim().slice(0, 500);
    }
    if (Array.isArray(req.body.skillsToTeach)) update.skillsToTeach = req.body.skillsToTeach;
    if (Array.isArray(req.body.skillsToLearn)) update.skillsToLearn = req.body.skillsToLearn;

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/matches/suggestions
// Smart matching: score every candidate on how well their teach/learn
// sets overlap with mine, then rank by a weighted score.
//
//   score =   2 * (skills they teach that I want to learn)
//           + 2 * (skills I teach that they want to learn)
//           + 1 * (mutual interest — overlapping things to learn)
//           + 0.5 * userRating
//           + 0.1 * log(reviewCount + 1)
//
// A perfect swap (both sides covered) beats a one-sided match,
// then well-reviewed teachers float to the top.
const getMatchSuggestions = async (req, res) => {
  try {
    const me = req.user;
    const teach = (me.skillsToTeach || []).map((s) => s.toLowerCase());
    const learn = (me.skillsToLearn || []).map((s) => s.toLowerCase());

    if (!teach.length && !learn.length) {
      // Cold-start: just return top-rated active teachers
      const fallback = await User.find({
        _id: { $ne: me._id },
        skillsToTeach: { $exists: true, $not: { $size: 0 } },
      })
        .select('-password')
        .sort({ rating: -1, reviewCount: -1 })
        .limit(12);
      return res.json(fallback);
    }

    // Candidate pool: anyone with at least one connection point
    const candidates = await User.find({
      _id: { $ne: me._id },
      $or: [
        { skillsToTeach: { $in: me.skillsToLearn } },
        { skillsToLearn: { $in: me.skillsToTeach } },
      ],
    }).select('-password').lean();

    const intersect = (a, b) => {
      const setB = new Set(b.map((s) => s.toLowerCase()));
      return a.filter((s) => setB.has(s.toLowerCase()));
    };

    const scored = candidates.map((u) => {
      const theyTeach = u.skillsToTeach || [];
      const theyLearn = u.skillsToLearn || [];

      const theyTeachWhatIWant = intersect(theyTeach, learn);
      const iTeachWhatTheyWant = intersect(teach, theyLearn);
      const sharedCuriosity    = intersect(theyLearn, learn);

      const score =
        2.0 * theyTeachWhatIWant.length +
        2.0 * iTeachWhatTheyWant.length +
        1.0 * sharedCuriosity.length +
        0.5 * (u.rating || 0) +
        0.1 * Math.log((u.reviewCount || 0) + 1);

      // Reciprocal matches (both sides covered) get a small bonus
      const reciprocal = theyTeachWhatIWant.length && iTeachWhatTheyWant.length ? 1 : 0;

      return {
        ...u,
        matchScore: +(score + reciprocal).toFixed(2),
        matchedSkills: {
          theyCanTeachMe: theyTeachWhatIWant,
          iCanTeachThem: iTeachWhatTheyWant,
          reciprocal: !!reciprocal,
        },
      };
    });

    scored.sort((a, b) => b.matchScore - a.matchScore);

    res.json(scored.slice(0, 20));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users  (public list of teachers, with optional ?q=&category=)
const listUsers = async (req, res) => {
  try {
    const { q } = req.query;
    const filter = { skillsToTeach: { $exists: true, $not: { $size: 0 } } };
    if (q) {
      const rx = new RegExp(String(q), 'i');
      filter.$or = [{ name: rx }, { skillsToTeach: rx }, { skillsToLearn: rx }, { bio: rx }];
    }
    const users = await User.find(filter)
      .select('-password -email')
      .sort({ rating: -1, reviewCount: -1, createdAt: -1 })
      .limit(120);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/:id (public profile view — strips email)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -email');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMyProfile, updateSkills, updateMyProfile, getUserById, getMatchSuggestions, listUsers };