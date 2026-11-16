import type { Project } from '../types';

const project: Project = {
  id: 'icebreaker',
  title: 'IceBreaker',
  kind: 'Game preservation port',
  meta: 'C++, 2026',
  summary:
    'Makes a 2013 Android game run on modern 64-bit phones without changing its code. The original 32-bit libraries run inside an ARM to AArch64 JIT, with every function they import rebuilt on the 64-bit side.',
  facts: [
    { value: '267', label: 'imported functions reimplemented' },
    { value: '0', label: 'changes to the game\'s own library' },
    { value: 'Galaxy S23', label: 'on Android 16, the device tested so far' },
  ],
  how: [
    'The game\'s original ARMv5 libgame.so runs unchanged inside dynarmic, a JIT that translates ARM code to AArch64.',
    'The 267 functions it imports (libc, pthreads, zlib, OpenGL ES 1.1 and more) are reimplemented, and JNI calls are bridged both ways.',
    'No game files are in the repository. The game belongs to Nitrome.',
  ],
  result: 'The original, unmodified library runs on a Samsung Galaxy S23 with Android 16.',
  stack: ['C++', 'Emulation', 'Android NDK', 'JIT'],
  repo: 'https://github.com/aniyow07/IceBreaker',
  media: { kind: 'clip', src: 'media/icebreaker.mp4', poster: 'media/icebreaker-poster.jpg', alt: 'Icebreaker: A Viking Voyage running on a 64-bit phone', width: 960, height: 460 },
  note: 'Icebreaker: A Viking Voyage is © Nitrome. Footage is shown only to demonstrate the compatibility layer.',
};

export default project;
