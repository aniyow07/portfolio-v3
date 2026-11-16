import type { Project } from '../types';

const project: Project = {
  id: 'compressivevision',
  title: 'CompressiveVision',
  kind: 'Deep learning research',
  meta: 'Python, 2026',
  summary:
    'Rebuilds images from half the measurements a normal image needs, using WGAN-GP, CBAM attention and DnCNN refinement, and encrypts the measurements while they travel.',
  facts: [
    { value: '24.17 dB', label: 'PSNR, up from 23.38 for the plain WGAN-GP' },
    { value: '0.765', label: 'SSIM, up from 0.739' },
    { value: '50%', label: 'measurement rate, in 16 by 16 blocks' },
  ],
  how: [
    'Images are split into 16 by 16 blocks and sampled at a 50% measurement rate.',
    'A WGAN-GP generator with CBAM attention rebuilds the image, and a DnCNN pass removes leftover noise.',
    'The measurements are encrypted over a simulated transmission channel.',
  ],
  result: 'The full pipeline beats the plain WGAN-GP baseline on both PSNR and SSIM. The picture shows an original beside its reconstruction.',
  stack: ['Python', 'Deep learning', 'GANs', 'Compressive sensing'],
  repo: 'https://github.com/Aniyow/CompressiveVision',
  media: {
    kind: 'pair',
    before: 'media/cv-original.png',
    after: 'media/cv-reconstructed.png',
    alt: 'A night street scene: the original image and the reconstruction',
    labels: ['Original', 'Rebuilt from half the data'],
    width: 384,
    height: 208,
  },
};

export default project;
