// What the ride adds around the resume text: the colour of each stop on the line (noon to midnight), short labels, photos.
// The resume text itself lives in ../content.js. Captions say only what can be seen in a picture.
const me = n => `assets/me/photos/${n}.webp`;
export const INFO = {
  home: { land: 'np', c: '#e2603a', n: '一', sub: 'Lalitpur, Nepal' },
  education: { land: 'us', c: '#2b86ea', n: '三', low: 1, sub: 'Denton, Texas' },
  experience: { land: 'np', c: '#1c9fb4', n: '二', sub: 'Work experience' },
  goal: { land: 'us', c: '#f2a01e', n: '四', low: 1, sub: 'Summer 2027 internship' },
  research: { land: 'jp', c: '#f08a1f', n: '五', low: 1, sub: 'Independent research, no results yet', media: [{ t: 'img', src: 'assets/research/paper-p1.jpg', cap: 'The pre-experiment manuscript (v2.0): frozen protocol and analysis plan. All result fields are marked placeholders.', fit: '16/9', pos: '50% 17%' }] },
  tollbooth: { land: 'jp', c: '#e5402c', n: '六', sub: 'Open source AI infrastructure', act: 'Send a request through' },
  blackout: { land: 'jp', c: '#b8357a', n: '七', sub: 'Atlassian Forge app, source private', act: 'Make the lead unavailable' },
  earlier: { land: 'jp', c: '#7a45c4', n: '八', sub: 'More projects' },
  stack: { land: 'jp', c: '#9a3fe0', n: '九', sub: 'Tech stack',
    wall: [['Languages', ['Python', 'TypeScript', 'SQL', 'C/C++']], ['AI and ML', ['LLM APIs', 'vLLM', 'scikit-learn', 'LightGBM']], ['Backend', ['FastAPI', 'PostgreSQL', 'Docker', 'AWS', 'Linux', 'Next.js']]] }, // the crates in the garage
  contact: { land: 'jp', c: '#f0418f', n: '十', low: 1, sub: 'Open to Summer 2027 internships', copy: 1 },
};
/** Whether a click on a hidden drawing opens it large. Off until the new anime drawings are in. */
export const OPENS = false;
export const PHOTOS = [['guitar', 'Guitar'], ['stupa', 'Looking up at a stupa']].map(([n, cap]) => ({ src: me(n), cap }));
