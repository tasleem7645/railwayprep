import React, { useMemo, useState } from 'react';
import { Cake, IndianRupee, CheckCircle2, XCircle, Clock, Share2 } from 'lucide-react';
import {
  AGE_RELAXATION_CATEGORIES,
  RAILWAY_PAY_LEVELS,
  evaluateRailwayAgeEligibility,
  calculateRailwaySalary,
} from '../utils/ageAndSalaryCalculator';
import { trackEvent } from '../utils/googleServices';

export default function AgeSalaryCalculatorPanel() {
  const [subMode, setSubMode] = useState('age'); // 'age' | 'salary'

  // Exact Age Checker State
  const [dob, setDob] = useState('2001-05-15');
  const [refDate, setRefDate] = useState('2026-07-01');
  const [categoryId, setCategoryId] = useState('OBC');

  // 7th CPC Salary Calculator State
  const [payLevelId, setPayLevelId] = useState('level2_alp');
  const [daPercent, setDaPercent] = useState(53);
  const [cityClass, setCityClass] = useState('Y');
  const [monthlyKm, setMonthlyKm] = useState(4000);
  const [ratePer100Km, setRatePer100Km] = useState(525);

  const ageResult = useMemo(
    () => evaluateRailwayAgeEligibility(dob, refDate, categoryId),
    [dob, refDate, categoryId]
  );

  const salaryResult = useMemo(
    () =>
      calculateRailwaySalary({
        payLevelId,
        daPercent,
        cityClass,
        monthlyKm,
        ratePer100Km,
      }),
    [payLevelId, daPercent, cityClass, monthlyKm, ratePer100Km]
  );

  const handlePayPresetChange = (id) => {
    setPayLevelId(id);
    const p = RAILWAY_PAY_LEVELS.find((item) => item.id === id);
    if (p?.supportsRunning) {
      if (p.defaultMonthlyKm) setMonthlyKm(p.defaultMonthlyKm);
      if (p.defaultRatePer100Km) setRatePer100Km(p.defaultRatePer100Km);
    }
    trackEvent('age_salary_calculated', { mode: 'salary', pay_level: id });
  };

  const handleShareSalary = () => {
    trackEvent('tool_whatsapp_share', {
      tool_name: 'age-salary',
      pay_level: payLevelId,
      in_hand: salaryResult.estimatedInHand,
    });
    const text = `*Railway In-Hand Salary Estimate (RailwayPrep)*\nPost: ${salaryResult.preset.label}\nBasic Pay: ₹${salaryResult.basicPay.toLocaleString('en-IN')}\nEstimated Gross Salary: *₹${salaryResult.grossSalary.toLocaleString('en-IN')}*/month\nEstimated In-Hand (after NPS): *₹${salaryResult.estimatedInHand.toLocaleString('en-IN')}*/month\n\nEstimate only. Check your age eligibility and salary here:\nhttps://railwayprep.com/tools/rrb-age-salary-calculator`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="rp-tool-a space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            setSubMode('age');
            trackEvent('age_salary_calculated', { mode: 'age' });
          }}
          className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer transition-all ${
            subMode === 'age'
              ? 'bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 shadow-lg'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <Cake className="w-4 h-4" />
          <span>RRB Age Eligibility Checker (DOB)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setSubMode('salary');
            trackEvent('age_salary_calculated', { mode: 'salary', pay_level: payLevelId });
          }}
          className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer transition-all ${
            subMode === 'salary'
              ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg'
              : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <IndianRupee className="w-4 h-4" />
          <span>7th CPC Railway In-Hand Salary</span>
        </button>
      </div>
      <p className="rp-tool-note text-center">Sample values are shown. Enter your own details to see your result.</p>

      {/* SUB-MODE A: AGE ELIGIBILITY CHECKER */}
      {subMode === 'age' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-5">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Cake className="w-5 h-5 text-teal-400" />
                <span>Check Age Eligibility from Date of Birth</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                See your exact age and eligible railway recruitments, including category relaxation (OBC +3 years, SC/ST +5 years, PwBD).
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1.5">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => {
                    setDob(e.target.value);
                    trackEvent('age_salary_calculated', { mode: 'age', category: categoryId });
                  }}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-bold text-white focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1.5">Cut-off Date (as per CEN notification)</label>
                <input
                  type="date"
                  value={refDate}
                  onChange={(e) => setRefDate(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-bold text-white focus:border-teal-400 focus:outline-none"
                />
                <div className="flex gap-2 mt-2">
                  {['2026-01-01', '2026-07-01', '2027-01-01'].map((dt) => (
                    <button
                      key={dt}
                      type="button"
                      onClick={() => setRefDate(dt)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                        refDate === dt ? 'bg-teal-500/20 border-teal-400 text-teal-300' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {dt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1.5">Reservation Category (age relaxation)</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-bold text-white focus:border-teal-400 focus:outline-none"
                >
                  {AGE_RELAXATION_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label} (+{c.years} Years Relaxation)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {ageResult && (
              <div className="p-4 rounded-2xl bg-slate-950/90 border border-teal-500/35 text-center">
                <div className="text-[11px] font-bold text-slate-400 uppercase">Age as on {refDate}</div>
                <div className="text-2xl font-black text-teal-300 mt-1">
                  {ageResult.age.years} Yrs • {ageResult.age.months} Mos • {ageResult.age.days} Days
                </div>
                <div className="text-[11px] text-emerald-400 mt-1 font-semibold">
                  Applied Relaxation: +{ageResult.category.years} Years ({ageResult.category.label})
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-4">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-300">
              Railway Recruitment Age Benchmark Matrix
            </h3>
            {ageResult ? (
              <div className="space-y-2.5">
                {ageResult.rows.map((r) => (
                  <div
                    key={r.exam}
                    className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-sm text-white">{r.exam}</div>
                      <div className="text-[11px] text-slate-400">
                        {r.post} • Allowed: {r.minAge}–{r.allowedMax} Yrs (UR Max {r.maxAgeUr})
                      </div>
                    </div>
                    {r.status === 'eligible' ? (
                      <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-black inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                      </span>
                    ) : r.status === 'underage' ? (
                      <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 text-xs font-black inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Wait until {r.minAge} yrs
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/35 text-rose-300 text-xs font-black inline-flex items-center gap-1">
                        <XCircle className="w-3.5 h-3.5" /> Over Age
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-rose-300">Please choose a valid date of birth and cut-off date.</div>
            )}
            <p className="text-[11px] text-slate-400">
              Always confirm the age-calculation date and any special relaxation from the official CEN notification issued by RRB.
            </p>
          </div>
        </div>
      )}

      {/* SUB-MODE B: 7TH CPC SALARY CALCULATOR */}
      {subMode === 'salary' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-3xl p-4 sm:p-8 shadow-xl space-y-5">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-amber-400" />
                <span>7th CPC Railway Post Salary &amp; Running Allowance Estimator</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Estimate the gross and in-hand salary for ALP, Technician, NTPC Station Master, Goods Guard and Group D posts by posting-city class.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1.5">Railway Post &amp; Pay Level</label>
                <select
                  value={payLevelId}
                  onChange={(e) => handlePayPresetChange(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm font-bold text-white focus:border-amber-400 focus:outline-none"
                >
                  {RAILWAY_PAY_LEVELS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label} (Basic ₹{p.basicPay.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between font-bold text-slate-300 mb-1.5">
                    <span>Dearness Allowance (DA %)</span>
                    <span className="text-amber-300">{daPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min="46"
                    max="65"
                    step="1"
                    value={daPercent}
                    onChange={(e) => setDaPercent(Number(e.target.value))}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1.5">Posting City HRA Class</label>
                  <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                    {[
                      { code: 'X', label: 'X (Metro)' },
                      { code: 'Y', label: 'Y (Tier-2)' },
                      { code: 'Z', label: 'Z (Town)' },
                    ].map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setCityClass(c.code)}
                        className={`min-h-[40px] py-2 px-1 rounded-xl font-bold text-[11px] min-[420px]:text-xs cursor-pointer border break-words ${
                          cityClass === c.code
                            ? 'bg-amber-500 text-slate-950 border-amber-400 font-black'
                            : 'bg-slate-950 text-slate-300 border-slate-800'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {salaryResult.preset.supportsRunning && (
                <div className="p-4 rounded-2xl bg-slate-950/90 border border-teal-500/30 space-y-3">
                  <div className="flex justify-between font-bold text-teal-300">
                    <span>Monthly Running Kilometres (ALP / Goods Guard)</span>
                    <span>{monthlyKm} km</span>
                  </div>
                  <input
                    type="range"
                    min="1000"
                    max="7000"
                    step="250"
                    value={monthlyKm}
                    onChange={(e) => setMonthlyKm(Number(e.target.value))}
                    className="w-full accent-teal-400 cursor-pointer"
                  />
                  <div className="text-[11px] text-slate-400 flex flex-wrap justify-between gap-2">
                    <span>Running Rate per 100 km (₹):</span>
                    <input
                      type="number"
                      value={ratePer100Km}
                      onChange={(e) => setRatePer100Km(Number(e.target.value) || 0)}
                      className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-right font-bold text-white"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-900 border border-amber-500/30 rounded-3xl p-4 sm:p-8 shadow-2xl space-y-4">
            <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
              {salaryResult.preset.levelTag} • City {cityClass} ({salaryResult.hraPct}% HRA)
            </div>
            <div>
              <div className="text-xs text-slate-400">Estimated Monthly In-Hand Pay</div>
              <div className="text-4xl font-black text-white mt-1">
                ₹{salaryResult.estimatedInHand.toLocaleString('en-IN')}
                <span className="text-sm text-slate-400 font-semibold"> / month</span>
              </div>
              <div className="text-xs text-emerald-400 font-semibold mt-1">
                Estimated Gross: ₹{salaryResult.grossSalary.toLocaleString('en-IN')}/mo
              </div>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-400">Basic Pay</span>
                <span className="font-bold text-white">₹{salaryResult.basicPay.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">DA ({daPercent}%{salaryResult.payElement > 0 ? ' incl. 30% Pay Element' : ''})</span>
                <span className="font-bold text-emerald-300">+ ₹{salaryResult.daAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">HRA ({salaryResult.hraPct}%)</span>
                <span className="font-bold text-emerald-300">+ ₹{salaryResult.hraAmount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transport Allowance</span>
                <span className="font-bold text-emerald-300">+ ₹{salaryResult.transportAllowance.toLocaleString('en-IN')}</span>
              </div>
              {salaryResult.runningAllowance > 0 && (
                <div className="flex justify-between">
                  <span className="text-teal-300 font-semibold">Kilometre Running Allowance</span>
                  <span className="font-bold text-teal-300">+ ₹{salaryResult.runningAllowance.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-800/80">
                <span className="text-rose-300">NPS (10%) &amp; Std Deductions</span>
                <span className="font-bold text-rose-300">- ₹{(salaryResult.npsDeduction + salaryResult.miscDeductions).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShareSalary}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Share Salary Estimate on WhatsApp</span>
            </button>

            <p className="text-[10px] text-slate-400">
              Estimate only, based on 7th CPC pay. Night duty, overtime, national-holiday and departmental allowances may be additional, depending on actual duty and posting.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
