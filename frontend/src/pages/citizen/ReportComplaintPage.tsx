import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Cpu,
  LocateFixed,
  Upload,
  X,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { Badge, Button, Card, Input, Select, Textarea } from '../../components/common';
import { apiRequest, ApiError } from '../../services/api';
import { complaintService } from '../../services/complaintService';
import { COMPLAINT_CATEGORIES, type Complaint } from '../../types/complaint';

interface AIClassifyResponse {
  status: string;
  suggested_category: string | null;
  confidence: number | null;
  raw_label: string | null;
  model_id: string;
  message: string;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export function ReportComplaintPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(COMPLAINT_CATEGORIES[0]);
  const [severity, setSeverity] = useState('medium');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AIClassifyResponse | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image size must be 5 MB or less.');
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setAiResult(null);
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    setAiResult(null);
  };

  const handleAnalyzeImage = async () => {
    if (!imageFile) return;
    setAiBusy(true);
    try {
      const fd = new FormData();
      fd.append('image', imageFile);
      const res = await apiRequest<AIClassifyResponse>('/ai/classify-image', {
        method: 'POST',
        body: fd,
      });
      setAiResult(res);
    } catch (err) {
      setAiResult({
        status: 'unavailable',
        suggested_category: null,
        confidence: null,
        raw_label: null,
        model_id: '',
        message: err instanceof ApiError ? err.detail : 'Unable to reach AI service.',
      });
    } finally {
      setAiBusy(false);
    }
  };

  const handleGeolocate = () => {
    setGeoStatus(null);
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser. Please enter location manually.');
      return;
    }
    setGeoStatus('Requesting location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude.toFixed(6));
        setLongitude(pos.coords.longitude.toFixed(6));
        setGeoStatus('Coordinates captured.');
      },
      () => {
        setGeoStatus('Location permission declined. You can still enter the address or coordinates manually.');
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 4) {
      setError('Issue title must be at least 4 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please provide at least 10 characters describing the issue.');
      return;
    }
    if (address.trim().length < 3) {
      setError('Please provide a street address or landmark.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('severity_reported', severity);
    formData.append('address', address.trim());
    if (latitude.trim()) formData.append('latitude', latitude.trim());
    if (longitude.trim()) formData.append('longitude', longitude.trim());
    if (additionalDetails.trim()) formData.append('additional_details', additionalDetails.trim());
    if (imageFile) formData.append('image', imageFile);
    if (aiResult?.suggested_category) formData.append('ai_suggested_category', aiResult.suggested_category);
    if (aiResult?.confidence !== null && aiResult?.confidence !== undefined) {
      formData.append('ai_confidence', String(aiResult.confidence));
    }
    if (aiResult?.status) formData.append('ai_status', aiResult.status);

    setSubmitting(true);
    try {
      const created = await complaintService.submitComplaint(formData);
      setSubmittedComplaint(created);
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedComplaint) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card variant="elevated" padding="lg" className="text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--status-success-bg)] text-[var(--status-success-text)]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <Badge tone="amethyst">Reference: {submittedComplaint.reference_code}</Badge>
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">Complaint Submitted</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Your issue has been logged with{' '}
              <strong className="capitalize text-[var(--text-primary)]">{submittedComplaint.priority}</strong>{' '}
              priority (Score: {submittedComplaint.priority_score}/100).
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to={`/complaints/${submittedComplaint.id}`}>
              <Button variant="primary" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Track Complaint Status
              </Button>
            </Link>
            <Button
              variant="secondary"
              onClick={() => {
                setSubmittedComplaint(null);
                setTitle('');
                setDescription('');
                setAddress('');
                setAdditionalDetails('');
                clearImage();
              }}
            >
              Report Another Issue
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <Card variant="elevated" padding="lg" className="space-y-5">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Issue Details</h2>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl bg-[var(--status-danger-bg)] px-4 py-3 text-sm text-[var(--status-danger-text)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Input
            label="Issue Title"
            name="title"
            required
            placeholder="e.g., Deep pothole near Sector 14 Metro Gate"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={COMPLAINT_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <Select
              label="Reported Severity"
              name="severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              options={[
                { value: 'low', label: 'Low — Minor inconvenience' },
                { value: 'medium', label: 'Medium — Moderate disruption' },
                { value: 'high', label: 'High — Significant hazard' },
                { value: 'critical', label: 'Critical — Immediate safety risk' },
              ]}
            />
          </div>

          <Textarea
            label="Description"
            name="description"
            required
            placeholder="Describe the issue clearly, including landmarks and impact on commuters or residents..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Textarea
            label="Additional Details (Optional)"
            name="additional_details"
            placeholder="Any helpful context such as time observed or recurring pattern..."
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(e.target.value)}
          />
        </Card>

        <Card variant="default" padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Location</h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleGeolocate}
              leftIcon={<LocateFixed className="h-4 w-4" />}
            >
              Use Current Location
            </Button>
          </div>
          {geoStatus && <p className="text-xs text-[var(--text-secondary)]">{geoStatus}</p>}

          <Input
            label="Street Address / Landmark"
            name="address"
            required
            placeholder="e.g., MG Road, Near City Hospital"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Latitude (Optional)"
              name="latitude"
              type="number"
              step="any"
              placeholder="28.6139"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
            />
            <Input
              label="Longitude (Optional)"
              name="longitude"
              type="number"
              step="any"
              placeholder="77.2090"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
            />
          </div>
        </Card>
      </div>

      {/* Right Column: Image Upload & Submit */}
      <div className="space-y-6 lg:col-span-5">
        <Card variant="default" padding="lg" className="space-y-4">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">Photo Evidence (Optional)</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Accepted formats: JPEG, PNG, WebP (Max 5 MB).
          </p>

          {imagePreview ? (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)]">
                <img src={imagePreview} alt="Complaint preview" className="h-56 w-full object-cover" />
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Remove uploaded image"
                  className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                isLoading={aiBusy}
                onClick={handleAnalyzeImage}
                leftIcon={<Cpu className="h-4 w-4" />}
                className="w-full"
              >
                Analyse Photo with AI
              </Button>
              {aiResult && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={aiResult.status === 'predicted' ? 'amethyst' : 'info'}>
                      AI Status: {aiResult.status}
                    </Badge>
                    {aiResult.confidence !== null && (
                      <span className="font-semibold text-[var(--text-secondary)]">
                        Score: {Math.round(aiResult.confidence * 100)}%
                      </span>
                    )}
                  </div>
                  <p className="text-[var(--text-secondary)]">{aiResult.message}</p>
                  {aiResult.suggested_category && (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setCategory(aiResult.suggested_category!)}
                    >
                      Apply "{aiResult.suggested_category}"
                    </Button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-10 text-center transition-colors hover:border-[var(--accent-primary)]">
              <Upload className="mb-2 h-7 w-7 text-[var(--accent-primary)]" />
              <span className="text-sm font-semibold text-[var(--text-primary)]">Click to upload photo</span>
              <span className="mt-1 text-xs text-[var(--text-muted)]">JPEG, PNG or WebP up to 5 MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />
            </label>
          )}
        </Card>

        <Card variant="glass" padding="lg" className="space-y-4">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">Ready to submit?</h3>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Your report will receive a unique tracking reference, an explainable priority score, and
            live status notifications as authorities review and assign it.
          </p>
          <Button type="submit" variant="primary" size="lg" isLoading={submitting} className="w-full">
            Submit Complaint
          </Button>
        </Card>
      </div>
    </form>
  );
}
