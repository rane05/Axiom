// @ts-ignore
import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

let faceLandmarker: FaceLandmarker | null = null;

export const initFaceLandmarker = async () => {
  if (faceLandmarker) return faceLandmarker;

  const filesetResolver = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm"
  );
  faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
    baseOptions: {
      modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
      delegate: "GPU"
    },
    outputFaceBlendshapes: true,
    runningMode: "IMAGE",
    numFaces: 1,
  });
  return faceLandmarker;
};

export const detectFaceShape = async (imageElement: HTMLImageElement | HTMLVideoElement) => {
  const landmarker = await initFaceLandmarker();
  const result = landmarker.detect(imageElement);
  
  if (result.faceLandmarks && result.faceLandmarks.length > 0) {
    const landmarks = result.faceLandmarks[0];
    
    // Simple heuristic for face shape based on landmarks
    // We'll compare width of forehead, cheekbones, and jawline
    // Index mapping (approximate):
    // Forehead width: landmarks[103] to landmarks[332]
    // Cheekbone width: landmarks[234] to landmarks[454]
    // Jaw width: landmarks[132] to landmarks[361]
    // Face height: landmarks[10] to landmarks[152]
    
    const foreheadWidth = Math.abs(landmarks[103].x - landmarks[332].x);
    const cheekboneWidth = Math.abs(landmarks[234].x - landmarks[454].x);
    const jawWidth = Math.abs(landmarks[132].x - landmarks[361].x);
    const faceHeight = Math.abs(landmarks[10].y - landmarks[152].y);
    
    const ratio = faceHeight / cheekboneWidth;
    
    // Logic:
    // Oval: Height is about 1.5x width.
    // Round: Height and width are similar.
    // Square: Jaw and forehead are similar width to cheekbones.
    // Heart: Broad forehead, narrow jaw.
    // Diamond: Broadest at cheekbones.
    
    if (ratio > 1.6) return "Oval";
    if (ratio < 1.2 && Math.abs(cheekboneWidth - foreheadWidth) < 0.1) return "Round";
    if (jawWidth > cheekboneWidth * 0.9) return "Square";
    if (foreheadWidth > jawWidth * 1.2) return "Heart";
    return "Oval"; // Default to Oval as it's common and versatile
  }
  return "Unknown";
};
