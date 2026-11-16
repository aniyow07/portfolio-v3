import type { Project } from '../types';

const project: Project = {
  id: 'morphe',
  title: 'Morphe',
  kind: 'Live git diff viewer',
  meta: 'Rust and TypeScript, 2026',
  summary:
    'A desktop app that shows every change in a git repository the moment a file is saved. Keep it open beside your editor or a coding agent and watch each edit land as a diff.',
  facts: [
    { value: '150 ms', label: 'after a save, the changed file is rescanned' },
    { value: '20,000', label: 'line diffs stay light, drawn 200 lines at a time' },
    { value: '3', label: 'platforms: Windows, macOS and Linux' },
  ],
  how: [
    'A Tauri 2 app with a Rust backend that does all git work through libgit2. It never shells out to git.',
    'One file watcher on the repository. A saved file rescans only that path, and a commit or branch switch rescans only files whose fingerprint changed.',
    'It applies git\'s own ignore rules and filters, so line-ending settings do not make every file look changed.',
    'The frontend is plain TypeScript with no framework, with unified or side-by-side diffs and word-level highlights.',
  ],
  result: 'Changes show up as soon as a file is saved, with no polling. Files can be ticked as viewed, and the tick resets when the file changes again, so it works as a live review queue.',
  stack: ['Rust', 'Tauri', 'libgit2', 'TypeScript'],
  repo: 'https://github.com/aniyow07/Morphe',
  media: { kind: 'clip', src: 'media/morphe.mp4', poster: 'media/morphe-poster.jpg', alt: 'Morphe opening a repository and stepping through diffs', width: 1280, height: 800 },
};

export default project;
