import { useRef, useEffect, useState, useCallback } from "react";

declare const FaceMesh: any;
declare const Camera: any;

// Eye aspect-ratio landmarks (for blink / focus detection)
const LEFT_EYE_IDX  = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE_IDX = [362, 385, 387, 263, 373, 380];

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

function ear(lm: any[], idx: number[]) {
  const [p1, p2, p3, p4, p5, p6] = idx.map((i) => lm[i]);
  return (dist(p2, p6) + dist(p3, p5)) / (2 * dist(p1, p4));
}

export interface HeadPose {
  yaw: number;   // positive = head turned to camera-right (user's left for unmirrored)
  pitch: number; // positive = looking down (phone)
  roll: number;  // positive = tilted to camera-right
}

// ── Robust head pose from 2-D face landmarks ──────────────────────────────
// Landmark indices used:
//   4   – nose tip (most stable, most forward point)
//   10  – forehead centre
//   33  – outer corner of camera-left eye
//  152  – chin
//  234  – camera-left face boundary (cheek)
//  263  – outer corner of camera-right eye
//  454  – camera-right face boundary (cheek)
function poseFromLandmarks(lm: any[]): HeadPose {
  const nose     = lm[4];
  const chin     = lm[152];
  const leftBnd  = lm[234];   // camera-left cheek boundary
  const rightBnd = lm[454];   // camera-right cheek boundary
  const leftEye  = lm[33];    // outer corner
  const rightEye = lm[263];   // outer corner

  // ── YAW ──────────────────────────────────────────────────────────────────
  // Measure how far the nose is from each cheek boundary.
  // Straight: leftDist ≈ rightDist.
  // Head turns (camera) right → nose moves right → rightDist shrinks.
  const leftDist  = nose.x - leftBnd.x;   // positive when nose is right of left boundary
  const rightDist = rightBnd.x - nose.x;  // positive when nose is left of right boundary
  const totalW    = leftDist + rightDist || 0.01;
  // No negation — empirically the raw sign matches the owl's expected direction.
  const yaw       = ((rightDist - leftDist) / totalW) * 2.0;

  // ── PITCH ─────────────────────────────────────────────────────────────────
  // When head tilts forward (looking DOWN at phone):
  //   nose moves DOWN in image → eyeToNose increases.
  // When looking UP: eyeToNose decreases.
  const eyeMidY   = (leftEye.y + rightEye.y) / 2;
  const eyeToNose = nose.y - eyeMidY;     // positive: nose below eyes (normal)
  const noseToChin= chin.y  - nose.y;     // positive: chin below nose (normal)
  const totalY    = eyeToNose + noseToChin || 0.01;
  const ratio     = eyeToNose / totalY;   // ~0.38-0.44 when looking straight
  const baseline  = 0.41;
  // Looking DOWN → ratio increases → (ratio - baseline) positive → owl looks down ✓
  const pitch     = (ratio - baseline) * 4.5;

  // ── ROLL ──────────────────────────────────────────────────────────────────
  const roll = -Math.atan2(
    rightEye.y - leftEye.y,
    rightEye.x - leftEye.x,
  );

  return { yaw, pitch, roll };
}

export function useFaceTracking(active: boolean) {
  const videoRef    = useRef<HTMLVideoElement>(null);
  const [focusScore, setFocusScore] = useState(100);
  const [headPose,   setHeadPose]   = useState<HeadPose>({ yaw: 0, pitch: 0, roll: 0 });
  const [cameraReady,  setCameraReady]  = useState(false);
  const [cameraError,  setCameraError]  = useState<string | null>(null);
  const scoreRef   = useRef(100);
  const cameraRef  = useRef<any>(null);
  const meshRef    = useRef<any>(null);

  const cleanup = useCallback(() => {
    cameraRef.current?.stop();
    cameraRef.current = null;
    meshRef.current?.close();
    meshRef.current = null;
    setCameraReady(false);
    setCameraError(null);
  }, []);

  useEffect(() => {
    if (!active) { cleanup(); return; }
    if (typeof FaceMesh === "undefined" || typeof Camera === "undefined") {
      setCameraError("MediaPipe not loaded"); return;
    }
    const video = videoRef.current;
    if (!video) return;

    const mesh = new FaceMesh({
      locateFile: (f: string) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`,
    });
    mesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: false,
      minDetectionConfidence: 0.55,
      minTrackingConfidence: 0.55,
    });

    mesh.onResults((results: any) => {
      if (!results.multiFaceLandmarks?.length) {
        // No face → slowly drain focus, reset pose
        scoreRef.current = Math.max(0, scoreRef.current - 2);
        setFocusScore(Math.round(scoreRef.current));
        setHeadPose({ yaw: 0, pitch: 0, roll: 0 });
        return;
      }
      const lm = results.multiFaceLandmarks[0];
      const pose = poseFromLandmarks(lm);

      const avgEar = (ear(lm, LEFT_EYE_IDX) + ear(lm, RIGHT_EYE_IDX)) / 2;
      // Distracted: eyes closed, looking down at phone/keyboard, or looking sideways
      const distracted =
        avgEar < 0.20 ||
        pose.pitch > 0.12 ||
        Math.abs(pose.yaw) > 0.30;

      if (distracted) scoreRef.current = Math.max(0, scoreRef.current - 3);
      else            scoreRef.current = Math.min(100, scoreRef.current + 0.5);
      setFocusScore(Math.round(scoreRef.current));
      setHeadPose(pose);
    });

    meshRef.current = mesh;

    const cam = new Camera(video, {
      onFrame: async () => { await mesh.send({ image: video }); },
      width: 640, height: 480,
    });
    cam.start()
      .then(() => setCameraReady(true))
      .catch((e: Error) => setCameraError(e.message));
    cameraRef.current = cam;

    return cleanup;
  }, [active, cleanup]);

  return { videoRef, focusScore, headPose, cameraReady, cameraError };
}
