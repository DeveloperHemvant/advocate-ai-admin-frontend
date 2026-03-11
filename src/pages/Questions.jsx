import { useState, useEffect } from 'react';
import { questionsApi } from '../services/api';

export default function Questions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ question: '', answer: '', source: '' });

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.q = search;
      const data = await questionsApi.list(params);
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search]);

  const openAdd = () => {
    setForm({ question: '', answer: '', source: '' });
    setModal(true);
  };

  const save = async () => {
    try {
      await questionsApi.create(form);
      setModal(false);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Manage Legal Q&A</h1>
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg w-56"
        />
        <button
          onClick={openAdd}
          className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
        >
          Add Q&A
        </button>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Question</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Answer (preview)</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Source</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-3 max-w-sm">{row.question}</td>
                  <td className="p-3 max-w-md truncate">{row.answer?.slice(0, 100)}...</td>
                  <td className="p-3">{row.source || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {list.length === 0 && !loading && (
          <div className="p-8 text-center text-slate-500">No Q&A yet.</div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-lg font-semibold mb-4">Add Legal Q&A</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">Question</label>
                <textarea
                  value={form.question}
                  onChange={(e) => setForm((f) => ({ ...f, question: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Answer</label>
                <textarea
                  value={form.answer}
                  onChange={(e) => setForm((f) => ({ ...f, answer: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={5}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Source</label>
                <input
                  value={form.source}
                  onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="e.g. IPC, Supreme Court"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-2">
              <button onClick={save} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">Save</button>
              <button onClick={() => setModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
