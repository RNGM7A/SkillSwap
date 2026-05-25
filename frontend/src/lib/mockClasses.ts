/**
 * Mock catalogue used while the backend is offline. Each row maps to a
 * "class" — a user's teach skill presented in a class-card format.
 */
import {
  Code, Music, Globe, Palette, Camera, ChefHat, Brush, Briefcase, Mic,
  Heart, Sparkles, BookOpen, Dumbbell, Languages as LangIcon, Film, Cpu,
  type LucideIcon,
} from 'lucide-react';

export type MockClass = {
  id: string;
  title: string;
  teacherId: string;
  teacher: string;
  skill: string;
  category: string;
  icon: LucideIcon;
  cover: string;          // tailwind gradient classes
  rating: number;
  students: number;       // shown as "x members swapped"
  duration: string;       // shown as "X sessions"
  level: 'Beginner' | 'Intermediate' | 'All levels';
  badge?: 'Staff pick' | 'Trending' | 'New';
};

export const CATEGORIES = [
  'All', 'Programming', 'Design', 'Languages', 'Music', 'Photography',
  'Cooking', 'Business', 'Writing', 'Fitness',
] as const;

export const MOCK_CLASSES: MockClass[] = [
  { id:'c1',  title:'Build a real product with React',          teacherId:'u1', teacher:'Yusuf Karam',   skill:'React',          category:'Programming', icon:Code,       cover:'from-sky-500 via-cyan-500 to-blue-400',      rating:4.9, students:1240, duration:'6 sessions', level:'Intermediate', badge:'Trending' },
  { id:'c2',  title:'Conversational Spanish in 90 days',         teacherId:'u2', teacher:'Maya Cohen',    skill:'Spanish',        category:'Languages',   icon:Globe,      cover:'from-fuchsia-500 via-pink-500 to-rose-400',  rating:4.9, students:980,  duration:'8 sessions', level:'Beginner',     badge:'Staff pick' },
  { id:'c3',  title:'Loose, expressive watercolor',              teacherId:'u3', teacher:'Priya Shah',    skill:'Watercolor',     category:'Design',      icon:Brush,      cover:'from-violet-500 via-indigo-500 to-blue-400', rating:5.0, students:540,  duration:'5 sessions', level:'All levels',   badge:'Staff pick' },
  { id:'c4',  title:'Acoustic guitar — your first songs',        teacherId:'u4', teacher:'Tomás Alvarez', skill:'Guitar',         category:'Music',       icon:Music,      cover:'from-rose-500 via-red-500 to-orange-400',    rating:4.7, students:1820, duration:'7 sessions', level:'Beginner',     badge:'Trending' },
  { id:'c5',  title:'Speak with calm, clarity, confidence',      teacherId:'u5', teacher:'Lena Park',     skill:'Public speaking',category:'Business',    icon:Mic,        cover:'from-amber-500 via-orange-500 to-rose-400',  rating:4.9, students:610,  duration:'4 sessions', level:'All levels' },
  { id:'c6',  title:'Make food look irresistible',               teacherId:'u6', teacher:'Adrian Wolfe',  skill:'Food photography',category:'Photography',icon:Camera,     cover:'from-emerald-500 via-teal-500 to-cyan-400',  rating:4.6, students:430,  duration:'6 sessions', level:'Intermediate' },
  { id:'c7',  title:'Sourdough from scratch — in your kitchen',  teacherId:'u7', teacher:'Hana Yamamoto', skill:'Bread baking',   category:'Cooking',     icon:ChefHat,    cover:'from-orange-500 via-amber-500 to-yellow-400',rating:4.8, students:720,  duration:'5 sessions', level:'Beginner',     badge:'Staff pick' },
  { id:'c8',  title:'A brand identity in one weekend',           teacherId:'u8', teacher:'Noor Ahmed',    skill:'Brand design',   category:'Design',      icon:Palette,    cover:'from-indigo-500 via-blue-500 to-cyan-400',   rating:4.9, students:1110, duration:'3 sessions', level:'Intermediate', badge:'Trending' },
  { id:'c9',  title:'Pitches that actually close',               teacherId:'u9', teacher:'Sam Rivera',    skill:'Sales',          category:'Business',    icon:Briefcase,  cover:'from-slate-700 via-slate-600 to-zinc-500',   rating:4.7, students:380,  duration:'4 sessions', level:'All levels' },
  { id:'c10', title:'Write a short story this month',            teacherId:'u10',teacher:'Iris Bennett',  skill:'Creative writing',category:'Writing',    icon:BookOpen,   cover:'from-purple-500 via-violet-500 to-fuchsia-400',rating:4.8,students:290, duration:'4 sessions', level:'Beginner',     badge:'New' },
  { id:'c11', title:'Yoga for stressed-out engineers',           teacherId:'u11',teacher:'Devon Kim',     skill:'Yoga',           category:'Fitness',     icon:Dumbbell,   cover:'from-teal-500 via-emerald-500 to-lime-400',  rating:4.9, students:460,  duration:'6 sessions', level:'All levels',   badge:'New' },
  { id:'c12', title:'Cinematic phone-camera footage',            teacherId:'u12',teacher:'Camila Rojas',  skill:'Video editing',  category:'Photography', icon:Film,       cover:'from-pink-500 via-rose-500 to-red-400',      rating:4.7, students:520,  duration:'5 sessions', level:'Intermediate' },
  { id:'c13', title:'Conversational French, the natural way',    teacherId:'u13',teacher:'Théo Marchand', skill:'French',         category:'Languages',   icon:LangIcon,   cover:'from-blue-500 via-sky-500 to-cyan-400',      rating:4.8, students:760,  duration:'8 sessions', level:'Beginner' },
  { id:'c14', title:'TypeScript for people who fear types',      teacherId:'u14',teacher:'Wren Atallah',  skill:'TypeScript',     category:'Programming', icon:Cpu,        cover:'from-cyan-500 via-blue-500 to-indigo-400',   rating:4.9, students:1400, duration:'5 sessions', level:'Intermediate', badge:'Trending' },
  { id:'c15', title:'Mindful drawing for absolute beginners',    teacherId:'u15',teacher:'Hugo Beck',     skill:'Sketching',      category:'Design',      icon:Heart,      cover:'from-rose-400 via-pink-400 to-fuchsia-400',  rating:4.9, students:670,  duration:'6 sessions', level:'Beginner' },
  { id:'c16', title:'Beat-making in your bedroom',               teacherId:'u16',teacher:'Mateo Silva',   skill:'Music production',category:'Music',      icon:Sparkles,   cover:'from-violet-500 via-fuchsia-500 to-pink-400',rating:4.8, students:830,  duration:'7 sessions', level:'All levels',   badge:'Staff pick' },
];

