import React from 'react';
import { ShieldAlert, CheckCircle, Clock } from 'lucide-react';

const Dashboard = ({ applications }) => {
  const approvedCount = applications.filter(a => a.decision === 'Approved').length;
  const rejectedCount = applications.filter(a => a.decision === 'Rejected').length;
  const manualCount = applications.filter(a => a.decision === 'Manual Review Needed').length;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <h1 className="section-title">Dashboard</h1>
      <p className="section-subtitle">Real-time overview of loan underwriting decisions</p>

      <div className="grid-3" style={{ marginBottom: '40px' }}>
        <div className="stat-card">
          <div className="stat-card-title">Total Applications</div>
          <div className="stat-card-value">{applications.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Approved</div>
          <div className="stat-card-value" style={{ color: 'var(--accent-success)' }}>{approvedCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Action Required</div>
          <div className="stat-card-value" style={{ color: 'var(--accent-warning)' }}>{manualCount}</div>
        </div>
      </div>

      <div className="glass-panel">
        <h2>Recent Applications</h2>
        <div style={{ marginTop: '24px' }}>
          {applications.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No applications submitted yet. Go to New Application to simulate an entry.</p>
          ) : (
            applications.map((app, index) => (
              <div key={index} className="application-card">
                <div className="application-header">
                  <div>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Application #{applications.length - index}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      Score: <strong style={{ color: 'var(--text-primary)' }}>{app.riskScore}</strong> | Requested Income: ${app.inputData.income}
                    </p>
                  </div>
                  <div>
                    {app.decision === 'Approved' && <span className="badge badge-success"><CheckCircle size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-2px' }}/> Approved</span>}
                    {app.decision === 'Rejected' && <span className="badge badge-danger"><ShieldAlert size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-2px' }}/> Rejected</span>}
                    {app.decision === 'Manual Review Needed' && <span className="badge badge-warning"><Clock size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: '-2px' }}/> Manual Review</span>}
                  </div>
                </div>

                {app.decision === 'Approved' && (
                  <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <p style={{ color: 'var(--accent-success)', fontWeight: '600' }}>Approved Limit: ${app.approvedLimit.toLocaleString()}</p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Interest Rate: {app.interestRate}%</p>
                  </div>
                )}

                {app.biasWarning && (
                  <div className="alert-box">
                    <ShieldAlert style={{ flexShrink: 0 }} />
                    <p>{app.biasWarning}</p>
                  </div>
                )}

                <div style={{ marginTop: '8px' }}>
                  <h4 style={{ fontSize: '0.875rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>Decision Explainability:</h4>
                  <ul className="explainer-list">
                    {app.explanations.map((reason, i) => (
                      <li key={i}>{reason}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
