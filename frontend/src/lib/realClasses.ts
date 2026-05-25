/**
 * Turns real DB users (each with a skillsToTeach[] array) into class-card
 * objects the existing UI can consume. Every skill a user teaches becomes
 * one class card, with a deterministic look (icon + gradient + tagline).
 */
import {
  Code, Music, Globe, Palette, Camera, ChefHat, Brush, Briefcase, Mic,
  Heart, BookOpen, Dumbbell, Languages as LangIcon, Film, Cpu, Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { User } from '@/types';
import type { MockClass } from './mockClasses';

interface SkillStyle {
  category: string;
  icon: LucideIcon;
  cover: string;
  title?: string;
  level?: MockClass['level'];
}

/** Per-skill look + curated class title. Used by both /browse and /class/:id. */
const SKILL_CATALOG: Record<string, SkillStyle> = {
  // Programming
  React:           { category: 'Programming', icon: Code,      cover: 'from-sky-500 via-cyan-500 to-blue-400',     title: 'Build a real product with React',         level: 'Intermediate' },
  TypeScript:      { category: 'Programming', icon: Cpu,       cover: 'from-cyan-500 via-blue-500 to-indigo-400',  title: 'TypeScript for people who fear types',    level: 'Intermediate' },
  Python:          { category: 'Programming', icon: Code,      cover: 'from-emerald-500 via-teal-500 to-cyan-400', title: 'Friendly Python from zero',               level: 'Beginner' },
  // Languages
  Spanish:         { category: 'Languages',   icon: Globe,     cover: 'from-fuchsia-500 via-pink-500 to-rose-400', title: 'Conversational Spanish in 90 days',       level: 'Beginner' },
  French:          { category: 'Languages',   icon: LangIcon,  cover: 'from-blue-500 via-sky-500 to-cyan-400',     title: 'Conversational French, the natural way', level: 'Beginner' },
  Arabic:          { category: 'Languages',   icon: Globe,     cover: 'from-amber-500 via-orange-500 to-rose-400', title: 'Modern Arabic, spoken first',             level: 'Beginner' },
  Italian:         { category: 'Languages',   icon: Globe,     cover: 'from-rose-500 via-red-500 to-orange-400',   title: 'Italian for travel and conversation',     level: 'Beginner' },
  // Design / Art
  Watercolor:      { category: 'Design',      icon: Brush,     cover: 'from-violet-500 via-indigo-500 to-blue-400',title: 'Loose, expressive watercolor',            level: 'All levels' },
  Sketching:       { category: 'Design',      icon: Heart,     cover: 'from-rose-400 via-pink-400 to-fuchsia-400', title: 'Mindful drawing for absolute beginners',  level: 'Beginner' },
  'Brand design':  { category: 'Design',      icon: Palette,   cover: 'from-indigo-500 via-blue-500 to-cyan-400',  title: 'A brand identity in one weekend',         level: 'Intermediate' },
  Figma:           { category: 'Design',      icon: Palette,   cover: 'from-purple-500 via-violet-500 to-fuchsia-400', title: 'Design in Figma like a pro',          level: 'Intermediate' },
  // Music
  Guitar:          { category: 'Music',       icon: Music,     cover: 'from-rose-500 via-red-500 to-orange-400',   title: 'Acoustic guitar — your first songs',      level: 'Beginner' },
  'Music theory':  { category: 'Music',       icon: Music,     cover: 'from-amber-500 via-orange-500 to-yellow-400',title: 'Music theory that finally clicks',      level: 'All levels' },
  'Music production': { category: 'Music',    icon: Sparkles,  cover: 'from-violet-500 via-fuchsia-500 to-pink-400',title: 'Beat-making in your bedroom',           level: 'All levels' },
  Salsa:           { category: 'Music',       icon: Music,     cover: 'from-pink-500 via-rose-500 to-red-400',     title: 'Salsa — your first night on the floor',   level: 'Beginner' },
  // Photography
  'Food photography':{ category: 'Photography', icon: Camera,  cover: 'from-emerald-500 via-teal-500 to-cyan-400', title: 'Make food look irresistible',             level: 'Intermediate' },
  'Video editing': { category: 'Photography', icon: Film,      cover: 'from-pink-500 via-rose-500 to-red-400',     title: 'Cinematic phone-camera footage',          level: 'Intermediate' },
  // Cooking
  'Bread baking':  { category: 'Cooking',     icon: ChefHat,   cover: 'from-orange-500 via-amber-500 to-yellow-400',title:'Sourdough from scratch — in your kitchen',level:'Beginner' },
  Pasta:           { category: 'Cooking',     icon: ChefHat,   cover: 'from-yellow-500 via-amber-500 to-orange-400',title:'Fresh pasta night, every week',          level: 'All levels' },
  // Business / soft skills
  'Public speaking': { category: 'Business',  icon: Mic,       cover: 'from-amber-500 via-orange-500 to-rose-400', title: 'Speak with calm, clarity, confidence',    level: 'All levels' },
  Sales:           { category: 'Business',    icon: Briefcase, cover: 'from-slate-700 via-slate-600 to-zinc-500',  title: 'Pitches that actually close',             level: 'All levels' },
  // Writing
  'Creative writing': { category: 'Writing',  icon: BookOpen,  cover: 'from-purple-500 via-violet-500 to-fuchsia-400', title: 'Write a short story this month',      level: 'Beginner' },
  // Fitness
  Yoga:            { category: 'Fitness',     icon: Dumbbell,  cover: 'from-teal-500 via-emerald-500 to-lime-400', title: 'Yoga for stressed-out engineers',         level: 'All levels' },
};

const FALLBACK: SkillStyle = {
  category: 'Other',
  icon: Sparkles,
  cover: 'from-slate-600 via-slate-500 to-zinc-400',
  level: 'All levels',
};

/** Pick a deterministic fallback cover for unknown skills, so the same skill
 *  always looks the same. */
function fallbackFor(skill: string): SkillStyle {
  const palettes = [
    'from-sky-500 via-cyan-500 to-blue-400',
    'from-fuchsia-500 via-pink-500 to-rose-400',
    'from-emerald-500 via-teal-500 to-cyan-400',
    'from-amber-500 via-orange-500 to-rose-400',
    'from-violet-500 via-indigo-500 to-blue-400',
    'from-rose-500 via-red-500 to-orange-400',
  ];
  let h = 0;
  for (let i = 0; i < skill.length; i++) h = (h * 31 + skill.charCodeAt(i)) >>> 0;
  return { ...FALLBACK, cover: palettes[h % palettes.length] };
}

export function styleFor(skill: string): SkillStyle {
  return SKILL_CATALOG[skill] ?? fallbackFor(skill);
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** "u123__guitar" → { userId: 'u123', skillSlug: 'guitar' } */
export function parseClassId(id: string): { userId: string; skillSlug: string } | null {
  const idx = id.lastIndexOf('__');
  if (idx === -1) return null;
  return { userId: id.slice(0, idx), skillSlug: id.slice(idx + 2) };
}

/** Build the public class id for a (user, skill) pair. */
export function classIdFor(userId: string, skill: string): string {
  return `${userId}__${slugify(skill)}`;
}

/** Flatten a user (with N teach-skills) into N class cards. */
export function userToClasses(user: User): MockClass[] {
  return (user.skillsToTeach || []).map((skill, i) => {
    const s = styleFor(skill);
    // tiny, predictable variation so cards don't all look identical
    const seed = (user._id.charCodeAt(0) + i) | 0;
    const students = 200 + ((seed * 173) % 1400);
    const sessions = 4 + (seed % 3);
    const badge: MockClass['badge'] | undefined =
      user.rating >= 4.9 && i === 0 ? 'Staff pick'
      : (user.reviewCount ?? 0) > 800 ? 'Trending'
      : (seed % 7 === 0 ? 'New' : undefined);

    return {
      id: classIdFor(user._id, skill),
      title: s.title ?? `${skill} — the friendly way`,
      teacherId: user._id,
      teacher: user.name,
      skill,
      category: s.category,
      icon: s.icon,
      cover: s.cover,
      rating: user.rating || 4.7 + ((seed % 3) * 0.1),
      students,
      duration: `${sessions} sessions`,
      level: s.level ?? 'All levels',
      badge,
    };
  });
}

/** Find the right class for a /class/:id URL. */
export function findClassByCompositeId(
  users: User[],
  id: string,
): { user: User; cls: MockClass } | null {
  const parsed = parseClassId(id);
  if (!parsed) return null;
  const user = users.find((u) => u._id === parsed.userId);
  if (!user) return null;
  const skill = (user.skillsToTeach || []).find((s) => slugify(s) === parsed.skillSlug);
  if (!skill) return null;
  const cls = userToClasses(user).find((c) => c.id === id);
  return cls ? { user, cls } : null;
}
