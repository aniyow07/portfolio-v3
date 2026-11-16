// Reads the planet maps in public/space/maps as plain pixels, so each block of
// a planet can take its colour from the real surface at that spot.

export type MapName =
  | 'sun' | 'mercury' | 'venus' | 'earth-day' | 'earth-night' | 'earth-clouds' | 'earth-water'
  | 'moon' | 'mars' | 'jupiter' | 'saturn' | 'saturn-rings' | 'uranus' | 'neptune' | 'milky-way';

export const mapUrl = (name: MapName): string => `${import.meta.env.BASE_URL}space/maps/${name}-2k.webp`;

export interface Pixels {
  /**
   * Colour at a point of the map.
   * @param u 0..1 from the left edge (longitude -180) to the right
   * @param v 0..1 from the top edge (north pole) to the bottom
   * @returns sRGB red, green, blue and alpha, each 0..1
   */
  at(u: number, v: number): [number, number, number, number];
}

const cache = new Map<string, Promise<Pixels>>();

/** Loads a map shrunk to `width` x `height` pixels. Small sizes are fine: one block covers many pixels. */
export function loadPixels(name: MapName, width = 256, height = 128): Promise<Pixels> {
  const key = `${name}:${width}x${height}`;
  let pending = cache.get(key);
  if (!pending) {
    pending = fetch(mapUrl(name))
      .then((response) => response.blob())
      .then((blob) => createImageBitmap(blob, { resizeWidth: width, resizeHeight: height, resizeQuality: 'medium' }))
      .then((bitmap) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(bitmap, 0, 0);
        const data = ctx.getImageData(0, 0, width, height).data;
        return {
          at(u: number, v: number) {
            const x = Math.min(width - 1, Math.max(0, Math.floor((((u % 1) + 1) % 1) * width)));
            const y = Math.min(height - 1, Math.max(0, Math.floor(v * height)));
            const i = (y * width + x) * 4;
            return [data[i] / 255, data[i + 1] / 255, data[i + 2] / 255, data[i + 3] / 255];
          },
        } satisfies Pixels;
      });
    cache.set(key, pending);
  }
  return pending;
}
