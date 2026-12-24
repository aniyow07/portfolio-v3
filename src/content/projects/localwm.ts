import type { Project } from '../types';

const project: Project = {
  id: 'localwm',
  title: 'LocalWM',
  kind: 'World model',
  meta: 'Python',
  summary:
    'I trained a 27M-parameter diffusion model to be the graphics engine for a horror game set on a Mumbai local train at midnight. The game logic is ordinary code, but every frame you see is drawn by the model, at 15 FPS on my laptop.',
  facts: [
    { value: '15 FPS', label: 'on my laptop’s 8 GB RTX 5050, about 40 ms a frame' },
    { value: '19–21 dB', label: 'PSNR from second 2 to 10, on scenes it never saw in training' },
  ],
  how: [
    'The model draws each 256x144 frame in 8 denoising steps, working from the last 23 frames, up to 8 views it saved from earlier, the player’s movement and the game state. The design is based on noclip, which is open source.',
    'None of the training data is real footage. All 336,600 frames, about 6 hours of play, came from a 3D simulator I built in Python and OpenGL, with separate scenes kept back for validation and testing.',
    'I trained it in PyTorch on one rented L4 on Google Cloud. Short test runs had to hit a target before I paid for a long one.',
    'CUDA graphs and attention caching are what got it to 15 FPS. The graphs alone made an early test about 3x faster, from 65–74 ms a frame down to 22 ms.',
  ],
  result:
    'Early on, the model lost track of which way the player was facing after 1 to 3 seconds. To fix it, I gave it the camera pose, where people are and how bright the lamps are, and trained it on past frames that had drifted or faded. Now it holds 19.2 to 21.0 dB PSNR from second 2 to 10 on new scenes. Faces still smear, though, and passengers sometimes change or vanish.',
  stack: ['PyTorch', 'Diffusion models', 'World models'],
  repo: 'https://github.com/aniyow07/LocalWM',
  media: {
    kind: 'clip',
    src: 'media/localwm.mp4',
    poster: 'media/localwm-poster.jpg',
    alt: 'A clip from the game: a dark train coach, a blackout, and a man in a white shirt walking up the aisle, all drawn by the model',
    width: 960,
    height: 540,
  },
};

export default project;
