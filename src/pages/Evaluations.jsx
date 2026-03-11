import { useEffect, useState } from 'react';
import { datasetsApi, evalsApi, trainingRunsApi } from '../services/api';

export default function Evaluations() {
  const [datasets, setDatasets] = useState([]);
  const [datasetId, setDatasetId] = useState('');
  const [running, setRunning] = useState(false);
  const [lastRun, setLastRun] = useState(null);
  const [results, setResults] = useState([]);

  const loadDatasets = async () => {
    const d = await datasetsApi.list();
    setDatasets(Array.isArray(d) ? d : []);
    if (!datasetId && d?.[0]?.id) setDatasetId(d[0].id);
  };

  useEffect(() => {
    loadDatasets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runEval = async () => {
    if (!datasetId) return;
    setRunning(true);
    try {
      const out = await evalsApi.run(datasetId, {});
      setLastRun(out.run);
      const items = await trainingRunsApi.results(out.run.id);
      setResults(Array.isArray(items) ? items : []);
    } catch (e) {
      alert(e.message);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Evaluations</h1>
          <p className="text-sm text-slate-600">
            Run batch evaluation on a dataset version. (Generation + scoring will be enabled next.)
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select value={datasetId} onChange={(e) => setDatasetId(e.target.value)} className="px-3 py-2 border rounded-lg">
            <option value="">Select dataset</option>
            {datasets.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <button
            onClick={runEval}
            disabled={!datasetId || running}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-60"
          >
            {running ? 'Running…' : 'Run evaluation'}
          </button>
          {lastRun ? (
            <div className="text-sm text-slate-600 ml-auto">
              Last run: <span className="font-medium">{lastRun.id}</span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-3 font-medium text-slate-700">Doc type</th>
              <th className="text-left p-3 font-medium text-slate-700">Overall</th>
              <th className="text-left p-3 font-medium text-slate-700">Reason</th>
              <th className="text-left p-3 font-medium text-slate-700">Review</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-3">{r.trainingExample?.documentType}</td>
                <td className="p-3">{(r.scoreOverall ?? 0).toFixed(2)}</td>
                <td className="p-3">{r.failureReason || '—'}</td>
                <td className="p-3">{r.reviewStatus}</td>
              </tr>
            ))}
            {results.length === 0 ? (
              <tr>
                <td className="p-6 text-center text-slate-500" colSpan={4}>
                  No results yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

