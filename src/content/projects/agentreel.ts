import type { Project } from '../types';

const project: Project = {
  id: 'agentreel',
  title: 'AgentReel',
  kind: 'Multi-agent video generator',
  meta: 'Python, 2026',
  summary:
    'Seven AI agents turn any topic or brief into a finished, narrated short video. Facts come from your own files, claims they don’t support are blocked, and about 30 automatic checks catch mistakes.',
  facts: [
    { value: '7', label: 'agents handing work to each other' },
    { value: 'About 30', label: 'automatic checks before a video is done' },
    { value: '46', label: 'Manim templates for diagrams' },
  ],
  how: [
    'Planner, Researcher, Scriptwriter, Storyboarder, Asset Generator, Editor and a Critic that does QA.',
    'Every hand-off is checked against a schema, so one agent’s bad output doesn’t quietly break the next step.',
    'The Researcher uses retrieval over your sources, so the script’s claims point back to them.',
    'Video is rendered with Remotion, Manim and FFmpeg. Narration comes from Chatterbox-Turbo.',
    'A local-only mode runs without cloud models.',
  ],
  result: 'The clip here was made end to end by the pipeline.',
  stack: ['Python', 'Multi-agent', 'RAG', 'Remotion', 'Manim'],
  repo: 'https://github.com/aniyow07/AgenticReel',
  media: { kind: 'clip', src: 'media/agentreel-loop.mp4', poster: 'media/agentreel-poster.jpg', alt: 'A short video made by AgentReel', width: 540, height: 960 },
};

export default project;
