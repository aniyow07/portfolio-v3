import type { Project } from '../types';

const project: Project = {
  id: 'compressivevision',
  title: 'CompressiveVision',
  kind: 'Deep learning research',
  meta: 'Python, 2026',
  summary:
    'Rebuilds images from compressed measurements with WGAN-GP, CBAM attention and DnCNN refinement, and encrypts the measurements over a simulated channel.',
  facts: [
    { value: '24.17 dB', label: 'PSNR, up from 23.38 for the baseline' },
    { value: '0.765', label: 'SSIM, up from 0.739' },
    { value: '50%', label: 'measurement rate on 16×16 blocks' },
  ],
  how: [
    'Images are split into 16×16 blocks and sampled at a 50% measurement rate.',
    'A WGAN-GP generator with CBAM attention rebuilds the image, and a DnCNN pass removes leftover noise.',
    'The measurements are encrypted over a simulated transmission channel.',
  ],
  result: 'The pictures show an original image beside its reconstruction.',
  stack: ['Python', 'Deep learning', 'Compressive sensing'],
  repo: 'https://github.com/Aniyow/CompressiveVision',
  media: {
    kind: 'pair',
    before: 'media/cv-original.png',
    after: 'media/cv-reconstructed.png',
    alt: 'Original image next to the reconstructed image',
    labels: ['Original', 'Reconstructed'],
    width: 384,
    height: 208,
  },
};

export default project;
