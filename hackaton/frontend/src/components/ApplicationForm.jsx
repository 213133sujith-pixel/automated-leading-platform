import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Loader2 } from 'lucide-react';

const ApplicationForm = ({ onAdd }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    creditScore: '',
    income: '',
    employmentYears: '',
    existingDebt: '',
    utilityPayments: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:3000/api/underwrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (!response.ok) throw new Error('API request failed. Is the backend running?');
      
      const result = await response.json();
      onAdd({ ...result, inputData: formData });
      navigate('/');
    } catch (err) {
      console.error(err);
      // Fallback local logic in case backend isn't running (for fault tolerance and seamless demo)
      console.warn("Backend not reachable. Using fallback local underwriting logic.");
      fallbackLocalUnderwriting();
    } finally {
      setLoading(false);
    }
  };

  const fallbackLocalUnderwriting = () => {
    let score = 500;
    let reasons = [];
    let dti = Number(formData.income) > 0 ? (Number(formData.existingDebt) / Number(formData.income)) * 100 : 100;
    
    // Mimic backend logic
    if (Number(formData.creditScore) > 750) { score += 200; reasons.push("Excellent credit history."); }
    else if (Number(formData.creditScore) < 500) { score -= 200; reasons.push("Critically low credit score."); }
    else { reasons.push("Average credit history."); }

    if (dti < 30) { score += 100; reasons.push("Healthy Debt-To-Income (DTI) ratio."); }
    else if (dti > 50) { score -= 150; reasons.push("High Debt-To-Income ratio indicates strain."); }
    
    if (Number(formData.employmentYears) > 5) { score += 100; reasons.push("Long-term employment stability reduces risk."); }
    
    if (Number(formData.utilityPayments) >= 8) { score += 50; reasons.push("Consistent alternative payment history."); }

    let decision = score >= 750 ? "Approved" : (score >= 600 ? "Manual Review Needed" : "Rejected");
    let biasWarning = null;
    if (decision === "Rejected" && Number(formData.employmentYears) > 5 && Number(formData.utilityPayments) >= 8) {
      biasWarning = "Potential Bias Flagged: Applicant showed strong alternative stability but was rejected strictly on traditional credit factors. A manual overlay is recommended.";
    }

    onAdd({
      decision,
      riskScore: score,
      approvedLimit: decision === "Approved" ? Number(formData.income) * 0.5 : 0,
      interestRate: decision === "Approved" ? 5.5 : (decision === "Manual Review Needed" ? 8.5 : 0),
      explanations: reasons,
      biasWarning,
      inputData: formData
    });
    navigate('/');
  };

  // Pre-fill mock user profiles
  const fillProfile = (profileType) => {
    if (profileType === 'strong') {
      setFormData({ creditScore: '780', income: '120000', employmentYears: '8', existingDebt: '25000', utilityPayments: '10' });
    } else if (profileType === 'bias_risky') {
      setFormData({ creditScore: '450', income: '65000', employmentYears: '6', existingDebt: '15000', utilityPayments: '9' });
    } else {
      setFormData({ creditScore: '650', income: '85000', employmentYears: '2', existingDebt: '40000', utilityPayments: '6' });
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="section-title">New Application</h1>
      <p className="section-subtitle">Submit applicant financial and behavioral data</p>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        <button className="btn btn-secondary" onClick={() => fillProfile('strong')}>Load Ideal Candidate</button>
        <button className="btn btn-secondary" onClick={() => fillProfile('bias_risky')}>Load Bias Detection Case</button>
        <button className="btn btn-secondary" onClick={() => fillProfile('average')}>Load Average Case</button>
      </div>

      <div className="glass-panel">
        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Traditional Credit Score</label>
              <input type="number" name="creditScore" value={formData.creditScore} onChange={handleChange} className="form-input" placeholder="e.g. 720" required />
            </div>
            <div className="form-group">
              <label className="form-label">Annual Income ($)</label>
              <input type="number" name="income" value={formData.income} onChange={handleChange} className="form-input" placeholder="e.g. 80000" required />
            </div>
            <div className="form-group">
              <label className="form-label">Existing Debt ($)</label>
              <input type="number" name="existingDebt" value={formData.existingDebt} onChange={handleChange} className="form-input" placeholder="e.g. 20000" required />
            </div>
            <div className="form-group">
              <label className="form-label">Employment Stability (Years)</label>
              <input type="number" name="employmentYears" value={formData.employmentYears} onChange={handleChange} className="form-input" placeholder="e.g. 5" required />
            </div>
          </div>
          
          <div className="form-group" style={{ marginTop: '12px' }}>
            <label className="form-label">Alternative Data: Utility Payment History (Waitings 1-10)</label>
            <input type="number" name="utilityPayments" value={formData.utilityPayments} onChange={handleChange} className="form-input" min="1" max="10" placeholder="10 = Always on time" required />
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '4px' }}>Used to augment the credit file for individuals with thin credit histories.</p>
          </div>

          <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <Loader2 className="spinner" /> : <Send size={18} />}
              Run AI Underwriting
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicationForm;