export const FEATURED = MOCK_CLASSES[0];

/** Generate a plausible session outline based on the skill — keeps the
 *  mock catalogue compact while still giving each class detail page
 *  something to display. */
export function outlineFor(c: MockClass): { title: string; minutes: number }[] {
  const baseBySkill: Record<string, string[]> = {
    React:               ['Setup & the mental model', 'Components and props', 'State and effects', 'Routing and data', 'Testing and shipping', 'Build your first feature'],
    TypeScript:          ['Why types help', 'Primitives, unions, narrowing', 'Generics, demystified', 'Working with React', 'Tooling and config', 'A real refactor, together'],
    Spanish:             ['Hellos, intros, small talk', 'Verbs you actually need', 'Past tense, the easy way', 'Listening practice', 'Speaking out loud — your turn', 'Free conversation session'],
    French:              ['Sounds and rhythm', 'Greetings & introductions', 'Verbs you actually need', 'Listening with intent', 'Speaking practice', 'Free conversation session'],
    Watercolor:          ['Tools and paper', 'Wet on wet', 'Layering and glazing', 'Loose florals', 'Mixed-media play', 'Your final piece'],
    Sketching:           ['Materials and grip', 'Lines and confidence', 'Shapes and gesture', 'Light and shadow', 'Faces from life', 'A finished piece'],
    Guitar:              ['Tuning and posture', 'Three chords, one song', 'Strumming patterns', 'Adding a melody', 'A song from start to finish', 'Play it live'],
    'Music production':  ['DAW basics', 'Making a beat', 'Sound design 101', 'Arrangement', 'Mixing fundamentals', 'Final master'],
    'Public speaking':   ['Voice and breath', 'Structure that lands', 'Telling stories', 'Slides that help', 'Q&A like a pro', 'Your final talk'],
    'Brand design':      ['Brief and discovery', 'Mood and direction', 'Logo systems', 'Typography', 'Putting it together', 'Hand-off'],
    'Food photography':  ['Light and shadow', 'Composing the plate', 'Styling fundamentals', 'Phone vs camera', 'Editing with restraint', 'A small story shoot'],
    'Bread baking':      ['Flour, water, salt, time', 'Starter care', 'Mixing and folds', 'Shaping confidence', 'Scoring and baking', 'Your first crust'],
    'Creative writing':  ['Idea to outline', 'Voice and pace', 'Scene by scene', 'Dialogue that breathes', 'Editing your own work', 'A finished short story'],
    Yoga:                ['Breath as your anchor', 'Foundations', 'Strength and balance', 'Mobility and openers', 'Calm for the mind', 'Your home practice'],
    'Video editing':     ['Footage and folders', 'Cuts that work', 'Sound design', 'Color and look', 'Pacing', 'A finished short'],
    Sales:               ['Discovery without pressure', 'Tell the story', 'Handling no', 'Closing with respect', 'Follow-through', 'A live role-play'],
  };
  const titles = baseBySkill[c.skill] ?? [
    `Intro to ${c.skill}`,
    'The core ideas',
    'Hands-on practice',
    'Going further',
    'Common mistakes',
    'Your final project',
  ];
  // sessions count derived from duration ("6 sessions" → 6)
  const total = Math.max(4, Math.min(6, parseInt(c.duration, 10) || 5));
  return titles.slice(0, total).map((title) => ({ title, minutes: 25 + Math.floor(Math.random() * 30) }));
}

