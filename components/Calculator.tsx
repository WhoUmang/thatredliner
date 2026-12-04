'use client';
import { useMemo, useState } from 'react';

type Mode = 'mileage' | 'fuel' | 'consumption' | 'emi';

export function Calculator({ mode }: { mode: Mode }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [c, setC] = useState('');

  const result = useMemo(() => {
    const x = Number(a);
    const y = Number(b);
    const z = Number(c);

    if (!a || !b || !Number.isFinite(x) || !Number.isFinite(y)) return null;
    if (mode === 'fuel' && (!c || !Number.isFinite(z))) return null;

    if (mode === 'mileage') {
      return x > 0 && y > 0 ? `${(x / y).toFixed(2)} km/l` : null;
    }

    if (mode === 'fuel') {
      return x > 0 && y > 0 && z > 0 ? `₹${((x / y) * z).toFixed(2)}` : null;
    }

    if (mode === 'consumption') {
      return x > 0 && y > 0 ? `${(x / y).toFixed(2)} litres` : null;
    }

    if (!c || !Number.isFinite(z) || x <= 0 || y < 0 || z <= 0) return null;

    const monthlyRate = y / 1200;
    const months = z * 12;
    const emi = monthlyRate === 0
      ? x / months
      : x * monthlyRate * Math.pow(1 + monthlyRate, months)
        / (Math.pow(1 + monthlyRate, months) - 1);

    return Number.isFinite(emi)
      ? `₹${emi.toLocaleString('en-IN', { maximumFractionDigits: 0 })} / month`
      : null;
  }, [a, b, c, mode]);

  const fields = mode === 'mileage'
    ? [['Distance travelled (km)', a, setA], ['Fuel used (litres)', b, setB]] as const
    : mode === 'fuel'
      ? [['Distance (km)', a, setA], ['Mileage (km/l)', b, setB], ['Fuel price (₹/litre)', c, setC]] as const
      : mode === 'consumption'
        ? [['Trip distance (km)', a, setA], ['Vehicle mileage (km/l)', b, setB]] as const
        : [['Loan amount (₹)', a, setA], ['Annual interest rate (%)', b, setB], ['Loan tenure (years)', c, setC]] as const;

  return (
    <div className="calculator">
      <div className="calc-fields">
        {fields.map(([label, value, set]) => (
          <label key={label}>
            {label}
            <input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={value}
              onChange={(event) => set(event.target.value)}
              placeholder="Enter value"
            />
          </label>
        ))}
      </div>
      <div className="calc-result" aria-live="polite">
        <span>YOUR ESTIMATE</span>
        <strong>{result ?? '—'}</strong>
        <small>Indicative calculation only. Actual costs and lender terms may differ.</small>
      </div>
      <button className="text-button" type="button" onClick={() => { setA(''); setB(''); setC(''); }}>
        Reset calculator ↺
      </button>
    </div>
  );
}
