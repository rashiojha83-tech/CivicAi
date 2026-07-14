import { useState } from 'react';
import UploadZone from '../components/UploadZone';
import ResultCard from '../components/ResultCard';
import Spinner from '../components/Spinner';
import './ReportPage.css';

const API_URL = 'https://civicai-1-wheg.onrender.com/analyze';

export default function ReportPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleFileSelected = (f) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError(null);
    setSubmitted(false);
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setSubmitted(false);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || `Server error: ${res.status}`);
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to the analysis server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleComplaintSubmit = () => {
    setSubmitted(true);
  };

  return (
    <div className="page">
      <div className="container">
        {/* Page header */}
        <div className="report-header">
          <h1 className="section-title">Report a Civic Issue</h1>
          <p className="section-sub">
            Upload a photo of the problem — our AI will identify the issue, assess its severity,
            and draft a formal complaint for the right department.
          </p>
        </div>

        {/* Step 1 — Upload */}
        <div className="report-step">
          <div className="step-label">
            <span className="step-num">1</span> Upload Photo
          </div>
          {!preview ? (
            <UploadZone onFileSelected={handleFileSelected} disabled={loading} />
          ) : (
            <div className="preview-wrap card">
              <img src={preview} alt="Uploaded issue" className="preview-img" />
              <div className="preview-meta">
                <div className="preview-info">
                  <span className="preview-filename">{file.name}</span>
                  <span className="preview-size">
                    ({(file.size / 1024).toFixed(1)} KB)
                  </span>
                </div>
                <button
                  className="btn btn-outline"
                  onClick={handleRemoveFile}
                  disabled={loading}
                >
                  Change Photo
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Step 2 — Submit */}
        {preview && !result && (
          <div className="report-step">
            <div className="step-label">
              <span className="step-num">2</span> Analyse
            </div>
            <div className="card submit-card">
              <p className="submit-description">
                Ready to analyse: <strong>{file?.name}</strong>. Click below to send the image
                to our AI for issue detection and complaint drafting.
              </p>
              <button
                className="btn btn-primary submit-btn"
                onClick={handleSubmit}
                disabled={loading || !file}
              >
                {loading
                  ? 'Analysing…'
                  : '🔎 Submit for Analysis'}
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <Spinner label="AI is analysing your image…" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="error-banner" role="alert">
            <span aria-hidden="true">⚠️</span>
            <div>
              <strong>Analysis failed</strong>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Result */}
        {result && (
          <ResultCard
            result={result}
            onSubmit={handleComplaintSubmit}
            submitted={submitted}
          />
        )}
      </div>
    </div>
  );
}
