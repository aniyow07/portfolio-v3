import type { Project } from '../types';

const project: Project = {
  id: 'sinter',
  title: 'Sinter',
  kind: 'Audio ML app',
  meta: 'C++20, 2026',
  summary:
    'Runs Mel-RoFormer and Demucs source-separation models on the GPU through ONNX Runtime to split any song into vocals, drums, bass and other stems, then lets you mash songs together live on a sampler pad grid.',
  facts: [
    { value: 'About 3 min', label: 'to split a full song on an RTX 5050' },
    { value: 'About 20%', label: 'faster splits after A/B testing two models' },
    { value: '10 min', label: 'jam tests with no audio dropouts' },
  ],
  how: [
    'Stem separation runs in C++ on ONNX Runtime with CUDA. Mel-RoFormer pulls the vocals, Demucs splits the instrumental, and leftover voice gets folded back into the vocal stem.',
    'Music analysis finds tempo, beats, key and song sections, which drive automatic key matching, half or double time sync, and which song leads.',
    'A real-time engine mixes 8 slots with beat-locked stutter, rolls, scene switching and vocal crossfades.',
  ],
  result:
    'Switching from BS-RoFormer to Mel-RoFormer after A/B listening tests cut split time by about 20% with no loss in quality.',
  stack: ['C++20', 'ONNX Runtime', 'CUDA', 'Mel-RoFormer', 'Demucs', 'Audio DSP'],
  repo: 'https://aniyow07.github.io/Sinter-site/',
  linkLabel: 'Website',
  media: { kind: 'clip', src: 'media/sinter.mp4', poster: 'media/sinter-poster.jpg', alt: 'Sinter mashing up stems from three songs live on its pad grid', width: 1280, height: 800 },
};

export default project;
