import React, { useState } from "react";

function App() {
  const [formData, setFormData] = useState({
    Age: "",
    Income: "",
    LoanAmount: "",
    CreditScore: "",
    MonthsEmployed: "",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const payload = {
      Age: parseInt(formData.Age),
      Income: parseFloat(formData.Income),
      LoanAmount: parseFloat(formData.LoanAmount),
      CreditScore: parseInt(formData.CreditScore),
      MonthsEmployed: parseInt(formData.MonthsEmployed),
    };

    try {
      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Prediction pipeline failed.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Unexpected server error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* LEFT SIDE: FORM */}
        <div className="p-6 lg:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-black text-indigo-600 tracking-tight">
              CLICS Loan Risk Analyzer
            </h1>
            <p className="text-slate-600 mt-1.5 text-xs leading-relaxed font-medium">
              ML-powered loan risk evaluation system for detecting high-risk
              applicants using machine learning models.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* AGE */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Age
              </label>
              <input
                type="number"
                name="Age"
                required
                min="18"
                max="100"
                value={formData.Age}
                onChange={handleChange}
                placeholder="Enter applicant age"
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition font-medium"
              />
            </div>

            {/* INCOME */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Monthly Income
              </label>
              <input
                type="number"
                name="Income"
                required
                value={formData.Income}
                onChange={handleChange}
                placeholder="Enter monthly income"
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition font-medium"
              />
            </div>

            {/* LOAN */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Loan Amount
              </label>
              <input
                type="number"
                name="LoanAmount"
                required
                value={formData.LoanAmount}
                onChange={handleChange}
                placeholder="Requested loan amount"
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition font-medium"
              />
            </div>

            {/* GRID FIELDS */}
            <div className="grid grid-cols-2 gap-4">
              {/* CREDIT SCORE */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Credit Score
                </label>
                <input
                  type="number"
                  name="CreditScore"
                  required
                  min="100"
                  max="900"
                  value={formData.CreditScore}
                  onChange={handleChange}
                  placeholder="100 - 900"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition font-medium"
                />
              </div>

              {/* EMPLOYED */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Months Employed
                </label>
                <input
                  type="number"
                  name="MonthsEmployed"
                  required
                  value={formData.MonthsEmployed}
                  onChange={handleChange}
                  placeholder="Duration"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm text-slate-900 outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition font-medium"
                />
              </div>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg text-white font-bold text-sm tracking-wide transition-all duration-200 shadow-md ${
                loading
                  ? "bg-blue-300 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 active:scale-[0.99]"
              }`}
            >
              {loading ? "Running Prediction..." : "Evaluate Loan Risk"}
            </button>
          </form>
        </div>

        {/* RIGHT SIDE: DASHBOARD DISPLAY */}
        <div className="bg-gradient-to-br from-slate-950 to-blue-950 text-white p-6 lg:p-8 flex items-center justify-center border-t md:border-t-0 md:border-l border-slate-800">
          {/* INITIAL STATE */}
          {!loading && !result && !error && (
            <div className="text-center">
              <div className="text-4xl mb-4">📊</div>
              <h2 className="text-xl font-bold mb-2 tracking-tight text-white">
                Prediction Dashboard
              </h2>
              <p className="text-slate-300 text-xs leading-relaxed max-w-xs mx-auto font-medium">
                Fill the applicant information and generate AI-powered risk
                assessment reports instantly.
              </p>
            </div>
          )}

          {/* LOADING */}
          {loading && (
            <div className="text-center">
              <div className="h-10 w-10 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-4"></div>
              <h3 className="text-lg font-bold tracking-tight text-white">
                Processing Application
              </h3>
              <p className="text-slate-300 mt-1 text-xs font-medium">
                Running prediction pipeline...
              </p>
            </div>
          )}

          {/* ERROR */}
          {error && (
            <div className="w-full bg-red-950/40 border border-red-500/50 rounded-xl p-5 text-center">
              <h3 className="text-base font-bold text-red-400 mb-1">
                Prediction Failed
              </h3>
              <p className="text-red-200 text-xs font-medium">{error}</p>
            </div>
          )}

          {/* RESULT STATE */}
          {result && (
            <div className="w-full max-w-xs text-center animate-fadeIn">
              <p className="uppercase tracking-[3px] text-[10px] font-bold text-blue-400 mb-3">
                Assessment Result
              </p>

              <div
                className={`inline-block px-5 py-2 rounded-full text-xs font-black tracking-wide mb-5 shadow-sm ${
                  result.prediction === 1
                    ? "bg-red-500/20 text-red-300 border border-red-500/40"
                    : "bg-green-500/20 text-green-300 border border-green-500/40"
                }`}
              >
                {result.risk_status}
              </div>

              <div className="bg-white/[0.04] backdrop-blur-sm rounded-xl p-5 border border-white/10 shadow-inner">
                <div className="flex justify-between mb-2.5 text-xs font-bold">
                  <span className="text-slate-300">Defaulter Probability</span>
                  <span
                    className={
                      result.prediction === 1
                        ? "text-red-400"
                        : "text-green-400"
                    }
                  >
                    {result.defaulter_probability}%
                  </span>
                </div>

                {/* Progress Bar Container */}
                <div className="w-full bg-white/10 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-2.5 rounded-full transition-all duration-700 ease-out ${
                      result.prediction === 1 ? "bg-red-500" : "bg-green-500"
                    }`}
                    style={{
                      width: `${result.defaulter_probability}%`,
                    }}
                  ></div>
                </div>

                <p className="text-[10px] text-slate-400 mt-3 italic font-medium">
                  High-precision threshold configured at 70%.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
