import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  UploadCloud,
  ImagePlus,
  Video,
  Film,
  Square,
  Check,
  CheckCircle2,
  X,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.jsx';
import { LocationPicker } from '../../components/forms/LocationPicker.jsx';
import { aiDetectionService } from '../../services/aiDetectionService.js';
import { reportService } from '../../services/reportService.js';
import { ISSUE_CATEGORIES, getCategoryById } from '../../constants/categories.js';
import { APP_CONFIG } from '../../constants/config.js';
import { cn } from '../../utils/cn.js';

const STEPS = [
  { id: 1, label: 'Upload Media' },
  { id: 2, label: 'Location' },
  { id: 3, label: 'Details' },
  { id: 4, label: 'AI Analysis' },
  { id: 5, label: 'Review' },
];

const PHOTO_TIPS = [
  'Upload clear photos or a short video',
  'Include the full issue area',
  'Use proper lighting',
];

function mapDetectedCategory(rawClass, streetlight) {
  if (rawClass === 'pothole' || rawClass === 'road_crack') return 'pothole';
  if (rawClass === 'garbage_overflow') return 'garbage';
  if (rawClass === 'damaged_footpath') return 'footpath';
  if (rawClass === 'drainage_issue') return 'drainage';
  if (rawClass === 'water_leakage') return 'water_leakage';
  if (streetlight?.label?.includes('not_working')) return 'streetlight';
  return null;
}

