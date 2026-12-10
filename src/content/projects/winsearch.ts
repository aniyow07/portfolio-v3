import type { Project } from '../types';

const project: Project = {
  id: 'winsearch',
  title: 'Winsearch',
  kind: 'Instant file search for Windows',
  meta: 'Rust, 2026',
  summary:
    'Filename search for Windows that indexes once instead of scanning the disk on every search. Finds anything across 1.6 million files in milliseconds, with a preview pane for PDFs, Office files and code.',
  facts: [
    { value: '1–30 ms', label: 'per query' },
    { value: '1,607,977', label: 'entries in the benchmark index' },
    { value: '44.2 s', label: 'to build the first full index' },
  ],
  how: [
    'Written in Rust, with the index stored in SQLite and searched with trigrams, so any part of a filename matches.',
    'It builds the index once, then answers from it instead of scanning the disk on every query.',
    'Runs entirely on your machine, without admin rights.',
  ],
  result: 'The index for 1.6 million entries is 796 MB on disk and queries come back in 1 to 30 ms.',
  stack: ['Rust', 'SQLite', 'Search'],
  repo: 'https://github.com/aniyow07/Winsearch',
  media: { kind: 'clip', src: 'media/winsearch.mp4', poster: 'media/winsearch-poster.jpg', alt: 'Winsearch finding files as you type', width: 1280, height: 800 },
};

export default project;
