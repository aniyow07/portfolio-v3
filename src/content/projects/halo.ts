import type { Project } from '../types';

const project: Project = {
  id: 'halo',
  title: 'Halo',
  kind: 'Vision LLM',
  meta: 'Rust + React',
  summary:
    'Circle to Search for the desktop. Press a hotkey, drag over anything on screen, and Gemini’s answer streams in beside it, with follow-ups.',
  facts: [],
  how: [
    'A Tauri 2 app with a React 19 interface and a Rust core.',
    'The selection goes to Gemini and the answer streams back over server-sent events as it is written.',
    'The API key lives in the system keyring, not in a config file.',
    'You can ask follow-up questions about the same selection.',
  ],
  result:
    'Verified end to end on Linux, with Windows builds in progress. The clip shows it explaining a class in a code editor.',
  stack: ['Tauri', 'Gemini'],
  repo: 'https://github.com/aniyow07/Halo',
  media: { kind: 'clip', src: 'media/halo.mp4', poster: 'media/halo-poster.jpg', alt: 'Halo explaining a piece of code selected on screen', width: 1280, height: 800 },
};

export default project;