export function ReportIssuePage() {
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const liveVideoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);

  const [step, setStep] = useState(1);
  const [submittedId, setSubmittedId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [images, setImages] = useState([]); // [{ id, file, previewUrl }]
  const [videoEvidence, setVideoEvidence] = useState(null); // { file, previewUrl }
  const [cameraOpen, setCameraOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const [location, setLocation] = useState({
    lat: APP_CONFIG.defaultMapCenter[0],
    lng: APP_CONFIG.defaultMapCenter[1],
    address: 'MG Road Junction, Central Zone',
  });
  const [details, setDetails] = useState({
    category: 'pothole',
    description: '',
    notes: '',
  });

  useEffect(() => {
    if (!isRecording) return undefined;
    const timer = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecording]);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
    setIsRecording(false);
  };

  const handleImagesSelect = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    const remainingSlots = APP_CONFIG.upload.maxImages - images.length;
    if (remainingSlots <= 0) {
      toast.error(`You can attach up to ${APP_CONFIG.upload.maxImages} images.`);
      return;
    }

    const valid = [];
    for (const file of incoming.slice(0, remainingSlots)) {
      if (!APP_CONFIG.upload.allowedTypes.includes(file.type)) {
        toast.error(`${file.name}: use JPG, PNG, or WEBP.`);
        continue;
      }
      if (file.size > APP_CONFIG.upload.maxFileSizeBytes) {
        toast.error(`${file.name}: must be under ${APP_CONFIG.upload.maxFileSizeMB} MB.`);
        continue;
      }
      valid.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (valid.length > 0) {
      setImages((prev) => [...prev, ...valid]);
      setAiResult(null);
      setAiError('');
    }
    if (imageInputRef.current) imageInputRef.current.value = '';
  };

  const removeImage = (id) => {
    setImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
    setAiResult(null);
    setAiError('');
  };

  const handleVideoFileSelect = (file) => {
    if (!file) return;
    if (!APP_CONFIG.upload.allowedVideoTypes.includes(file.type)) {
      toast.error('Please upload an MP4, WebM, or MOV video.');
      return;
    }
    if (file.size > APP_CONFIG.upload.maxVideoSizeBytes) {
      toast.error(`Video must be smaller than ${APP_CONFIG.upload.maxVideoSizeMB} MB.`);
      return;
    }
    if (videoEvidence?.previewUrl) URL.revokeObjectURL(videoEvidence.previewUrl);
    setVideoEvidence({ file, previewUrl: URL.createObjectURL(file) });
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const removeVideo = () => {
    if (videoEvidence?.previewUrl) URL.revokeObjectURL(videoEvidence.previewUrl);
    setVideoEvidence(null);
  };

  const startLiveCamera = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      toast.error('Live video recording is not supported in this browser.');
      return;
    }
    try {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: true,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;
      setCameraOpen(true);
      setRecordSeconds(0);

      setTimeout(() => {
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
        }
      }, 50);

      chunksRef.current = [];
      const mimeType = MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : 'video/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
        const file = new File([blob], `live-evidence-${Date.now()}.${ext}`, {
          type: mimeType,
        });
        if (videoEvidence?.previewUrl) URL.revokeObjectURL(videoEvidence.previewUrl);
        setVideoEvidence({ file, previewUrl: URL.createObjectURL(file) });
        stopCameraStream();
        toast.success('Live video attached.');
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      stopCameraStream();
      toast.error('Camera permission denied or camera not available.');
    }
  };

  const stopAndSaveRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    } else {
      stopCameraStream();
    }
  };

  const runLiveAnalysis = async () => {
    const primaryImage = images[0]?.file;
    if (!primaryImage) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await aiDetectionService.analyzeImage(primaryImage);
      setAiResult(res.data || res);
    } catch (err) {
      setAiError(
        err.message || 'AI engine unavailable right now. You can still submit your report.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleNext = () => {
    if (step === 1 && images.length === 0 && !videoEvidence) {
      toast.error('Please upload at least one image or video first.');
      return;
    }
    const nextStep = Math.min(5, step + 1);
    setStep(nextStep);
    if (nextStep === 4 && images.length > 0 && !aiResult) {
      runLiveAnalysis();
    }
  };

  const handleSubmit = async () => {
    if (images.length === 0 && !videoEvidence) {
      toast.error('Please attach at least one image or video first.');
      setStep(1);
      return;
    }
    if (details.description.trim().length < 10) {
      toast.error('Please add a description of at least 10 characters.');
      setStep(3);
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      images.forEach((img) => formData.append('media', img.file));
      if (videoEvidence?.file) {
        formData.append('media', videoEvidence.file);
      }
      formData.append('category', details.category);
      formData.append('description', details.description.trim());
      formData.append('notes', details.notes.trim());
      formData.append('location', location.address);
      formData.append('latitude', String(location.lat));
      formData.append('longitude', String(location.lng));

      const created = await reportService.createReport(formData);
      const id = created?.reportId || created?.id || 'RPT-NEW';
      setSubmittedId(id);
      toast.success(`Report ${id} submitted successfully.`);
    } catch (err) {
      toast.error(err.message || 'Could not submit report. Please ensure you are signed in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedCategory = getCategoryById(details.category);
  const detections = aiResult?.detections || [];
  const topDet = detections[0];
  const streetlight = aiResult?.streetlight_classification;
  const suggestedCatId = mapDetectedCategory(topDet?.class, streetlight);
  const suggestedCat = suggestedCatId ? getCategoryById(suggestedCatId) : null;
  const imgW = aiResult?.quality?.resolution?.width || 1;
  const imgH = aiResult?.quality?.resolution?.height || 1;

  if (submittedId) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <Card className="text-center py-12 px-6 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <h1 className="font-[Manrope] text-2xl font-bold text-[#0F172A]">
            Report Submitted Successfully
          </h1>
          <p className="text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
            Your report <span className="font-mono font-semibold text-[#0F172A]">{submittedId}</span>{' '}
            has been logged for review by the <strong>{selectedCategory.department}</strong> team.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <Link to="/citizen/reports">
              <Button variant="primary">View My Reports</Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => {
                setSubmittedId(null);
                setStep(1);
                images.forEach((i) => URL.revokeObjectURL(i.previewUrl));
                setImages([]);
                removeVideo();
                setAiResult(null);
                setAiError('');
                setDetails({ category: 'pothole', description: '', notes: '' });
              }}
            >
              Submit Another
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageHeader
        eyebrow="Citizen Reporting"
        title="Report a Civic Issue"
        description="Attach multiple photos or record a live video, pin the street location, and submit."
      />

      <Card padding="md">
        <ol className="flex items-center justify-between gap-2">
          {STEPS.map((s, idx) => {
            const isActive = s.id === step;
            const isDone = s.id < step;
            return (
              <React.Fragment key={s.id}>
                <li className="flex flex-col items-center text-center min-w-0">
                  <button
                    type="button"
                    onClick={() => s.id <= step && setStep(s.id)}
                    className="flex flex-col items-center gap-1.5 cursor-pointer group focus:outline-none"
                  >
                    <span
                      className={cn(
                        'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                        isDone
                          ? 'bg-[#10B981] text-white'
                          : isActive
                          ? 'bg-[#4F46E5] text-white ring-4 ring-[#E0E7FF]'
                          : 'bg-[#F1F5F9] text-[#64748B] border border-[#E5E9F2]'
                      )}
                    >
                      {isDone ? <Check className="w-4 h-4" aria-hidden="true" /> : s.id}
                    </span>
                    <span
                      className={cn(
                        'hidden sm:block text-xs font-semibold truncate',
                        isActive ? 'text-[#0F172A]' : isDone ? 'text-[#059669]' : 'text-[#64748B]'
                      )}
                    >
                      {s.label}
                    </span>
                  </button>
                </li>
                {idx < STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={cn(
                      'flex-1 h-0.5 rounded-full -mt-4 sm:-mt-5',
                      s.id < step ? 'bg-[#10B981]' : 'bg-[#E5E9F2]'
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </ol>
      </Card>

      <Card className="space-y-6">
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h2 className="font-[Manrope] text-lg font-bold text-[#0F172A]">
                  Upload Photos or Live Video
                </h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Attach up to {APP_CONFIG.upload.maxImages} photos and/or record or upload a video.
                </p>
              </div>

              {/* Dropzone for multiple images */}
              <div
                onClick={() => imageInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleImagesSelect(e.dataTransfer.files);
                }}
                className="border-2 border-dashed border-[#CBD5E1] hover:border-[#4F46E5] rounded-2xl py-8 px-6 text-center bg-[#F8FAFC] transition-colors cursor-pointer"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#EEF2FF] text-[#2563EB] flex items-center justify-center mx-auto mb-2.5">
                  <UploadCloud className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Drag &amp; drop multiple photos here, or click to select
                </p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Up to {APP_CONFIG.upload.maxImages} images ({images.length}/{APP_CONFIG.upload.maxImages}) · Max {APP_CONFIG.upload.maxFileSizeMB}MB each
                </p>
                <input
                  ref={imageInputRef}
                  type="file"
                  multiple
                  accept={APP_CONFIG.upload.allowedTypes.join(',')}
                  onChange={(e) => handleImagesSelect(e.target.files)}
                  className="hidden"
                />
              </div>

              {/* Video Buttons */}
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={ImagePlus}
                  onClick={() => imageInputRef.current?.click()}
                >
                  Add Photos ({images.length}/{APP_CONFIG.upload.maxImages})
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={Video}
                  onClick={startLiveCamera}
                  disabled={cameraOpen}
                >
                  Record Live Video
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={Film}
                  onClick={() => videoInputRef.current?.click()}
                >
                  Upload Video File
                </Button>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  onChange={(e) => handleVideoFileSelect(e.target.files?.[0])}
                  className="hidden"
                />
              </div>

              {/* Live Camera Recorder Box */}
              {cameraOpen && (
                <div className="rounded-2xl overflow-hidden border border-[#4F46E5] bg-[#0F172A] p-3 space-y-3">
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-video">
                    <video
                      ref={liveVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                    {isRecording && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EF4444] text-white text-xs font-bold">
                        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                        REC 00:{String(recordSeconds).padStart(2, '0')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={stopCameraStream}>
                      Cancel
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      leftIcon={Square}
                      onClick={stopAndSaveRecording}
                    >
                      Stop &amp; Attach Video
                    </Button>
                  </div>
                </div>
              )}

              {/* Selected Images Strip */}
              {images.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {images.map((item) => (
                    <div
                      key={item.id}
                      className="relative rounded-xl overflow-hidden border border-[#E5E9F2] bg-[#F8FAFC]"
                    >
                      <img
                        src={item.previewUrl}
                        alt="Evidence preview"
                        className="h-24 w-32 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(item.id)}
                        aria-label="Remove image"
                        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-[#0F172A]/80 text-white hover:bg-[#EF4444] cursor-pointer"
                      >
                        <X className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Attached Video Preview */}
              {videoEvidence && (
                <div className="relative rounded-2xl overflow-hidden border border-[#E5E9F2] bg-[#0F172A] p-2">
                  <video
                    src={videoEvidence.previewUrl}
                    controls
                    className="w-full max-h-56 rounded-xl bg-black"
                  />
                  <button
                    type="button"
                    onClick={removeVideo}
                    aria-label="Remove video"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Remove Video ({videoEvidence.file.name})
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-b from-[#EFF6FF] to-[#EEF2FF]/70 border border-[#DBEAFE] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <h3 className="font-[Manrope] text-sm font-bold text-[#0F172A]">
                  Tips for better results:
                </h3>
              </div>

              <ul className="space-y-2.5">
                {PHOTO_TIPS.map((tip) => (
                  <li key={tip} className="flex items-center gap-2.5 text-sm text-[#334155]">
                    <span className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex justify-end">
                <svg viewBox="0 0 220 130" className="w-48 h-28" aria-hidden="true">
                  <g fill="#C7D2FE" opacity="0.65">
                    <rect x="10" y="36" width="24" height="94" rx="3" />
                    <rect x="40" y="18" width="28" height="112" rx="3" />
                    <rect x="74" y="45" width="22" height="85" rx="3" />
                  </g>
                  <circle cx="155" cy="40" r="14" fill="#0F172A" />
                  <path d="M130 130 C130 82 180 82 180 130 Z" fill="#4F46E5" />
                  <rect x="108" y="64" width="18" height="30" rx="4" fill="#1E293B" />
                  <rect x="111" y="68" width="12" height="20" rx="2" fill="#93C5FD" />
                </svg>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-[Manrope] text-lg font-bold text-[#0F172A]">
                Step 2: Pin Issue Location
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Use Current Location for high-accuracy GPS + automatic street/city name, or click on the map.
              </p>
            </div>
            <LocationPicker location={location} onChange={setLocation} />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <h2 className="font-[Manrope] text-lg font-bold text-[#0F172A]">
                Step 3: Issue Details
              </h2>
              <p className="text-sm text-[#64748B] mt-1">
                Select the best category and describe what you observed (min 10 characters).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ISSUE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setDetails((p) => ({ ...p, category: cat.id }))}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all cursor-pointer',
                    details.category === cat.id
                      ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#3730A3] font-semibold'
                      : 'border-[#E5E9F2] bg-white text-[#475569] hover:border-[#CBD5E1]'
                  )}
                >
                  <p className="text-sm">{cat.shortLabel}</p>
                  <p className="text-[11px] opacity-80 mt-0.5 truncate">{cat.department}</p>
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Description
              </label>
              <textarea
                rows={4}
                value={details.description}
                onChange={(e) => setDetails((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe size, safety impact, and exact position..."
                className="w-full p-3.5 rounded-xl border border-[#E5E9F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Additional Notes (Optional)
              </label>
              <input
                type="text"
                value={details.notes}
                onChange={(e) => setDetails((p) => ({ ...p, notes: e.target.value }))}
                className="w-full h-10 px-3.5 rounded-xl border border-[#E5E9F2] text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-[Manrope] text-lg font-bold text-[#0F172A]">
                  Step 4: AI Analysis
                </h2>
                <p className="text-sm text-[#64748B] mt-1">
                  Live analysis from CivicLens computer vision engine.
                </p>
              </div>
              {aiResult?.demo && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] text-xs font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  Demo Data
                </span>
              )}
            </div>

            {images.length === 0 ? (
              <div className="rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-5 text-sm text-[#475569]">
                Video evidence attached ({videoEvidence?.file?.name}). No still image was uploaded for YOLOv8 preview — continue to Step 5 to submit your video.
              </div>
            ) : aiLoading ? (
              <div className="py-12 flex justify-center">
                <LoadingSpinner size="lg" showLabel label="Analyzing image with YOLOv8..." />
              </div>
            ) : aiError ? (
              <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#B45309]">
                {aiError}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="relative rounded-2xl bg-[#0F172A] aspect-[4/3] overflow-hidden flex items-center justify-center">
                  <div className="relative w-full h-full">
                    <img
                      src={images[0].previewUrl}
                      alt="AI analyzed preview"
                      className="w-full h-full object-contain"
                    />
                    {detections.map((det, idx) => {
                      const b = det.bounding_box || {};
                      return (
                        <div
                          key={idx}
                          style={{
                            left: `${(b.x1 / imgW) * 100}%`,
                            top: `${(b.y1 / imgH) * 100}%`,
                            width: `${((b.x2 - b.x1) / imgW) * 100}%`,
                            height: `${((b.y2 - b.y1) / imgH) * 100}%`,
                          }}
                          className="absolute border-2 border-[#EF4444] bg-[#EF4444]/15 rounded"
                        >
                          <span className="px-1.5 py-0.5 bg-[#EF4444] text-white text-[10px] font-bold uppercase whitespace-nowrap">
                            {det.class} · {Math.round(det.confidence * 100)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl border border-[#E5E9F2] p-4 space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      Detection Result
                    </p>
                    {topDet ? (
                      <>
                        <p className="text-base font-bold text-[#0F172A] capitalize">
                          {topDet.class.replace('_', ' ')} ({detections.length} found)
                        </p>
                        <div className="w-full h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                          <div
                            className="h-full bg-[#4F46E5] rounded-full"
                            style={{ width: `${Math.round(topDet.confidence * 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-[#64748B]">
                          {Math.round(topDet.confidence * 100)}% confidence · Uncertainty: {topDet.uncertainty}
                        </p>
                      </>
                    ) : streetlight ? (
                      <>
                        <p className="text-base font-bold text-[#0F172A] capitalize">
                          Streetlight: {streetlight.label.replace('_', ' ')}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Classifier confidence: {Math.round(streetlight.confidence * 100)}%
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-[#64748B]">
                        No pothole, road crack, or garbage issue detected in this image — flagged for human review.
                      </p>
                    )}

                    {suggestedCat && suggestedCat.id !== details.category && (
                      <button
                        type="button"
                        onClick={() => {
                          setDetails((p) => ({ ...p, category: suggestedCat.id }));
                          toast.success(`Category updated to ${suggestedCat.shortLabel}.`);
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF2FF] text-[#4F46E5] text-xs font-semibold hover:bg-[#E0E7FF] transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        Switch category to {suggestedCat.shortLabel}
                      </button>
                    )}
                  </div>

                  {aiResult?.severity && (
                    <div className="rounded-xl border border-[#E5E9F2] p-4 space-y-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Visual Severity Assessment
                      </p>
                      <PriorityBadge
                        priority={aiResult.severity.category}
                        score={Math.round(aiResult.severity.score)}
                        showScore
                      />
                      <p className="text-xs text-[#64748B] leading-relaxed">
                        {aiResult.severity.explanation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="font-[Manrope] text-lg font-bold text-[#0F172A]">
              Step 5: Review &amp; Submit
            </h2>
            <div className="rounded-2xl border border-[#E5E9F2] bg-[#F8FAFC] p-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-[#E5E9F2] pb-2.5">
                <span className="text-[#64748B]">Evidence Attached</span>
                <span className="font-semibold text-[#0F172A]">
                  {images.length} photo{images.length === 1 ? '' : 's'}
                  {videoEvidence ? ' · 1 video' : ''}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#E5E9F2] pb-2.5">
                <span className="text-[#64748B]">Category</span>
                <span className="font-semibold text-[#0F172A]">{selectedCategory.label}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-[#E5E9F2] pb-2.5">
                <span className="text-[#64748B]">Location</span>
                <span className="font-semibold text-[#0F172A] text-right">{location.address}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Coordinates</span>
                <span className="font-mono text-xs text-[#0F172A]">
                  {location.lat}, {location.lng}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-[#E5E9F2]">
          <Button
            variant="outline"
            leftIcon={ArrowLeft}
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
          >
            Back
          </Button>

          {step < 5 ? (
            <Button variant="primary" rightIcon={ArrowRight} onClick={handleNext}>
              Next Step
            </Button>
          ) : (
            <Button
              variant="primary"
              isLoading={isSubmitting}
              leftIcon={CheckCircle2}
              onClick={handleSubmit}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

export default ReportIssuePage;