import type { Project } from '../types';

const project: Project = {
  id: 'halo',
  title: 'Halo',
  kind: 'Circle to Search for the desktop',
  meta: 'Rust and React, 2026',
  summary:
    'Press a hotkey, drag over anything on screen, and Gemini\'s answer streams in beside it. You can keep asking follow-up questions about the same selection.',
  facts: [
    { value: '114', label: 'automated tests' },
    { value: '3', label: 'installers: .exe, .deb and .rpm' },
    { value: '1', label: 'gesture from question to answer' },
  ],
  how: [
    'A Tauri 2 app with a React 19 interface and a Rust core.',
    'The Rust side handles capture, compression and streaming, and cancels old requests so answers never mix.',
    'The API key is kept in the operating system\'s keyring and never reaches the frontend.',
  ],
  result: 'Shipped for Windows and Linux. The clip shows it explaining a class in a code editor.',
  stack: ['Rust', 'Tauri 2', 'React', 'TypeScript', 'Gemini API'],
  repo: 'https://github.com/aniyow07/Halo',
  media: { kind: 'clip', src: 'media/halo.mp4', poster: 'media/halo-poster.jpg', alt: 'Halo explaining a piece of code selected on screen', width: 1280, height: 800 },
};

export default project;
