// Loads the planet maps in public/space/maps.
//
// Images are decoded off the main thread (createImageBitmap) so a large map
// arriving does not make the camera stutter.

import { ImageBitmapLoader, LinearMipmapLinearFilter, LinearFilter, RepeatWrapping, ClampToEdgeWrapping, SRGBColorSpace, NoColorSpace, Texture } from 'three';

export type MapName =
  | 'sun' | 'mercury' | 'venus' | 'earth-day' | 'earth-night' | 'earth-clouds' | 'earth-water'
  | 'moon' | 'mars' | 'jupiter' | 'saturn' | 'saturn-rings' | 'uranus' | 'neptune' | 'milky-way';

/** Maps that exist at 4k. Everything else only has a 2k file. */
const HAS_4K = new Set<MapName>(['mercury', 'venus', 'earth-day', 'earth-night', 'earth-clouds', 'moon', 'mars', 'jupiter', 'saturn', 'milky-way']);
/** Maps that hold data (masks) instead of colour. */
const DATA_MAPS = new Set<MapName>(['earth-clouds', 'earth-water']);

const loader = new ImageBitmapLoader();
loader.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' });

const cache = new Map<string, Promise<Texture>>();

export interface MapOptions {
  size: '2k' | '4k';
  anisotropy?: number;
  /** Planet maps wrap around in longitude. Strips and sky maps should not. */
  wrap?: boolean;
  mipmaps?: boolean;
}

export function loadMap(name: MapName, options: MapOptions): Promise<Texture> {
  const size = options.size === '4k' && HAS_4K.has(name) ? '4k' : '2k';
  const url = `${import.meta.env.BASE_URL}space/maps/${name}-${size}.webp`;
  let pending = cache.get(url);
  if (!pending) {
    pending = loader.loadAsync(url).then((bitmap) => {
      const texture = new Texture(bitmap as unknown as HTMLImageElement);
      // The bitmap was already flipped while decoding.
      texture.flipY = false;
      texture.colorSpace = DATA_MAPS.has(name) ? NoColorSpace : SRGBColorSpace;
      texture.wrapS = options.wrap === false ? ClampToEdgeWrapping : RepeatWrapping;
      texture.wrapT = ClampToEdgeWrapping;
      texture.generateMipmaps = options.mipmaps !== false;
      texture.minFilter = options.mipmaps === false ? LinearFilter : LinearMipmapLinearFilter;
      texture.anisotropy = options.anisotropy ?? 1;
      texture.needsUpdate = true;
      return texture;
    });
    cache.set(url, pending);
  }
  return pending;
}
