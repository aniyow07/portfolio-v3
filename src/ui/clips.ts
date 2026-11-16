// Project clips play only while they are on screen, and load only when first needed.

export function startClips(): void {
  const clips = document.querySelectorAll<HTMLVideoElement>('video[data-clip]');
  if (!('IntersectionObserver' in window)) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const clip = entry.target as HTMLVideoElement;
        if (entry.isIntersecting && !still) clip.play().catch(() => {});
        else clip.pause();
      }
    },
    { threshold: 0.35 },
  );
  for (const clip of clips) {
    // With reduced motion the visitor starts clips themselves.
    if (still) clip.controls = true;
    observer.observe(clip);
  }
}
