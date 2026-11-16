import type { Project } from '../types';

const project: Project = {
  id: 'archon',
  title: 'Archon',
  kind: 'LLM distillation and evaluation',
  meta: 'Python, 2026',
  summary:
    'A design-review sparring partner distilled into Qwen3-8B with QLoRA, small enough to run on an 8 GB laptop GPU. I judged it blind against the base model and on standard benchmarks. The honest result: it learned the style but lost accuracy.',
  facts: [
    { value: '186', label: 'chats judged blind against the base model' },
    { value: '73.0%', label: 'on MMLU, the same as the base model' },
    { value: '3x', label: 'shorter answers: 281 tokens against 896' },
    { value: '42 tok/s', label: 'on an 8 GB laptop GPU' },
  ],
  how: [
    'A larger Qwen 32B teacher wrote step-by-step reasoning for each answer in 3,958 training chats, filtered down to 3,366 clean ones.',
    'The Qwen3-8B student was fine-tuned with QLoRA on one 24 GB NVIDIA L4. Eval loss went from 1.64 to 1.51.',
    'A judge compared it with the base model in blind pairwise chats, without knowing which answer came from which model.',
    'Both models ran MMLU, ARC-Challenge, GSM8K and IFEval with lm-evaluation-harness and vLLM, on identical settings.',
  ],
  result:
    'Archon won 38 of 186 blind comparisons, the base model won 125 and 23 were ties. Knowledge held (MMLU and ARC unchanged), but GSM8K fell from 88.7 to 81.7 and IFEval from 85.2 to 76.9. I traced that to training replies that were all nearly the same length.',
  stack: ['PyTorch', 'Hugging Face PEFT', 'QLoRA', 'Unsloth', 'vLLM', 'lm-eval-harness', 'GCP'],
  repo: 'https://github.com/aniyow07/Archonn',
  media: { kind: 'archon-chart' },
};

export default project;
