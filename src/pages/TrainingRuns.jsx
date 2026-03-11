import { useEffect, useState } from 'react';
import { datasetsApi, trainingRunsApi } from '../services/api';

function Badge({ status }) {
  const cls =
    status === 'SUCCEEDED'
      ? 'bg-green-50 text-green-700 border-green-200'
      : status === 'FAILED'
        ? 'bg-red-50 text-red-700 border-red-200'
        : status === 'RUNNING'
          ? 'bg-blue-50 text-blue-700 border-blue-200'
          : 'bg-slate-50 text-slate-700 border-slate-200';
  return <span className={`inline-flex px-2 py-0.5 rounded-full text-xs border ${cls}`}>{status}</span>;
}

export default function TrainingRuns() {
  const [runs, setRuns] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedRun, setSelectedRun] = useState(null);
  const [results, setResults] = useState([]);
  const [form, setForm] = useState({
    type: 'RAG_EVAL',
    dataset_version_id: '',
    base_model: '',
    embedding_model: '',
  });

  const load = async () => {
    const [r, d] = await Promise.all([trainingRunsApi.list(), datasetsApi.list()]);
    setRuns(Array.isArray(r) ? r : []);
    setDatasets(Array.isArray(d) ? d : []);
    if (!form.dataset_version_id && d?.[0]?.id) {
      setForm((f) => ({ ...f, dataset_version_id: d[0].id }));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createRun = async () => {
    await trainingRunsApi.create(form);
    setCreateOpen(false);
    load();
  };

  const openResults = async (run) => {
    setSelectedRun(run);
    const items = await trainingRunsApi.results(run.id);
    setResults(Array.isArray(items) ? items : []);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Training Runs</h1>
          <p className="text-sm text-slate-600">Track evaluation/fine-tuning runs and inspect results.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50">
            Refresh
          </button>
          <button onClick={() => setCreateOpen(true)} className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">
            New run
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left p-3 font-medium text-slate-700">Type</th>
              <th className="text-left p-3 font-medium text-slate-700">Dataset</th>
              <th className="text-left p-3 font-medium text-slate-700">Status</th>
              <th className="text-left p-3 font-medium text-slate-700">Created</th>
              <th className="text-right p-3 font-medium text-slate-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="p-3">{r.type}</td>
                <td className="p-3">{r.datasetVersion?.name || r.datasetVersionId}</td>
                <td className="p-3"><Badge status={r.status} /></td>
                <td className="p-3">{new Date(r.createdAt).toLocaleString()}</td>
                <td className="p-3 text-right">
                  <button className="text-amber-700 hover:underline" onClick={() => openResults(r)}>
                    View results
                  </button>
                </td>
              </tr>
            ))}
            {runs.length === 0 ? (
              <tr>
                <td className="p-6 text-center text-slate-500" colSpan={5}>
                  No runs yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {createOpen ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-xl w-full p-6">
            <h2 className="text-lg font-semibold mb-4">Create training run</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">Type</label>
                <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))} className="w-full px-3 py-2 border rounded-lg">
                  <option value="RAG_EVAL">RAG_EVAL</option>
                  <option value="FINETUNE">FINETUNE</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Dataset version</label>
                <select value={form.dataset_version_id} onChange={(e) => setForm((f) => ({ ...f, dataset_version_id: e.target.value }))} className="w-full px-3 py-2 border rounded-lg">
                  {datasets.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Base model (optional)</label>
                <input value={form.base_model} onChange={(e) => setForm((f) => ({ ...f, base_model: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Embedding model (optional)</label>
                <input value={form.embedding_model} onChange={(e) => setForm((f) => ({ ...f, embedding_model: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button onClick={createRun} className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800">Create</button>
              <button onClick={() => setCreateOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg">Cancel</button>
            </div>
          </div>
        </div>
      ) : null}

      {selectedRun ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold">Results</h2>
                <p className="text-sm text-slate-600">{selectedRun.type} · {selectedRun.datasetVersion?.name || selectedRun.datasetVersionId}</p>
              </div>
              <button onClick={() => setSelectedRun(null)} className="text-slate-600 hover:text-slate-900">Close</button>
            </div>
            <div className="overflow-auto rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left p-3 font-medium text-slate-700">Doc type</th>
                    <th className="text-left p-3 font-medium text-slate-700">Overall</th>
                    <th className="text-left p-3 font-medium text-slate-700">Reason</th>
                    <th className="text-right p-3 font-medium text-slate-700">Review</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3">{r.trainingExample?.documentType}</td>
                      <td className="p-3">{(r.scoreOverall ?? 0).toFixed(2)}</td>
                      <td className="p-3">{r.failureReason || '—'}</td>
                      <td className="p-3 text-right">{r.reviewStatus}</td>
                    </tr>
                  ))}
                  {results.length === 0 ? (
                    <tr>
                      <td className="p-6 text-center text-slate-500" colSpan={4}>
                        No results.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

