import { FaceDetector, FilesetResolver, Detection } from '@mediapipe/tasks-vision';
import { DetectedFace, DetectionOptions, BoundingBox } from '../types';
import { generateId } from '../utils/imageUtils';
import { extractFaceThumbnail } from '../utils/canvasUtils';

let detector: FaceDetector | null = null;
let isInitialized = false;

const DEFAULT_OPTIONS: DetectionOptions = {
  minConfidence: 0.3,
  maxFaces: 50,
};

export async function initializeMediaPipe(): Promise<void> {
  if (isInitialized && detector) {
    return;
  }

  try {
    console.log('[MediaPipe] Initializing...');
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    );
    console.log('[MediaPipe] Vision tasks loaded');

    let lastError: Error | null = null;
    const delegates: Array<'GPU' | 'CPU'> = ['GPU', 'CPU'];
    
    for (const delegate of delegates) {
      try {
        console.log(`[MediaPipe] Attempting to initialize with ${delegate} delegate...`);
        detector = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
            delegate,
          },
          runningMode: 'IMAGE',
          minDetectionConfidence: DEFAULT_OPTIONS.minConfidence,
        });
        console.log(`[MediaPipe] Successfully initialized with ${delegate} delegate`);
        isInitialized = true;
        return;
      } catch (error) {
        console.warn(`[MediaPipe] ${delegate} delegate failed:`, error);
        lastError = error instanceof Error ? error : new Error(String(error));
        detector = null;
      }
    }

    throw lastError || new Error('Failed to initialize MediaPipe with any delegate');
  } catch (error) {
    console.error('Failed to initialize MediaPipe:', error);
    throw new Error('Failed to initialize MediaPipe face detector');
  }
}

export function isMediaPipeReady(): boolean {
  return isInitialized && detector !== null;
}

export async function detectFacesWithMediaPipe(
  image: HTMLImageElement | HTMLCanvasElement,
  options: Partial<DetectionOptions> & { sourceCanvas?: HTMLCanvasElement } = {}
): Promise<DetectedFace[]> {
  if (!detector) {
    await initializeMediaPipe();
  }

  if (!detector) {
    throw new Error('MediaPipe detector not initialized');
  }

  const opts = { ...DEFAULT_OPTIONS, ...options };

  try {
    console.log('[MediaPipe] Detecting faces in image:', {
      imageType: image instanceof HTMLImageElement ? 'HTMLImageElement' : 'HTMLCanvasElement',
      width: image instanceof HTMLImageElement ? image.naturalWidth : image.width,
      height: image instanceof HTMLImageElement ? image.naturalHeight : image.height,
      minConfidence: opts.minConfidence,
    });

    const result = detector.detect(image);

    console.log('[MediaPipe] Raw detection result:', {
      detectionsCount: result.detections.length,
      detections: result.detections.map(d => ({
        confidence: d.categories?.[0]?.score,
        box: d.boundingBox,
      })),
    });

    const faces: DetectedFace[] = result.detections
      .slice(0, opts.maxFaces)
      .map((detection: Detection): DetectedFace => {
        const box = detection.boundingBox!;
        const face: DetectedFace = {
          id: generateId(),
          x: box.originX,
          y: box.originY,
          width: box.width,
          height: box.height,
          confidence: detection.categories?.[0]?.score ?? 0,
          isSelected: true,
          detectedBy: 'mediapipe',
        };

        if (opts.sourceCanvas) {
          const region: BoundingBox = {
            x: face.x,
            y: face.y,
            width: face.width,
            height: face.height,
          };
          face.thumbnail = extractFaceThumbnail(opts.sourceCanvas, region);
        }

        return face;
      });

    console.log('[MediaPipe] Processed faces:', {
      count: faces.length,
      faces: faces.map(f => ({
        id: f.id,
        confidence: f.confidence,
        x: f.x,
        y: f.y,
        width: f.width,
        height: f.height,
      })),
    });

    return faces;
  } catch (error) {
    console.error('MediaPipe detection error:', error);
    throw new Error('Face detection failed');
  }
}

export function disposeMediaPipe(): void {
  if (detector) {
    detector.close();
    detector = null;
    isInitialized = false;
  }
}
