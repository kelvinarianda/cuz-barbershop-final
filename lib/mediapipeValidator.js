// Validasi wajah & ekstraksi rasio geometri 478 titik menggunakan MediaPipe Face Landmarker di browser.
// Berjalan di sisi klien tanpa memotong kuota Gemini API.

const DEFAULT_VISION_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18';
const DEFAULT_WASM_ROOT = `${DEFAULT_VISION_CDN}/wasm`;
const DEFAULT_MODEL_URL =
    'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

export const LANDMARK_INDICES = {
    foreheadTop: 10,
    chinBottom: 152,
    noseTip: 1,
    leftEyeOuter: 33,
    rightEyeOuter: 263,
    leftForehead: 54,
    rightForehead: 284,
    leftCheekbone: 234,
    rightCheekbone: 454,
    leftJawCorner: 172,
    rightJawCorner: 397,
};

let landmarkerImagePromise = null;
let landmarkerVideoPromise = null;
let lastVideoTimestamp = 0;

function isHarmlessWasmInfo(msg) {
    return (
        typeof msg === 'string' &&
        (msg.startsWith('INFO:') ||
            /^[IW]\d{4}\s/.test(msg) ||
            msg.includes('XNNPACK delegate') ||
            msg.includes('NORM_RECT without IMAGE_DIMENSIONS') ||
            msg.includes('GL version:'))
    );
}

// Emscripten MediaPipe mencetak log "INFO: Created TensorFlow Lite XNNPACK..." ke console.error,
// yang memicu indikator Issue palsu di Next.js Dev Overlay. Arahkan log INFO ke console.info.
async function withCleanWasmConsole(fn) {
    const origError = console.error;
    console.error = (...args) => {
        if (isHarmlessWasmInfo(args[0])) {
            console.info(...args);
            return;
        }
        origError.apply(console, args);
    };
    try {
        return await fn();
    } finally {
        console.error = origError;
    }
}

function importBrowserModule(url) {
    // Aman untuk Turbopack/Webpack Next.js maupun ESM browser langsung
    return new Function('u', 'return import(u)')(url);
}

async function createLandmarker(runningMode) {
    const { FaceLandmarker, FilesetResolver } = await importBrowserModule(
        `${DEFAULT_VISION_CDN}/vision_bundle.mjs`,
    );
    return withCleanWasmConsole(async () => {
        const vision = await FilesetResolver.forVisionTasks(DEFAULT_WASM_ROOT);
        return FaceLandmarker.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: DEFAULT_MODEL_URL,
                delegate: 'GPU',
            },
            runningMode,
            numFaces: 2,
            outputFaceBlendshapes: false,
            outputFacialTransformationMatrixes: false,
        });
    });
}

export async function getFaceLandmarker(runningMode = 'IMAGE') {
    if (runningMode === 'VIDEO') {
        if (!landmarkerVideoPromise) {
            landmarkerVideoPromise = createLandmarker('VIDEO').catch((err) => {
                landmarkerVideoPromise = null;
                throw err;
            });
        }
        return landmarkerVideoPromise;
    }

    if (!landmarkerImagePromise) {
        landmarkerImagePromise = createLandmarker('IMAGE').catch((err) => {
            landmarkerImagePromise = null;
            throw err;
        });
    }
    return landmarkerImagePromise;
}

const toPixel = (lm, w, h) => ({ x: lm.x * w, y: lm.y * h });
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const round = (num, digits = 3) => Number(num.toFixed(digits));

function angleDeg(a, vertex, c) {
    const v1x = a.x - vertex.x;
    const v1y = a.y - vertex.y;
    const v2x = c.x - vertex.x;
    const v2y = c.y - vertex.y;
    const mag = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
    if (!mag) return 0;
    const cos = Math.min(1, Math.max(-1, (v1x * v2x + v1y * v2y) / mag));
    return (Math.acos(cos) * 180) / Math.PI;
}

