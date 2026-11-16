import type { Project } from '../types';

const project: Project = {
  id: 'winsearch',
  title: 'Winsearch',
  kind: 'Instant file search for Windows',
  meta: 'Rust, 2026',
  summary:
    'Filename search for Windows that never scans the disk. It finds anything across 1.6 million files in milliseconds, with a preview pane for PDFs, Office files and code.',
  facts: [
    { value: '1-30 ms', label: 'per search' },
    { value: '1,607,977', label: 'files and folders in the benchmark index' },
    { value: '44.2 s', label: 'to build the first full index' },
  ],
  how: [
    'Written in Rust, with the index stored in SQLite and searched with trigrams, so any part of a filename matches.',
    'It builds the index once and then answers from it, with live updates while the app runs.',
    'Everything stays on your machine, and it runs without administrator rights.',
  ],
  result: 'Benchmarked on 1,607,977 entries: queries return in 1 to 30 ms, and the index takes 796 MB on disk.',
  stack: ['Rust', 'SQLite', 'Trigram search'],
  repo: 'https://github.com/aniyow07/Winsearch',
  media: { kind: 'clip', src: 'media/winsearch.mp4', poster: 'media/winsearch-poster.jpg', alt: 'Winsearch finding files as you type', width: 1280, height: 800 },
};

export default project;
