import type { Project } from '../types';

const project: Project = {
  id: 'agentreel',
  title: 'AgentReel',
  kind: 'Multi-agent LLM',
  meta: 'Python',
  summary:
    'Seven AI agents turn a one-line brief into a finished, narrated short video. Facts come from your own files and Wikipedia, and claims they don’t support are dropped before anything is rendered.',
  facts: [
    { value: '7', label: 'agents handing work to each other' },
    { value: '170', label: 'tests across the pipeline' },
    { value: '3.1\u00a0s', label: 'to encode a 10\u00a0s clip with NVENC, down from 10.3\u00a0s' },
  ],
  how: [
    'Planner, Researcher, Scriptwriter, Storyboarder, Asset Generator, Editor and a Critic that does QA.',
    'Every hand-off is checked against a schema, so one agent’s bad output doesn’t quietly break the next step.',
    'The Researcher uses retrieval over your sources, so the script’s claims point back to them.',
    'Video is rendered with Remotion, Manim (46 diagram templates) and FFmpeg, encoded on the GPU with NVENC. Narration comes from Chatterbox-Turbo, a local 350M model running at 3x real time.',
    'A local-only mode runs without cloud models.',
  ],
  result: 'The clip here was made end to end by the pipeline.',
  stack: ['Multi-agent', 'RAG', 'Video generation'],
  repo: 'https://github.com/aniyow07/AgenticReel',
  media: { kind: 'clip', src: 'media/agentreel-loop.mp4', poster: 'media/agentreel-poster.jpg', alt: 'A short video made by AgentReel', width: 540, height: 960 },
};

export default project;
