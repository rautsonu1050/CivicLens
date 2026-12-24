import React, { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Upload, ScanEye, Cpu, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader.jsx';
import { Card, CardHeader, CardTitle, CardDescription } from '../../components/common/Card.jsx';
import { Button } from '../../components/common/Button.jsx';
import { PriorityBadge } from '../../components/common/PriorityBadge.jsx';
import { aiDetectionService } from '../../services/aiDetectionService.js';

export function AIDetectionPage() {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [imgSize, setImgSize] = useState({ width: 1, height: 1 });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const handleUpload = async (file) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);

    setResult(null);
    setIsAnalyzing(true);
    try {
      const res = await aiDetectionService.analyzeImage(file);
      const payload = res.data || res;
      setResult(payload);

      if (payload.quality?.resolution?.width && payload.quality?.resolution?.height) {
        setImgSize(payload.quality.resolution);
      }

      const count = payload.detections?.length || 0;
      toast.success(`Analysis complete: ${count} detection(s) found.`);
    } catch (err) {
      toast.error(
        err.message || 'AI detection failed. Make sure the Python AI engine is running on port 8001.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const detections = result?.detections || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Computer Vision"
        title="AI Detection Lab"
        description="Upload or drop a civic photo to run live YOLOv8 detection, quality validation, and severity scoring."
        actions={
          <Button
            variant="primary"
            size="sm"
            leftIcon={Upload}
            isLoading={isAnalyzing}
            onClick={() => inputRef.current?.click()}
          >
            {isAnalyzing ? 'Analyzing...' : 'Upload Test Image'}
          </Button>
        }
      />

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => handleUpload(e.target.files?.[0])}
        className="hidden"
      />

      {result?.quality?.warnings?.length > 0 && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#B45309]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Image quality notice:</strong> {result.quality.warnings.join(' ')}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Visual Detection Frame */}
        <Card className="lg:col-span-7 space-y-4">
          <CardHeader>
            <div>
              <CardTitle className="flex items-center gap-2">
                <ScanEye className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                Visual Detection Frame
              </CardTitle>
              <CardDescription>
                Live bounding boxes returned by the CivicLens CV model.
              </CardDescription>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5]">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              {isAnalyzing ? 'Processing...' : result ? 'Analyzed' : 'Ready'}
            </span>
          </CardHeader>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleUpload(e.dataTransfer.files?.[0]);
            }}
            className="relative rounded-2xl bg-[#0F172A] min-h-[320px] p-3 overflow-hidden flex items-center justify-center"
          >
            {preview ? (
              <div className="relative inline-block max-w-full">
                <img
                  src={preview}
                  alt="Uploaded civic evidence"
                  onLoad={(e) => {
                    if (!result?.quality?.resolution?.width) {
                      setImgSize({
                        width: e.currentTarget.naturalWidth || 1,
                        height: e.currentTarget.naturalHeight || 1,
                      });
                    }
                  }}
                  className="block max-h-[380px] w-auto h-auto rounded-lg"
                />
                {!isAnalyzing &&
                  detections.map((det, idx) => {
                    const box = det.bounding_box || {};
                    if (typeof box.x1 !== 'number') return null;
                    const left = `${(box.x1 / imgSize.width) * 100}%`;
                    const top = `${(box.y1 / imgSize.height) * 100}%`;
                    const width = `${((box.x2 - box.x1) / imgSize.width) * 100}%`;
                    const height = `${((box.y2 - box.y1) / imgSize.height) * 100}%`;
                    return (
                      <div
                        key={idx}
                        style={{ left, top, width, height }}
                        className="absolute border-2 border-[#EF4444] bg-[#EF4444]/10 rounded pointer-events-none"
                      >
                        <span className="inline-block px-1.5 py-0.5 bg-[#EF4444] text-white text-[10px] font-bold uppercase whitespace-nowrap">
                          {det.class} · {Math.round(det.confidence * 100)}%
                        </span>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-center space-y-2 p-8 cursor-pointer text-slate-300 hover:text-white transition-colors"
              >
                <Upload className="w-8 h-8 mx-auto text-[#818CF8]" aria-hidden="true" />
                <p className="text-sm font-semibold">Click or drop an image to inspect</p>
                <p className="text-xs text-slate-400">
                  Supports pothole, road crack, garbage, damaged footpath, drainage, and streetlight photos.
                </p>
              </button>
            )}
          </div>
        </Card>

        {/* Detections & Telemetry */}
        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Detected Issues</CardTitle>
                <CardDescription>
                  {result
                    ? `${detections.length} bounding box(es) detected`
                    : 'Upload an image to see live CV outputs'}
                </CardDescription>
              </div>
              {result?.severity && (
                <PriorityBadge
                  priority={result.severity.category}
                  score={Math.round(result.severity.score)}
                  showScore
                  size="sm"
                />
              )}
            </CardHeader>

            <div className="space-y-4">
              {detections.length === 0 && result && (
                <p className="text-xs text-[#64748B]">
                  No bounding box detections above threshold for this image.
                </p>
              )}

              {detections.map((det, idx) => {
                const pct = Math.round((det.confidence || 0) * 100);
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold text-[#0F172A] capitalize">
                        {det.class.replace(/_/g, ' ')}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#4F46E5]">{pct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#4F46E5]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {result?.streetlight_classification && (
                <div className="rounded-xl bg-[#F8FAFC] border border-[#E5E9F2] p-3 text-xs text-[#334155]">
                  <span className="font-semibold text-[#0F172A]">Streetlight Classifier: </span>
                  {result.streetlight_classification.label} (
                  {Math.round(result.streetlight_classification.confidence * 100)}%)
                </div>
              )}

              {result?.severity?.explanation && (
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {result.severity.explanation}
                </p>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#4F46E5]" aria-hidden="true" />
                Model Telemetry
              </CardTitle>
            </CardHeader>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Model Version</dt>
                <dd className="font-semibold text-[#0F172A]">
                  {result?.model_info?.model_version || 'civiclens-cv-v2.0'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Inference Latency</dt>
                <dd className="font-mono font-semibold text-[#0F172A]">
                  {result ? `${result.processing_time_ms} ms` : '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Human Review Flag</dt>
                <dd className="font-semibold text-[#0F172A]">
                  {result ? (result.requires_human_review ? 'Yes' : 'No') : '—'}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default AIDetectionPage;