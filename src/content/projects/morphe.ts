import type { Project } from '../types';

const project: Project = {
  id: 'morphe',
  title: 'Morphe',
  kind: 'Live git diff viewer',
  meta: 'Rust and TypeScript, 2026',
  summary:
    'A desktop app that shows every change in a git repository the moment a file is saved. Keep it open beside your editor or a coding agent and watch each edit land as a diff.',
  facts: [
    { value: '150 ms', label: 'debounce on a single file watcher' },
    { value: '0', label: 'network requests, and no calls to the git CLI' },
    { value: '20,000', label: 'line diffs stay light, rendered in chunks' },
  ],
  how: [
    'A Tauri 2 app with a Rust backend that does all git work through libgit2.',
    'A saved file rescans only that path, and a commit or branch switch rescans only files whose fingerprint changed.',
    'It applies git’s own ignore rules and filters, so line-ending settings don’t make every file look changed.',
    'The frontend is plain TypeScript with no framework.',
    'Unified or side-by-side diffs with word-level highlights, a history timeline, a file tree at any commit, and eight themes.',
  ],
  result:
    'Files can be ticked as viewed, and the tick resets when the file changes again, so it works as a live review queue. Runs on Windows, macOS and Linux.',
  stack: ['Rust', 'Tauri', 'libgit2', 'TypeScript'],
  site: 'https://aniyow07.github.io/Morphe/',
  repo: 'https://github.com/aniyow07/Morphe',
  media: { kind: 'clip', src: 'media/morphe.mp4', poster: 'media/morphe-poster.jpg', alt: 'Morphe opening a repository and stepping through diffs in its history', width: 1280, height: 800 },
};

export default project;
