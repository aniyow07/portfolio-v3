import type { Project } from '../types';

const project: Project = {
  id: 'prime',
  title: 'Prime gaps',
  kind: 'Maths experiment',
  meta: 'C++ and Python, 2026',
  summary:
    'A C++ sieve finds every prime up to 2,000,000 with its gap from the one before, and an eight-page dashboard explores them, from the Prime Number Theorem to Mersenne primes.',
  facts: [
    { value: '148,933', label: 'primes found by the sieve' },
    { value: '6', label: 'the most common gap between primes' },
    { value: '8', label: 'dashboard pages' },
  ],
  how: [
    'A Sieve of Eratosthenes in C++ writes each prime with its gap from the previous one.',
    'A Streamlit and Plotly dashboard covers the prime count, the Prime Number Theorem, gap statistics, the Ulam spiral, the AKS test, density and last digits, a regression and Mersenne primes.',
  ],
  result: 'For the first 50,000 primes the mean gap is 12.24 and the largest is 114. Gaps are right-skewed and only weakly tied to the size of the prime (r = 0.16). The clip is the dashboard\'s Ulam spiral.',
  stack: ['C++', 'Python', 'Streamlit', 'Plotly', 'scikit-learn'],
  repo: 'https://github.com/Aniyow/Prime',
  media: { kind: 'clip', src: 'media/prime-dark.mp4', poster: 'media/prime-dark-poster.jpg', alt: 'Primes drawn on an Ulam spiral', width: 900, height: 584 },
};

export default project;
