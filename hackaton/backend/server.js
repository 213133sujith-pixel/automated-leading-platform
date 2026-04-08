const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Intelligent Underwriting Engine (Mock Logic)
app.post('/api/underwrite', (req, res) => {
    let { creditScore, income, employmentYears, existingDebt, utilityPayments } = req.body;
    
    // Parse numeric values
    creditScore = Number(creditScore) || 0;
    income = Number(income) || 0;
    employmentYears = Number(employmentYears) || 0;
    existingDebt = Number(existingDebt) || 0;
    utilityPayments = Number(utilityPayments) || 0;
    
    let score = 500; // Base score
    let reasons = [];

    // Credit score weighting
    if (creditScore > 750) {
        score += 200;
        reasons.push("Excellent credit history significantly improves reliability.");
    } else if (creditScore > 650) {
        score += 100;
        reasons.push("Good credit history positively impacts evaluation.");
    } else if (creditScore < 500) {
        score -= 200;
        reasons.push("Critically low credit score significantly increases risk profile.");
    } else {
        score -= 50;
        reasons.push("Below average credit score raises moderate risk.");
    }

    // DTI weighting
    const dti = income > 0 ? (existingDebt / income) * 100 : 100;
    if (dti < 30) {
        score += 100;
        reasons.push("Healthy Debt-To-Income (DTI) ratio demonstrates strong financial management.");
    } else if (dti > 50) {
        score -= 150;
        reasons.push(`High Debt-To-Income ratio (${Math.round(dti)}%) indicates financial strain.`);
    } else {
        reasons.push(`Moderate Debt-To-Income ratio (${Math.round(dti)}%).`);
    }

    // Employment stability
    if (employmentYears > 5) {
        score += 100;
        reasons.push("Long-term employment stability reduces risk.");
    } else if (employmentYears < 1) {
        score -= 50;
        reasons.push("Short employment history presents slight earning instability.");
    } else {
        reasons.push("Average employment history length.");
    }

    // Alternative data (utility payments - 1 to 10 scale of on-time)
    if (utilityPayments >= 8) {
        score += 50;
        reasons.push("Consistent alternative payment history (utilities) favorably offsets other risks.");
    } else if (utilityPayments < 5) {
        score -= 50;
        reasons.push("Inconsistent alternative payment history raises minor reliability flags.");
    }

    // Final decision
    let decision = "Rejected";
    let finalLimit = 0;
    let interestRate = 0;

    if (score >= 750) {
        decision = "Approved";
        finalLimit = income * 0.5; // up to 50% of annual income
        interestRate = 5.5; // 5.5%
    } else if (score >= 600) {
        decision = "Manual Review Needed";
        finalLimit = income * 0.2;
        interestRate = 8.5;
    } else {
        decision = "Rejected";
    }

    // Bias check simulation
    // Ensures fairness: alerts if a system rejected someone strictly due to low credit score despite excellent stability
    let biasWarning = null;
    if (decision === "Rejected" && employmentYears > 5 && utilityPayments >= 8) {
        biasWarning = "Potential Bias Flagged: Applicant showed strong alternative stability but was rejected strictly on traditional credit factors. A manual overlay is recommended to ensure inclusive lending.";
    }

    res.json({
        decision,
        riskScore: score,
        approvedLimit: finalLimit,
        interestRate: interestRate,
        explanations: reasons,
        biasWarning
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Intelligent Underwriting Backend running on port ${PORT}`);
});
