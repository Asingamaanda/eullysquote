// src/pages/index.tsx
import { useEffect, useMemo, useState } from 'react';

type Catalog = {
  baseSizes: { name: string; serves: number; basePrice: number }[];
  perExtraLayer: number;
  flavours: { name: string; extra: number }[];
  fillings: { name: string; extra: number }[];
  toppings: { name: string; extra: number }[];
  extras: { name: string; extra: number }[];
  packagingFlat: number;
  deliveryPerKm: number;
  vatRate: number;
};

export default function Home() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [selections, setSelections] = useState<any>({
    size: '8"',
    layers: 2,
    flavour: 'Vanilla',
    filling: 'Vanilla Buttercream',
    toppings: [] as string[],
    extras: [] as string[],
    deliveryKm: 0,
    date: '',
    name: '',
    email: '',
    phone: ''
  });
  const [estimate, setEstimate] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{ link: string; id: string } | null>(null);

  useEffect(() => {
    fetch('/api/estimate', { method: 'POST', body: JSON.stringify({ mode: 'catalog' }) })
      .then(r => r.json()).then(d => setCatalog(d.catalog));
  }, []);

  useEffect(() => {
    if (!catalog) return;
    const payload = {
      selections: {
        size: selections.size,
        layers: selections.layers,
        flavour: selections.flavour,
        filling: selections.filling,
        toppings: selections.toppings,
        extras: selections.extras,
        deliveryKm: selections.deliveryKm
      }
    };
    fetch('/api/estimate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(r => r.json()).then(d => setEstimate(d.estimate));
  }, [catalog, selections.size, selections.layers, selections.flavour, selections.filling, selections.toppings, selections.extras, selections.deliveryKm]);

  const change = (k: string, v: any) => setSelections((s: any) => ({ ...s, [k]: v }));
  const toggleMulti = (k: 'toppings' | 'extras', name: string) =>
    setSelections((s: any) => {
      const set = new Set(s[k]); set.has(name) ? set.delete(name) : set.add(name);
      return { ...s, [k]: Array.from(set) };
    });

  const canSubmit = useMemo(() => selections.name && selections.email && selections.date && selections.size && estimate, [selections, estimate]);

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch('/api/submit-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer: { name: selections.name, email: selections.email, phone: selections.phone }, selections, estimate })
      });
      const data = await res.json();
      if (res.ok) setSuccess({ link: data.paymentLink, id: data.quoteId });
      else alert('Failed to submit');
    } finally { setSubmitting(false); }
  };

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ background: 'linear-gradient(135deg,#fff7ed,#fff1f2)' }}>
      <div className="mx-auto max-w-5xl grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2" style={{ backdropFilter: 'blur(6px)' }}>
          <div className="border rounded-xl p-4 space-y-4 bg-white/60 border-orange-100">
            <h1 className="text-2xl font-bold">Build your cake</h1>
            {!catalog && <div>Loading options…</div>}
            {catalog && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <div className="text-sm">Size</div>
                    <select className="w-full border rounded p-2" value={selections.size} onChange={e => change('size', e.target.value)}>
                      {catalog.baseSizes.map(s => <option key={s.name} value={s.name}>{s.name} — Serves {s.serves}</option>)}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <div className="text-sm">Layers</div>
                    <input type="number" min={1} className="w-full border rounded p-2" value={selections.layers} onChange={e => change('layers', Number(e.target.value))}/>
                  </label>
                  <label className="space-y-1">
                    <div className="text-sm">Flavour</div>
                    <select className="w-full border rounded p-2" value={selections.flavour} onChange={e => change('flavour', e.target.value)}>
                      {catalog.flavours.map(f => <option key={f.name} value={f.name}>{f.name} {f.extra ? `( +R${f.extra} )` : ''}</option>)}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <div className="text-sm">Filling</div>
                    <select className="w-full border rounded p-2" value={selections.filling} onChange={e => change('filling', e.target.value)}>
                      {catalog.fillings.map(f => <option key={f.name} value={f.name}>{f.name} {f.extra ? `( +R${f.extra} )` : ''}</option>)}
                    </select>
                  </label>
                  <div className="col-span-2">
                    <div className="text-sm mb-1">Toppings</div>
                    <div className="flex flex-wrap gap-2">
                      {catalog.toppings.map(t => (
                        <button key={t.name} onClick={() => toggleMulti('toppings', t.name)}
                          className={`px-3 py-1 rounded-full border ${selections.toppings.includes(t.name) ? 'bg-lime-200' : 'bg-white/70'}`}>
                          {t.name} {t.extra ? `( +R${t.extra} )` : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-sm mb-1">Extras</div>
                    <div className="flex flex-wrap gap-2">
                      {catalog.extras.map(t => (
                        <button key={t.name} onClick={() => toggleMulti('extras', t.name)}
                          className={`px-3 py-1 rounded-full border ${selections.extras.includes(t.name) ? 'bg-lime-200' : 'bg-white/70'}`}>
                          {t.name} {t.extra ? `( +R${t.extra} )` : ''}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="space-y-1">
                    <div className="text-sm">Delivery distance (km)</div>
                    <input type="number" min={0} className="w-full border rounded p-2" value={selections.deliveryKm} onChange={e => change('deliveryKm', Number(e.target.value))}/>
                  </label>
                  <label className="space-y-1">
                    <div className="text-sm">Preferred date</div>
                    <input type="date" className="w-full border rounded p-2" value={selections.date} onChange={e => change('date', e.target.value)}/>
                  </label>
                  <label className="col-span-2 space-y-1">
                    <div className="text-sm">Name</div>
                    <input className="w-full border rounded p-2" value={selections.name} onChange={e => change('name', e.target.value)}/>
                  </label>
                  <label className="space-y-1">
                    <div className="text-sm">Email</div>
                    <input type="email" className="w-full border rounded p-2" value={selections.email} onChange={e => change('email', e.target.value)}/>
                  </label>
                  <label className="space-y-1">
                    <div className="text-sm">Phone (optional)</div>
                    <input className="w-full border rounded p-2" value={selections.phone} onChange={e => change('phone', e.target.value)}/>
                  </label>
                </div>
                <div className="pt-2">
                  <button disabled={!canSubmit || submitting} onClick={submit}
                    className="w-full md:w-auto bg-[#D97B5C] text-white rounded-lg px-4 py-2 disabled:opacity-60">
                    {submitting ? 'Sending…' : 'Send Quote Request'}
                  </button>
                </div>
                {success && (
                  <div className="text-sm mt-2">
                    Quote submitted! Ref #{success.id}. Pay now (mock):{' '}
                    <a className="underline text-blue-700" href={success.link} target="_blank">Payment Link</a>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <aside className="border rounded-xl p-4 h-fit sticky top-4 bg-white/60 border-orange-100" style={{ backdropFilter: 'blur(6px)' }}>
          <h2 className="text-lg font-semibold mb-2">Your estimate</h2>
          {!estimate && <div>Choose options to see pricing…</div>}
          {estimate && (
            <div className="space-y-2">
              <Row label="Subtotal (excl. VAT)" value={estimate.subtotalExVat}/>
              <Row label={`VAT (${(estimate.breakdown?.vat/estimate.subtotalExVat*100||15).toFixed(0)}%)`} value={estimate.vat}/>
              <Row label="Total (incl. VAT)" value={estimate.totalIncVat} bold/>
              <div className="text-xs opacity-70 pt-1">This is an estimate; final pricing may vary.</div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

function Row({ label, value, bold=false }: { label: string; value: number; bold?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className={`text-sm ${bold ? 'font-semibold' : ''}`}>{label}</span>
      <span className={`text-sm ${bold ? 'font-semibold' : ''}`}>R {Number(value || 0).toFixed(2)}</span>
    </div>
  );
}
