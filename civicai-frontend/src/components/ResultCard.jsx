import './ResultCard.css';

const SEVERITY_BADGE = {
  Low:    'badge-low',
  Medium: 'badge-medium',
  High:   'badge-high',
};

export default function ResultCard({ result, onSubmit, submitted }) {
  const badgeClass = SEVERITY_BADGE[result.severity] || 'badge-medium';

  return (
    <div className="result-card card">
      <div className="result-header">
        <h2 className="result-title">AI Analysis Result</h2>
        <span className={`badge ${badgeClass}`}>{result.severity} Severity</span>
      </div>

      <hr className="divider" />

      <div className="result-grid">
        <ResultField label="Issue Type" value={result.issue_type} icon="🔍" />
        <ResultField label="Recommended Department" value={result.department} icon="🏢" />
      </div>

      <div className="result-field-full">
        <span className="result-label">
          <span aria-hidden="true">📋</span> Reason
        </span>
        <p className="result-value">{result.reason}</p>
      </div>

      <div className="result-complaint-box">
        <div className="complaint-label">
          <span aria-hidden="true">📝</span> Auto-Generated Complaint
        </div>
        <blockquote className="complaint-text">
          {result.complaint_text}
        </blockquote>
      </div>

      <div className="result-actions">
        {submitted ? (
          <div className="submit-success">
            <span aria-hidden="true">✅</span> Complaint submitted successfully!
          </div>
        ) : (
          <button className="btn btn-primary" onClick={onSubmit}>
            <span aria-hidden="true">📤</span> Submit Complaint
          </button>
        )}
      </div>
    </div>
  );
}

function ResultField({ label, value, icon }) {
  return (
    <div className="result-field">
      <span className="result-label">
        <span aria-hidden="true">{icon}</span> {label}
      </span>
      <p className="result-value result-value-strong">{value}</p>
    </div>
  );
}
