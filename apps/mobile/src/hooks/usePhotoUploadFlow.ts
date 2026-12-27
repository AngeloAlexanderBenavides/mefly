import { useEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import type { CameraViewfinderHandle } from '../components/upload/CameraViewfinder';
import { analyzeOutfitPhoto, ExtractionProgressEvent } from '../lib/api';
import { normalizeWebPhotoDataUrl } from '../lib/cardExport';
import { IS_MOBILE_WEB, IS_WEB, USE_NATIVE_DRIVER } from '../lib/platform';
import { openWebNativeCamera } from '../lib/webCamera';
import type { GarmentSlot, PhotoCandidate } from '../types/models';

export type UploadStage = 'camera' | 'processing' | 'results' | 'error';

export interface UsePhotoUploadFlowOptions {
  addGarmentsFromPhoto: (
    photoUri: string,
    candidates: PhotoCandidate[],
    options?: { equipImmediately?: boolean }
  ) => Promise<number>;
  showMessage: (msg: string) => void;
  onSavedRedirect: (equipImmediately: boolean) => void;
}

export function usePhotoUploadFlow({
  addGarmentsFromPhoto,
  showMessage,
  onSavedRedirect,
}: UsePhotoUploadFlowOptions) {
  const cameraRef = useRef<CameraViewfinderHandle | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const flashAnim = useRef(new Animated.Value(0)).current;
  const wasLiveRef = useRef(false);

  const [stage, setStage] = useState<UploadStage>('camera');
  const [mode, setMode] = useState<'outfit' | 'single'>('outfit');
  const [selectedSlot, setSelectedSlot] = useState<GarmentSlot>('torso');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraLive, setCameraLive] = useState(false);
  const [showPermissionOverlay, setShowPermissionOverlay] = useState(!IS_MOBILE_WEB);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [progressEvent, setProgressEvent] = useState<ExtractionProgressEvent | null>(null);
  const [candidates, setCandidates] = useState<PhotoCandidate[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      cameraRef.current?.stopCamera();
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!IS_WEB || IS_MOBILE_WEB) return;
    let active = true;
    const checkPermission = async () => {
      try {
        if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
        const status = await navigator.permissions.query({
          name: 'camera' as PermissionName,
        });
        if (!active) return;
        if (status.state === 'granted') {
          const result = await cameraRef.current?.startCamera('environment');
          if (!active) return;
          if (result === 'live') {
            setCameraLive(true);
            wasLiveRef.current = true;
            setShowPermissionOverlay(false);
          }
        } else if (status.state === 'denied') {
          setPermissionDenied(true);
          setShowPermissionOverlay(true);
        }
      } catch {
        // Safari may not support permissions.query({ name: 'camera' })
      }
    };
    void checkPermission();
    return () => {
      active = false;
    };
  }, []);

  const runExtraction = async (uri: string) => {
    cameraRef.current?.stopCamera();
    setCameraLive(false);
    setPhotoUri(uri);
    setStage('processing');
    setProgressEvent({ phase: 'checking_queue' });
    setCandidates([]);
    setNote(null);
    setErrorMessage(null);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await analyzeOutfitPhoto(uri, 'garment.jpg', {
        mode,
        slot: selectedSlot,
        signal: controller.signal,
        onProgress: (ev) => {
          if (abortRef.current === controller) {
            setProgressEvent(ev);
          }
        },
      });
      if (abortRef.current !== controller) return;
      setCandidates(res.candidates);
      setNote(res.note);
      setStage('results');
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'No pudimos analizar esta foto. Intenta nuevamente.';
      setErrorMessage(msg);
      setStage('error');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setProgressEvent(null);
      }
    }
  };

  const openNativeCameraFallback = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setPermissionDenied(true);
        showMessage('Necesitamos permiso para abrir la cámara');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setShowPermissionOverlay(false);
        const pickedUri = result.assets[0].uri;
        const normalizedUri = IS_WEB
          ? await normalizeWebPhotoDataUrl(pickedUri, 1024, 0.84)
          : pickedUri;
        await runExtraction(normalizedUri);
      }
    } catch {
      showMessage('No se pudo abrir la cámara en este dispositivo');
    }
  };

  const handleRequestCamera = async () => {
    if (IS_MOBILE_WEB) {
      openWebNativeCamera(facingMode, handleNativeWebPhoto, {
        maxDim: 1024,
        quality: 0.84,
        onError: (msg) => showMessage(msg),
      });
      return;
    }
    if (!IS_WEB) {
      await openNativeCameraFallback();
      return;
    }
    const result = await cameraRef.current?.startCamera(facingMode);
    if (result === 'live') {
      setCameraLive(true);
      wasLiveRef.current = true;
      setPermissionDenied(false);
      setShowPermissionOverlay(false);
    } else if (result === 'denied') {
      setPermissionDenied(true);
      setShowPermissionOverlay(true);
      showMessage('Activa el permiso de cámara o elige de tu galería');
    } else {
      setShowPermissionOverlay(false);
      showMessage('Cámara en vivo no disponible aquí — usa Galería');
    }
  };

  const handlePickGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showMessage('Necesitamos permiso para acceder a tus fotos');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setShowPermissionOverlay(false);
        const pickedUri = result.assets[0].uri;
        const normalizedUri = IS_WEB
          ? await normalizeWebPhotoDataUrl(pickedUri, 1024, 0.84)
          : pickedUri;
        await runExtraction(normalizedUri);
      }
    } catch {
      showMessage('No se pudo abrir la galería en este dispositivo');
    }
  };

  const triggerFlash = () => {
    flashAnim.setValue(0.82);
    Animated.timing(flashAnim, {
      toValue: 0,
      duration: 210,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const handleShutter = async () => {
    if (IS_MOBILE_WEB) {
      openWebNativeCamera(facingMode, handleNativeWebPhoto, {
        maxDim: 1024,
        quality: 0.84,
        onError: (msg) => showMessage(msg),
      });
      return;
    }
    if (cameraLive && IS_WEB) {
      const frameDataUrl = cameraRef.current?.captureFrame();
      if (frameDataUrl) {
        triggerFlash();
        await runExtraction(frameDataUrl);
        return;
      }
    }
    await handleRequestCamera();
  };

  const handleFlipCamera = async () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    if (IS_MOBILE_WEB) {
      showMessage(nextFacing === 'user' ? 'Cámara frontal lista' : 'Cámara trasera lista');
      return;
    }
    if (cameraLive && IS_WEB) {
      const res = await cameraRef.current?.startCamera(nextFacing);
      setCameraLive(res === 'live');
    }
  };

  const handleCancelProcessing = async () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setProgressEvent(null);
    setPhotoUri(null);
    setStage('camera');
    showMessage('Análisis cancelado');
    if (wasLiveRef.current && IS_WEB) {
      const res = await cameraRef.current?.startCamera(facingMode);
      if (res === 'live') setCameraLive(true);
    }
  };

  const handleRetake = async () => {
    setCandidates([]);
    setNote(null);
    setErrorMessage(null);
    setPhotoUri(null);
    setStage('camera');
    if (wasLiveRef.current && IS_WEB) {
      const res = await cameraRef.current?.startCamera(facingMode);
      if (res === 'live') {
        setCameraLive(true);
        setShowPermissionOverlay(false);
      }
    }
  };

  const handleRetryExtraction = async () => {
    if (photoUri) {
      await runExtraction(photoUri);
    }
  };

  const handleToggleCandidate = (idx: number) => {
    setCandidates((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, selected: c.selected === false } : c))
    );
  };

  const handleUpdateCandidateName = (idx: number, nextName: string) => {
    setCandidates((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, name: nextName } : c))
    );
  };

  const handleSave = async (equipImmediately: boolean) => {
    if (!photoUri || !candidates.some((c) => c.selected !== false)) return;
    setSaving(true);
    try {
      await addGarmentsFromPhoto(photoUri, candidates, { equipImmediately });
      onSavedRedirect(equipImmediately);
    } finally {
      setSaving(false);
    }
  };

  const handleNativeWebPhoto = (uri: string) => {
    setShowPermissionOverlay(false);
    void runExtraction(uri);
  };

  return {
    cameraRef,
    flashAnim,
    stage,
    mode,
    setMode,
    selectedSlot,
    setSelectedSlot,
    facingMode,
    cameraLive,
    showPermissionOverlay,
    permissionDenied,
    photoUri,
    progressEvent,
    candidates,
    note,
    errorMessage,
    saving,
    handleRequestCamera,
    handlePickGallery,
    handleShutter,
    handleFlipCamera,
    handleCancelProcessing,
    handleRetake,
    handleRetryExtraction,
    handleToggleCandidate,
    handleUpdateCandidateName,
    handleSave,
    handleNativeWebPhoto,
  };
}