function deriveGeometricHint({ lengthToWidth, foreheadToCheekbone, jawToCheekbone, jawToForehead, avgJawAngle }) {
    if (lengthToWidth >= 1.52) return 'Rasio panjang terhadap lebar tinggi (>=1.52), indikasi arah Lonjong.';
    if (foreheadToCheekbone < 0.84 && jawToCheekbone < 0.78) return 'Tulang pipi paling lebar dibanding dahi dan rahang, indikasi arah Diamond.';
    if (jawToForehead < 0.83 && jawToCheekbone < 0.78) return 'Dahi lebih lebar daripada rahang yang meruncing, indikasi arah Hati.';
    if (jawToCheekbone >= 0.86 && avgJawAngle <= 128) return 'Rahang lebar dengan sudut tegas, indikasi arah Kotak.';
    if (lengthToWidth <= 1.24 && avgJawAngle > 128) return 'Panjang dan lebar hampir setara dengan rahang melengkung lembut, indikasi arah Bulat.';
    return 'Proporsi panjang dan lebar seimbang dengan garis rahang halus, indikasi arah Oval.';
}

export function evaluateLandmarks(faceLandmarksList, width, height) {
    const faceCount = faceLandmarksList?.length || 0;

    if (faceCount === 0) {
        return {
            valid: false,
            code: 'NO_FACE',
            message: 'Wajah belum terlihat. Hadapkan wajah ke kamera dengan cahaya cukup.',
            faceCount: 0,
            metrics: null,
            landmarks: null,
            width,
            height,
        };
    }

    if (faceCount > 1) {
        return {
            valid: false,
            code: 'MULTIPLE_FACES',
            message: 'Terlihat lebih dari satu wajah. Pastikan hanya wajahmu di bingkai.',
            faceCount,
            metrics: null,
            landmarks: faceLandmarksList[0],
            width,
            height,
        };
    }

    const lms = faceLandmarksList[0];
    const p = {
        foreheadTop: toPixel(lms[LANDMARK_INDICES.foreheadTop], width, height),
        chinBottom: toPixel(lms[LANDMARK_INDICES.chinBottom], width, height),
        noseTip: toPixel(lms[LANDMARK_INDICES.noseTip], width, height),
        leftEyeOuter: toPixel(lms[LANDMARK_INDICES.leftEyeOuter], width, height),
        rightEyeOuter: toPixel(lms[LANDMARK_INDICES.rightEyeOuter], width, height),
        leftForehead: toPixel(lms[LANDMARK_INDICES.leftForehead], width, height),
        rightForehead: toPixel(lms[LANDMARK_INDICES.rightForehead], width, height),
        leftCheekbone: toPixel(lms[LANDMARK_INDICES.leftCheekbone], width, height),
        rightCheekbone: toPixel(lms[LANDMARK_INDICES.rightCheekbone], width, height),
        leftJawCorner: toPixel(lms[LANDMARK_INDICES.leftJawCorner], width, height),
        rightJawCorner: toPixel(lms[LANDMARK_INDICES.rightJawCorner], width, height),
    };

    const marginX = width * 0.015;
    const marginY = height * 0.015;
    const isClipped = [p.noseTip, p.leftEyeOuter, p.rightEyeOuter, p.chinBottom].some(
        (pt) => pt.x < marginX || pt.x > width - marginX || pt.y < marginY || pt.y > height - marginY,
    );
    if (isClipped) {
        return {
            valid: false,
            code: 'FACE_CLIPPED',
            message: 'Wajah terlalu dekat ke tepi. Geser ke tengah bingkai.',
            faceCount: 1,
            metrics: null,
            landmarks: lms,
            width,
            height,
        };
    }

    const cheekboneWidth = dist(p.leftCheekbone, p.rightCheekbone);
    if (cheekboneWidth / Math.min(width, height) < 0.22) {
        return {
            valid: false,
            code: 'FACE_TOO_FAR',
            message: 'Wajah terlalu jauh. Dekatkan sedikit ke kamera.',
            faceCount: 1,
            metrics: null,
            landmarks: lms,
            width,
            height,
        };
    }

    const rollDeg = Math.abs(
        (Math.atan2(p.rightEyeOuter.y - p.leftEyeOuter.y, Math.abs(p.rightEyeOuter.x - p.leftEyeOuter.x)) * 180) / Math.PI,
    );
    if (rollDeg > 14) {
        return {
            valid: false,
            code: 'HEAD_TILTED',
            message: 'Kepala terlalu miring. Tegakkan wajahmu.',
            faceCount: 1,
            metrics: null,
            landmarks: lms,
            width,
            height,
        };
    }

    const distNoseLeft = dist(p.noseTip, p.leftCheekbone);
    const distNoseRight = dist(p.noseTip, p.rightCheekbone);
    const yawAsymmetry = Math.abs(distNoseLeft - distNoseRight) / (distNoseLeft + distNoseRight);
    if (yawAsymmetry > 0.2) {
        return {
            valid: false,
            code: 'HEAD_TURNED',
            message: 'Wajah menoleh ke samping. Hadap lurus ke depan.',
            faceCount: 1,
            metrics: null,
            landmarks: lms,
            width,
            height,
        };
    }

    const estimatedFaceLength = dist(p.foreheadTop, p.chinBottom) * 1.08;
    const foreheadWidth = dist(p.leftForehead, p.rightForehead);
    const jawWidth = dist(p.leftJawCorner, p.rightJawCorner);
    const avgJawAngle =
        (angleDeg(p.leftCheekbone, p.leftJawCorner, p.chinBottom) +
            angleDeg(p.rightCheekbone, p.rightJawCorner, p.chinBottom)) / 2;

    const lengthToWidth = estimatedFaceLength / cheekboneWidth;
    const foreheadToCheekbone = foreheadWidth / cheekboneWidth;
    const jawToCheekbone = jawWidth / cheekboneWidth;
    const jawToForehead = jawWidth / foreheadWidth;

    return {
        valid: true,
        code: 'OK',
        message: 'Posisi wajah pas. Siap dipotret.',
        faceCount: 1,
        landmarks: lms,
        width,
        height,
        metrics: {
            landmark_count: lms.length,
            length_to_width_ratio: round(lengthToWidth),
            forehead_to_cheekbone_ratio: round(foreheadToCheekbone),
            jaw_to_cheekbone_ratio: round(jawToCheekbone),
            jaw_to_forehead_ratio: round(jawToForehead),
            jaw_angle_deg: round(avgJawAngle, 1),
            head_roll_deg: round(rollDeg, 1),
            yaw_asymmetry: round(yawAsymmetry, 3),
            geometric_hint: deriveGeometricHint({
                lengthToWidth,
                foreheadToCheekbone,
                jawToCheekbone,
                jawToForehead,
                avgJawAngle,
            }),
        },
    };
}

export async function validateImageBlob(blob) {
    const bitmap = await createImageBitmap(blob);
    try {
        const landmarker = await getFaceLandmarker('IMAGE');
        const res = await withCleanWasmConsole(() => landmarker.detect(bitmap));
        return evaluateLandmarks(res.faceLandmarks, bitmap.width, bitmap.height);
    } finally {
        bitmap.close();
    }
}

export async function validateVideoFrame(videoEl, timestampMs = performance.now()) {
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth || !videoEl.videoHeight) {
        return { valid: false, code: 'NO_VIDEO', message: 'Menyiapkan kamera…', faceCount: 0, metrics: null };
    }
    const landmarker = await getFaceLandmarker('VIDEO');
    const safeTimestamp = Math.max(Math.floor(timestampMs), lastVideoTimestamp + 1);
    lastVideoTimestamp = safeTimestamp;
    const res = await withCleanWasmConsole(() => landmarker.detectForVideo(videoEl, safeTimestamp));
    return evaluateLandmarks(res.faceLandmarks, videoEl.videoWidth, videoEl.videoHeight);
}
