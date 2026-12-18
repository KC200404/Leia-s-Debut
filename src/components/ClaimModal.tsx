import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  Image as ImageIcon,
  LoaderCircle,
  RefreshCw,
  Trash2,
  Upload,
  VideoOff,
  X,
} from 'lucide-react';
import { captureVideoFrame, compressImageFile } from '../lib/image';
import { classNames } from '../lib/utils';
import type { Prompt } from '../shared/prompts';
import type { Claim } from '../shared/types';
import { Modal } from './Modal';

type ClaimModalProps = {
  prompt: Prompt;
  /** 0-based position on the player's board. */
  position: number;
  existing: Claim | null;
  onClose: () => void;
  onSave: (input: { personName: string; photo?: string }) => Promise<void>;
  onRemove: (() => Promise<void>) | null;
};

function cameraErrorMessage(error: unknown): string {
  const name = error instanceof DOMException ? error.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Camera access was blocked. Allow camera permission in your browser, or upload a photo instead.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera was found on this device. Upload a photo instead.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Your camera seems busy in another app. Close it and try again, or upload a photo instead.';
  }
  return 'We couldn’t open the camera. Try again, or upload a photo instead.';
}

export function ClaimModal({
  prompt,
  position,
  existing,
  onClose,
  onSave,
  onRemove,
}: ClaimModalProps) {
  const [photo, setPhoto] = useState<string | null>(existing?.photo ?? null);
  const [photoChanged, setPhotoChanged] = useState(false);
  const [name, setName] = useState(existing?.personName ?? '');
  const [mode, setMode] = useState<'idle' | 'camera'>('idle');
  const [cameraLive, setCameraLive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [removing, setRemoving] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraSessionRef = useRef(0);

  const attachStream = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (video && streamRef.current) {
      if (video.srcObject !== streamRef.current) video.srcObject = streamRef.current;
      void video.play().catch(() => undefined);
    }
  }, []);

  const stopCamera = useCallback(() => {
    cameraSessionRef.current += 1;
    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      try {
        videoRef.current.srcObject = null;
      } catch {
        // The element may already be unmounted.
      }
    }
    setCameraLive(false);
    setCameraStarting(false);
  }, []);

  // Always release the camera if the sheet is closed mid-preview.
  useEffect(
    () => () => {
      cameraSessionRef.current += 1;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    },
    [],
  );

  useEffect(() => {
    if (mode === 'camera' && cameraLive) {
      const video = videoRef.current;
      if (video && streamRef.current) {
        if (video.srcObject !== streamRef.current) video.srcObject = streamRef.current;
        void video.play().catch(() => undefined);
      }
    }
  }, [mode, cameraLive]);

  const startCamera = useCallback(async () => {
    setFormError(null);
    setMediaError(null);
    setConfirmRemove(false);
    stopCamera();

    if (!navigator.mediaDevices?.getUserMedia) {
      setMode('camera');
      setMediaError(
        window.isSecureContext === false
          ? 'Your browser only allows the live camera on HTTPS. Use “Upload photo” to open your phone’s camera or photo library instead.'
          : 'This browser can’t open the live camera. Use “Upload photo” to take or choose a photo instead.',
      );
      return;
    }

    const session = cameraSessionRef.current;
    setMode('camera');
    setCameraStarting(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
      });

      if (session !== cameraSessionRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setCameraLive(true);
      setCameraStarting(false);
    } catch (error) {
      if (session !== cameraSessionRef.current) return;
      streamRef.current = null;
      setCameraLive(false);
      setCameraStarting(false);
      setMediaError(cameraErrorMessage(error));
    }
  }, [stopCamera]);

  const cancelCamera = useCallback(() => {
    stopCamera();
    setMediaError(null);
    setMode('idle');
  }, [stopCamera]);

  const handleCapture = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const data = captureVideoFrame(video, true);
    if (!data) {
      setMediaError('The camera is still warming up. Give it a second and try again.');
      return;
    }
    cameraSessionRef.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraLive(false);
    setMode('idle');
    setMediaError(null);
    setPhoto(data);
    setPhotoChanged(true);
  }, []);

  const openFilePicker = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      setFormError(null);
      setMediaError(null);
      setProcessing(true);
      try {
        const data = await compressImageFile(file);
        stopCamera();
        setMode('idle');
        setPhoto(data);
        setPhotoChanged(true);
      } catch (error) {
        setMediaError(
          error instanceof Error
            ? error.message
            : 'We couldn’t use that photo. Try another JPG, PNG or WebP.',
        );
      } finally {
        setProcessing(false);
      }
    },
    [stopCamera],
  );

  const trimmedName = name.trim();
  const canSave =
    Boolean(photo) &&
    trimmedName.length > 0 &&
    mode === 'idle' &&
    !saving &&
    !processing &&
    !removing;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || processing || removing) return;
    if (!photo) {
      setFormError('Add a selfie first — open the camera or upload a photo.');
      return;
    }
    if (!trimmedName) {
      setFormError('Add the name of the person in your selfie.');
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      await onSave({
        personName: trimmedName,
        photo: photoChanged && photo ? photo : undefined,
      });
    } catch (error) {
      setSaving(false);
      setFormError(
        error instanceof Error
          ? error.message
          : 'Something went wrong while saving. Please try again.',
      );
    }
  };

  const handleRemove = async () => {
    if (!onRemove) return;
    setRemoving(true);
    setFormError(null);
    try {
      await onRemove();
    } catch (error) {
      setRemoving(false);
      setFormError(
        error instanceof Error ? error.message : 'We couldn’t remove that tile. Please try again.',
      );
    }
  };

  const showCameraError = mode === 'camera' && !cameraLive && !cameraStarting;
  const busy = saving || removing;

  return (
    <Modal
      open
      onClose={busy ? () => undefined : onClose}
      labelledBy="claim-title"
      describedBy="claim-prompt-text"
      className="claim-panel"
      layerClassName="modal-layer--sheet-mobile"
      dismissOnBackdrop={!busy}
    >
      <form onSubmit={handleSubmit} noValidate>
        <header className="modal-head">
          <div>
            <p className="modal-kicker">
              <span className="modal-kicker__num">Tile {String(position + 1).padStart(2, '0')}</span>
              {existing ? 'Your claim' : 'Claim this tile'}
            </p>
            <h2 id="claim-title" className="modal-title">
              {existing ? 'Your selfie' : 'Snap a selfie together'}
            </h2>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
            disabled={busy}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="prompt-ticket">
          <span className="prompt-ticket__mark" aria-hidden="true">
            “
          </span>
          <p id="claim-prompt-text" className="prompt-ticket__text">
            {prompt.full}
          </p>
        </div>

        <div
          className={classNames(
            'photo-box',
            mode === 'camera' && 'photo-box--camera',
            mode === 'idle' && photo && 'photo-box--has-photo',
          )}
        >
          {mode === 'camera' ? (
            showCameraError ? (
              <div className="photo-box__empty photo-box__error-state">
                <span className="photo-box__icon photo-box__icon--muted" aria-hidden="true">
                  <VideoOff size={26} />
                </span>
                <p className="photo-box__title">Camera unavailable</p>
                <p className="photo-box__error" role="alert">
                  {mediaError}
                </p>
                <div className="photo-box__actions">
                  <button type="button" className="btn btn--gold btn--sm" onClick={startCamera}>
                    <RefreshCw size={16} aria-hidden="true" /> Try again
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline-cream btn--sm"
                    onClick={openFilePicker}
                  >
                    <Upload size={16} aria-hidden="true" /> Upload photo
                  </button>
                </div>
              </div>
            ) : (
              <>
                <video
                  ref={attachStream}
                  className="photo-box__video is-mirrored"
                  autoPlay
                  playsInline
                  muted
                  aria-label="Camera preview"
                />
                {cameraStarting && (
                  <div className="photo-box__veil">
                    <LoaderCircle className="spin" size={22} aria-hidden="true" />
                    Waking up the camera…
                  </div>
                )}
                <div className="photo-box__camera-bar">
                  <button type="button" className="camera-cancel" onClick={cancelCamera}>
                    <X size={16} aria-hidden="true" /> Cancel
                  </button>
                  <button
                    type="button"
                    className="camera-shutter"
                    onClick={handleCapture}
                    disabled={cameraStarting || !cameraLive}
                    aria-label="Take selfie"
                  >
                    <span />
                  </button>
                  <span className="camera-hint">Both faces in frame!</span>
                </div>
              </>
            )
          ) : photo ? (
            <>
              <img className="photo-box__img" src={photo} alt="Selfie preview" />
              <span className="photo-box__stamp">
                <Check size={13} strokeWidth={3} aria-hidden="true" />
                {photoChanged || !existing ? 'Looking good!' : 'Saved selfie'}
              </span>
              <div className="photo-box__photo-bar">
                <button type="button" className="chip-btn" onClick={startCamera}>
                  <Camera size={15} aria-hidden="true" /> Retake
                </button>
                <button type="button" className="chip-btn" onClick={openFilePicker}>
                  <ImageIcon size={15} aria-hidden="true" /> Change
                </button>
              </div>
            </>
          ) : (
            <div className="photo-box__empty">
              <span className="photo-box__icon" aria-hidden="true">
                <Camera size={28} />
              </span>
              <p className="photo-box__title">Your selfie goes here</p>
              <p className="photo-box__help">
                Grab your person and get both faces in frame. You can retake it as many times as
                you like.
              </p>
              {mediaError && (
                <p className="photo-box__error" role="alert">
                  {mediaError}
                </p>
              )}
              <div className="photo-box__actions">
                <button type="button" className="btn btn--gold btn--sm" onClick={startCamera}>
                  <Camera size={16} aria-hidden="true" /> Open camera
                </button>
                <button
                  type="button"
                  className="btn btn--outline-cream btn--sm"
                  onClick={openFilePicker}
                >
                  <Upload size={16} aria-hidden="true" /> Upload photo
                </button>
              </div>
              <p className="photo-box__fineprint">
                On a phone, “Upload photo” opens your camera or photo library.
              </p>
            </div>
          )}

          {processing && (
            <div className="photo-box__veil">
              <LoaderCircle className="spin" size={22} aria-hidden="true" />
              Getting your selfie ready…
            </div>
          )}
        </div>

        {mediaError && mode === 'idle' && photo && (
          <p className="form-error" role="alert">
            {mediaError}
          </p>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="visually-hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handleFileChange}
        />

        <div className="field">
          <label htmlFor="selfie-person-name">Who’s in the selfie?</label>
          <input
            id="selfie-person-name"
            className="text-input"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="Their name (e.g. Maya)"
            maxLength={28}
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint="done"
            disabled={busy}
          />
          <p className="field-hint">
            First name is enough — it’ll appear on your bingo tile. Make sure they really match
            the prompt!
          </p>
        </div>

        {formError && (
          <p className="form-error" role="alert">
            {formError}
          </p>
        )}

        <div className="modal-actions">
          <button type="submit" className="btn btn--primary btn--full" disabled={!canSave}>
            {saving ? (
              <>
                <LoaderCircle className="spin" size={18} aria-hidden="true" /> Saving…
              </>
            ) : (
              <>
                {existing ? 'Save changes' : 'Claim this tile'}
                <ArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>
          <button
            type="button"
            className="btn btn--quiet"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </button>
        </div>

        {existing && onRemove && (
          <div className="claim-remove">
            {confirmRemove ? (
              <div className="remove-confirm" role="alertdialog" aria-label="Confirm removal">
                <p>
                  Remove this selfie with <strong>{existing.personName}</strong>? This frees up the
                  tile and updates your progress.
                </p>
                <div className="remove-confirm__actions">
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={handleRemove}
                    disabled={removing}
                  >
                    {removing ? 'Removing…' : 'Yes, remove'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => setConfirmRemove(false)}
                    disabled={removing}
                  >
                    Keep it
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="text-danger-btn"
                onClick={() => setConfirmRemove(true)}
                disabled={busy}
              >
                <Trash2 size={15} aria-hidden="true" /> Remove from my board
              </button>
            )}
          </div>
        )}
      </form>
    </Modal>
  );
}
