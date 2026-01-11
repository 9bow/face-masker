# Face Masker

Privacy-first face masking tool for images - all processing happens in your browser.

- **100% Privacy**: No data leaves your device
- **Fast**: GPU-accelerated face detection (WebGPU when available)
- **Flexible**: Blur, mosaic, or emoji masking options

## Features

- **Face Detect**: Automatically detect faces in images with face thumbnails
- **Select Faces**: Click to choose which faces to mask from the list
- **Apply Masks**: Use blur, mosaic, or emoji effects
  - **Blur**: Smooth blur with subtle pixelation for privacy
  - **Mosaic**: Clear pixelated block effect
  - **Emoji**: Overlay with fun emoji characters
- **Sensitivity Control**: Adjust detection precision (Low/Medium/High)
- **Export Result**: Export masked images in JPG/PNG format

## Quick Start

1. Open [Face Masker](https://9bow.github.io/face-masker/)
2. Select an image
3. Check detected faces with thumbnails in the list
4. Select faces to mask
5. Choose mask type:
   - **Blur**: Smooth privacy protection
   - **Mosaic**: Pixelated effect
   - **Emoji**: Fun overlay
6. Adjust intensity (blur/mosaic) or detection sensitivity
7. Export the result as JPG/PNG

## Technology Stack

- **Frontend**: React 18 + Material-UI v7 + TypeScript
- **Detection**: MediaPipe (WebGPU-accelerated)
- **Build**: Vite
- **Deployment**: GitHub Pages

## Privacy

All image processing happens **entirely in your browser** using WebGPU acceleration when available. No data is ever sent to outside of your device.

### Detection Sensitivity

- **Low (Strict)**: Only high-confidence faces (90%+) are detected
- **Medium (Default)**: Balanced detection (75%+) for most scenarios
- **High (Permissive)**: Maximum face detection (50%+) catches more faces

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
