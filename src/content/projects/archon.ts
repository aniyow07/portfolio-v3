import type { Project } from '../types';

const project: Project = {
  id: 'archon',
  title: 'Archon',
  kind: 'LLM distillation and evaluation',
  meta: 'Python, 2026',
  summary:
    'I distilled a 32B teacher’s design-review reasoning into Qwen3-8B with QLoRA, quantized it to run on an 8 GB laptop GPU, and built a blind-judge and benchmark eval to test it. The finding: the reviewer’s style and speed carried over cheaply, while math and instruction-following accuracy did not.',
  facts: [
    { value: '42 tok/s', label: 'on an 8 GB laptop GPU, quantized to Q4_K_M' },
    { value: '3x', label: 'less thinking per answer, so replies come about 2x faster' },
    { value: '73.0%', label: 'MMLU, unchanged from the base model' },
  ],
  how: [
    'A larger 32B model wrote step-by-step reasoning for each answer in the training chats, and the smaller student learned from it.',
    'The Qwen3-8B student was fine-tuned with QLoRA on a 24 GB NVIDIA L4. The quantized Q4_K_M build runs on an 8 GB laptop GPU.',
    'A judge compared it with the base model in blind pairwise chats, without knowing which answer came from which model.',
    'Both models ran MMLU, ARC-Challenge, GSM8K and IFEval with lm-evaluation-harness on vLLM. Eval loss improved from 1.64 to 1.51.',
  ],
  result:
    'Over 186 blind chats the base model won 125, Archon 38, with 23 ties. MMLU and ARC held steady while GSM8K and IFEval dropped, so the eval separates what distillation transferred (style, length, speed) from what it cost (reasoning accuracy). The likely cause: nearly every training reply was 170 to 200 words, which made the model rigid.',
  stack: ['Python', 'Knowledge distillation', 'QLoRA', 'Qwen3-8B', 'LLM evaluation'],
  repo: 'https://github.com/aniyow07/Archonn',
  media: { kind: 'archon-chart' },
};

export default project;
