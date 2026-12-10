import type { Project } from '../types';

const project: Project = {
  id: 'icebreaker',
  title: 'IceBreaker',
  kind: 'Game preservation port',
  meta: 'C++, 2026',
  summary:
    'Makes a 2013 Android game run on modern 64-bit phones without changing its code, by running the original 32-bit libraries inside an ARM to AArch64 JIT with 267 imports reimplemented.',
  facts: [
    { value: '267', label: 'imported functions reimplemented' },
    { value: '32 to 64', label: 'bit, through the dynarmic JIT' },
    { value: '0', label: 'game files in the repo' },
  ],
  how: [
    'The game’s original ARMv5 libgame.so runs unchanged inside dynarmic, a JIT that translates ARM code to AArch64.',
    'The imports (libc, pthreads, zlib, OpenGL ES 1.1 and more) are reimplemented on the 64-bit side, and JNI calls are bridged both ways.',
  ],
  result: 'Tested on a Samsung Galaxy S23 with Android 16, the one device tried so far.',
  stack: ['C++', 'Emulation', 'Android', 'JIT'],
  repo: 'https://github.com/aniyow07/IceBreaker',
  media: { kind: 'clip', src: 'media/icebreaker.mp4', poster: 'media/icebreaker-poster.jpg', alt: 'Icebreaker: A Viking Voyage running on a 64-bit phone', width: 960, height: 460 },
  note: 'Icebreaker: A Viking Voyage is © Nitrome. Footage is shown only to demonstrate the compatibility layer.',
};

export default project;
