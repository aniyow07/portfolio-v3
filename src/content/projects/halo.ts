import type { Project } from '../types';

const project: Project = {
  id: 'halo',
  title: 'Halo',
  kind: 'Vision LLM desktop app',
  meta: 'Rust and React, 2026',
  summary:
    'Circle to Search for the desktop. Press a hotkey, drag over anything on screen, and Gemini’s answer streams in beside it, with follow-ups.',
  facts: [
    { value: 'One gesture', label: 'hotkey, then drag over part of the screen' },
    { value: 'Streamed', label: 'answers arrive over server-sent events' },
    { value: 'Keyring', label: 'holds the API key, not a config file' },
  ],
  how: [
    'A Tauri 2 app with a React 19 interface and a Rust core.',
    'The selection goes to Gemini and the answer streams back as it is written.',
    'You can ask follow-up questions about the same selection.',
  ],
  result: 'Verified end to end on Linux, with Windows builds in progress. The clip shows it explaining a class in a code editor.',
  stack: ['Rust', 'Tauri', 'React', 'Gemini'],
  repo: 'https://github.com/aniyow07/Halo',
  media: { kind: 'clip', src: 'media/halo.mp4', poster: 'media/halo-poster.jpg', alt: 'Halo explaining a piece of code selected on screen', width: 1280, height: 800 },
};

export default project;
