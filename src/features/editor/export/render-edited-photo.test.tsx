/**
 * @jest-environment @shopify/react-native-skia/jestEnv.js
 */
import { Skia } from '@shopify/react-native-skia';
// Skia's Jest mock replaces offscreen drawing with a no-op; use the real one on CanvasKit.
import { drawAsPicture as realDrawAsPicture } from '@shopify/react-native-skia/lib/module/renderer/Offscreen';

import { makeStroke } from '@/store/editor/test-helpers';

import { renderEditedPhoto } from './render-edited-photo';

/** A solid blue PNG standing in for the captured photo. */
function bluePhotoData(width: number, height: number) {
  const surface = Skia.Surface.Make(width, height)!;
  surface.getCanvas().clear(Skia.Color('#0000FF'));
  surface.flush();
  return Skia.Data.fromBytes(surface.makeImageSnapshot().encodeToBytes());
}

function pixel(image: ReturnType<typeof Skia.Image.MakeImageFromEncoded>, x: number, y: number) {
  const bytes = image!.readPixels(x, y, {
    width: 1,
    height: 1,
    colorType: image!.getImageInfo().colorType,
    alphaType: image!.getImageInfo().alphaType,
  }) as Uint8Array;
  return Array.from(bytes);
}

describe('renderEditedPhoto', () => {
  beforeEach(() => {
    jest.spyOn(Skia.Data, 'fromURI').mockResolvedValue(bluePhotoData(600, 800));
    jest.requireMock<{ drawAsPicture: unknown }>('@shopify/react-native-skia').drawAsPicture =
      realDrawAsPicture;
  });

  it('draws the photo and elements at screen resolution, capped by the photo size', async () => {
    const image = await renderEditedPhoto({
      photo: { uri: 'file:///photo.png', width: 600, height: 800 },
      elements: [makeStroke('s', { svgPath: 'M0 200 L300 200', color: '#FF0000', width: 20 })],
      canvasSize: { width: 300, height: 400 },
      pixelRatio: 3, // would be 900 × 1200, but the photo is only 600 × 800
    });

    expect([image.width(), image.height()]).toEqual([600, 800]);
    // The stroke at canvas y 200 lands at pixel y 400, scaled with the photo.
    expect(pixel(image, 300, 400).slice(0, 3)).toEqual([255, 0, 0]);
    expect(pixel(image, 300, 100).slice(0, 3)).toEqual([0, 0, 255]);
  });

  it('uses the screen pixel ratio when it is below the photo size', async () => {
    const image = await renderEditedPhoto({
      photo: { uri: 'file:///photo.png', width: 600, height: 800 },
      elements: [],
      canvasSize: { width: 300, height: 400 },
      pixelRatio: 1.5,
    });

    expect([image.width(), image.height()]).toEqual([450, 600]);
  });
});
