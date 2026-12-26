import { useState } from 'react';
import { api } from '../api.js';

export default function AiSummary({ ids }) {
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setError('');
    try {
      const data = await api('/ai/compare', { method: 'POST', body: { ids } });
      if (typeof data.summary !== 'string' || !data.summary.trim()) {
        throw new Error('AI summary unavailable');
      }
      setSummary(data.summary);
    } catch (err) {
      setError(`${err.message}. Please use the comparison insights above.`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="smart-insights">
      <h2>AI comparison</h2>
      <button type="button" onClick={generate} disabled={loading}>
        {loading ? 'Generating...' : 'Generate AI summary'}
      </button>
      {summary && <p>{summary}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}