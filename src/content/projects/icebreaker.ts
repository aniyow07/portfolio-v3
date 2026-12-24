import type { Project } from '../types';

const project: Project = {
  id: 'icebreaker',
  title: 'IceBreaker',
  kind: 'Preservation',
  meta: 'C++',
  summary:
    'An old 32-bit Android game, running on a new phone. The 2013 game’s original libraries run unchanged inside an ARM to AArch64 JIT, with the 267 functions they import rewritten for 64-bit.',
  facts: [
    { value: '267', label: 'imported functions reimplemented' },
    { value: '32 to 64', label: 'bit, through the dynarmic JIT' },
    { value: 'Galaxy S23', label: 'on Android 16, where it was tested' },
  ],
  how: [
    'The game’s original ARMv5 libgame.so runs unchanged inside dynarmic, a JIT that translates ARM code to AArch64.',
    'The imports (libc, pthreads, zlib, OpenGL ES 1.1 and more) are reimplemented on the 64-bit side, and JNI calls are bridged both ways.',
    'Tested on a Samsung Galaxy S23 with Android 16, the one device tried so far.',
  ],
  result:
    'Icebreaker: A Viking Voyage is © Nitrome. Footage is shown only to demonstrate the compatibility layer.',
  stack: ['Emulation', 'JIT'],
  repo: 'https://github.com/aniyow07/IceBreaker',
  media: { kind: 'clip', src: 'media/icebreaker.mp4', poster: 'media/icebreaker-poster.jpg', alt: 'Icebreaker: A Viking Voyage running on a 64-bit phone', width: 960, height: 460 },
};

export default project;