export function bioFor(c: MockClass): string {
  return `${c.teacher.split(' ')[0]} has been working with ${c.skill.toLowerCase()} for years and loves the kind of teaching where you build something real together. Expect a relaxed, swap-friendly pace — bring questions.`;
}

export function relatedTo(c: MockClass, limit = 4): MockClass[] {
  return MOCK_CLASSES
    .filter((x) => x.id !== c.id && (x.category === c.category || x.level === c.level))
    .slice(0, limit);
}

export function mockReviewsFor(c: MockClass): { name: string; rating: number; comment: string; date: string }[] {
  return [
    { name: 'Avery K.', rating: 5, comment: `${c.teacher.split(' ')[0]} is patient and clear — I walked away with a real ${c.skill.toLowerCase()} habit, not a list of tips.`, date: '2 weeks ago' },
    { name: 'Jordan P.', rating: c.rating >= 4.8 ? 5 : 4, comment: `Loved the swap-style format. We met three times and I learned more than any course I've taken.`, date: '1 month ago' },
    { name: 'Riley S.', rating: 5, comment: `Honestly the most useful hour I've spent on ${c.category.toLowerCase()} this year.`, date: '6 weeks ago' },
  ];
}

/** Group classes into the Skillshare-style horizontal rows you see on /browse. */
export const ROWS: { title: string; subtitle: string; classes: MockClass[] }[] = [
  { title: 'Picked for you',
    subtitle: 'Based on the skills you want to learn',
    classes: [MOCK_CLASSES[0], MOCK_CLASSES[7], MOCK_CLASSES[1], MOCK_CLASSES[13]] },
  { title: 'Most loved this week',
    subtitle: 'What members have been swapping right now',
    classes: [MOCK_CLASSES[2], MOCK_CLASSES[3], MOCK_CLASSES[15], MOCK_CLASSES[6]] },
  { title: 'Design & illustration',
    subtitle: 'Brand systems, watercolor, layout, and more',
    classes: [MOCK_CLASSES[7], MOCK_CLASSES[2], MOCK_CLASSES[14], MOCK_CLASSES[5]] },
  { title: 'Languages & connection',
    subtitle: 'Speak with someone who actually lives the language',
    classes: [MOCK_CLASSES[1], MOCK_CLASSES[12], MOCK_CLASSES[4], MOCK_CLASSES[9]] },
  { title: 'New & noteworthy',
    subtitle: 'Fresh classes from new members this week',
    classes: [MOCK_CLASSES[9], MOCK_CLASSES[10], MOCK_CLASSES[15], MOCK_CLASSES[11]] },
];
