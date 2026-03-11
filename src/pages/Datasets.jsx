import { useEffect, useMemo, useState } from 'react';
import { datasetsApi, embeddingsApi } from '../services/api';

function Pill({ children }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 border border-slate-200">
      {children}
    </span>
  );
}

export default function Datasets() {
  const [datasets, setDatasets] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [examples, setExamples] = useState([]);
  const [q, setQ] = useState('');
  const [docType, setDocType] = useState('');
  const [tag, setTag] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    document_type: 'Bail Application',
    court_type: '',
    state: '',
    facts: '',
    expected_draft_text: '',
    tags: [],
    difficulty: '',
    source: '',
  });

  const DOC_TYPES = useMemo(
    () => ['Bail Application', 'Legal Notice', 'Affidavit', 'Petition', 'Agreement'],
    [],
  );

  const loadDatasets = async () => {
    setLoading(true);
    try {
      const items = await datasetsApi.list();
      setDatasets(Array.isArray(items) ? items : []);
      if (!selectedId && items?.[0]?.id) setSelectedId(items[0].id);
    } finally {
      setLoading(false);
    }
  };

  const loadExamples = async () => {
    if (!selectedId) return;
    const params = {};
    if (q) params.q = q;
    if (docType) params.document_type = docType;
    if (tag) params.tag = tag;
    const items = await datasetsApi.examples(selectedId, params);
    setExamples(Array.isArray(items) ? items : []);
  };

  useEffect(() => {
    loadDatasets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadExamples().catch(() => setExamples([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, q, docType, tag]);

  const createDataset = async () => {
    if (!name.trim()) return;
    await datasetsApi.create({ name: name.trim(), notes: notes.trim() || null });
    setName('');
    setNotes('');
    loadDatasets();
  };

  const openAdd = () => {
    setForm({
      document_type: 'Bail Application',
      court_type: '',
      state: '',
      facts: '',
      expected_draft_text: '',
      tags: [],
      difficulty: '',
      source: '',
    });
    setModal('add');
  };

  const openEdit = (row) => {
    setForm({
      document_type: row.documentType,
      court_type: row.courtType || '',
      state: row.state || '',
      facts: row.facts || '',
      expected_draft_text: row.expectedDraftText || '',
      tags: Array.isArray(row.tags) ? row.tags : [],
      difficulty: row.difficulty || '',
      source: row.source || '',
    });
    setModal(row);
  };

  const saveExample = async () => {
    if (!selectedId) return;
    if (!form.document_type || !form.expected_draft_text) {
      alert('document_type and expected draft are required');
      return;
    }
    if (modal === 'add') {
      await datasetsApi.addExample(selectedId, form);
    } else {
      await datasetsApi.updateExample(modal.id, form);
    }
    setModal(null);
    loadExamples();
  };

  const removeExample = async (id) => {
    if (!confirm('Delete this example?')) return;
    await datasetsApi.deleteExample(id);
    loadExamples();
  };

  const importJson = async () => {
    if (!selectedId) return;
    const raw = prompt('Paste JSON array of examples (items).');
    if (!raw) return;
    try {
      const items = JSON.parse(raw);
      if (!Array.isArray(items)) throw new Error('Expected JSON array');
      await datasetsApi.importExamples(selectedId, items);
      loadExamples();
      alert('Imported');
    } catch (e) {
      alert(e.message);
    }
  };

  const rebuildEmbeddings = async () => {
    await embeddingsApi.rebuild({});
    alert('Embedding rebuild triggered');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Datasets</h1>
          <p className="text-sm text-slate-600">
            Create dataset versions and add training examples (inputs + expected draft output).
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={rebuildEmbeddings}
            className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            Rebuild embeddings
          </button>
          <button
            onClick={openAdd}
            className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
          >
            Add example
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-slate-900">Dataset versions</h2>
              <button onClick={loadDatasets} className="text-sm text-amber-700 hover:underline">
                Refresh
              </button>
            </div>
            {loading ? (
              <div className="text-sm text-slate-500">Loading…</div>
            ) : (
              <div className="space-y-2">
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="">Select dataset</option>
                  {datasets.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <div className="pt-2 border-t border-slate-200 mt-3">
                  <div className="text-sm font-medium text-slate-800 mb-2">Create new version</div>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Version name (e.g. v1 - Drafts)"
                    className="w-full px-3 py-2 border rounded-lg mb-2"
                  />
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notes (optional)"
                    className="w-full px-3 py-2 border rounded-lg mb-2"
                    rows={3}
                  />
                  <button
                    onClick={createDataset}
                    className="w-full px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                  >
                    Create version
                  </button>
                </div>

                <div className="pt-2">
                  <button
                    onClick={importJson}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    Import (JSON)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-8">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search facts/expected..."
                className="px-3 py-2 border rounded-lg w-56"
              />
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="px-3 py-2 border rounded-lg"
              >
                <option value="">All document types</option>
                {DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <input
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="Tag filter"
                className="px-3 py-2 border rounded-lg w-44"
              />
              <div className="ml-auto text-sm text-slate-600">
                {selectedId ? (
                  <Pill>{examples.length} examples</Pill>
                ) : (
                  <Pill>Select a dataset</Pill>
                )}
              </div>
            </div>

            <div className="overflow-auto rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left p-3 font-medium text-slate-700">Type</th>
                    <th className="text-left p-3 font-medium text-slate-700">Facts</th>
                    <th className="text-left p-3 font-medium text-slate-700">Tags</th>
                    <th className="text-right p-3 font-medium text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {examples.map((row) => (
                    <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-3 whitespace-nowrap">{row.documentType}</td>
                      <td className="p-3 max-w-xl truncate">{row.facts || '—'}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {(row.tags || []).slice(0, 3).map((t) => (
                            <Pill key={t}>{t}</Pill>
                          ))}
                          {(row.tags || []).length > 3 ? <Pill>+{row.tags.length - 3}</Pill> : null}
                        </div>
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEdit(row)}
                          className="text-amber-700 hover:underline mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => removeExample(row.id)}
                          className="text-red-700 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {examples.length === 0 ? (
                    <tr>
                      <td className="p-6 text-center text-slate-500" colSpan={4}>
                        No examples yet.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {modal ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="text-lg font-semibold">
                {modal === 'add' ? 'Add training example' : 'Edit training example'}
              </h2>
              <button onClick={() => setModal(null)} className="text-slate-600 hover:text-slate-900">
                Close
              </button>
            </div>

            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-6">
                <label className="block text-sm text-slate-600 mb-1">Document type</label>
                <select
                  value={form.document_type}
                  onChange={(e) => setForm((f) => ({ ...f, document_type: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  {DOC_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-12 md:col-span-6">
                <label className="block text-sm text-slate-600 mb-1">Court type</label>
                <input
                  value={form.court_type}
                  onChange={(e) => setForm((f) => ({ ...f, court_type: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <label className="block text-sm text-slate-600 mb-1">State</label>
                <input
                  value={form.state}
                  onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <label className="block text-sm text-slate-600 mb-1">Tags (comma separated)</label>
                <input
                  value={(form.tags || []).join(', ')}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      tags: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }))
                  }
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="col-span-12">
                <label className="block text-sm text-slate-600 mb-1">Facts</label>
                <textarea
                  value={form.facts}
                  onChange={(e) => setForm((f) => ({ ...f, facts: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={4}
                />
              </div>
              <div className="col-span-12">
                <label className="block text-sm text-slate-600 mb-1">Expected draft output</label>
                <textarea
                  value={form.expected_draft_text}
                  onChange={(e) => setForm((f) => ({ ...f, expected_draft_text: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg font-mono text-xs"
                  rows={10}
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <label className="block text-sm text-slate-600 mb-1">Difficulty</label>
                <input
                  value={form.difficulty}
                  onChange={(e) => setForm((f) => ({ ...f, difficulty: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="col-span-12 md:col-span-6">
                <label className="block text-sm text-slate-600 mb-1">Source</label>
                <input
                  value={form.source}
                  onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={saveExample}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
              >
                Save
              </button>
              <button
                onClick={() => setModal(null)}
                className="px-4 py-2 border border-slate-300 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

