import type { Project } from '../types';

const project: Project = {
  id: 'agentreel',
  title: 'AgentReel',
  kind: 'Multi-agent video generator',
  meta: 'Python, 2026',
  summary:
    'Seven AI agents turn a topic or a one-line brief into a finished, narrated short video. Every claim is grounded in your sources, and about 30 automatic checks catch mistakes before the video is done.',
  facts: [
    { value: '7', label: 'agents, each handing checked work to the next' },
    { value: '30', label: 'or so automatic checks on every video' },
    { value: '170', label: 'automated tests' },
    { value: '3.1 s', label: 'to encode a 10 s clip, down from 10.3 s' },
  ],
  how: [
    'Planner, Researcher, Scriptwriter, Storyboarder, Asset Generator, Editor and a Critic that does QA.',
    'Every hand-off is checked against a schema, so one agent\'s bad output cannot quietly break the next step.',
    'The Researcher retrieves from your files, and facts or numbers the sources do not support are removed.',
    'Video is rendered with Remotion, Manim and FFmpeg, with 46 Manim templates. A local 350M-parameter voice model narrates about 3x faster than real time in 2.9 GB of VRAM.',
  ],
  result: 'The clip here was made end to end by the pipeline. Failed checks are sent back to the stage that caused them.',
  stack: ['Python', 'Gemini API', 'RAG', 'Remotion', 'Manim', 'FFmpeg', 'PyTorch'],
  repo: 'https://github.com/aniyow07/AgenticReel',
  media: { kind: 'clip', src: 'media/agentreel-loop.mp4', poster: 'media/agentreel-poster.jpg', alt: 'A short video made by AgentReel', width: 540, height: 960 },
};

export default project;
