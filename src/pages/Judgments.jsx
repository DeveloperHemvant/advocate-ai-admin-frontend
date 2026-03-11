import { useState, useEffect } from 'react';
import { judgmentsApi } from '../services/api';

export default function Judgments() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    court_name: '',
    case_title: '',
    year: '',
    judge_name: '',
    summary: '',
    full_text: '',
    citation: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const params = search ? { q: search } : {};
      const data = await judgmentsApi.list(params);
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search]);

  const openAdd = () => {
    setForm({
      court_name: '',
      case_title: '',
      year: '',
      judge_name: '',
      summary: '',
      full_text: '',
      citation: '',
    });
    setModal(true);
  };

  const save = async () => {
    try {
      await judgmentsApi.create(form);
      setModal(false);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Manage Judgments</h1>
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg w-56"
        />
        <button onClick={openAdd} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">
          Add judgment
        </button>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Court</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Case title</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Year</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Judge</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-3">{row.courtName}</td>
                  <td className="p-3 max-w-xs truncate">{row.caseTitle}</td>
                  <td className="p-3">{row.year ?? '-'}</td>
                  <td className="p-3">{row.judgeName || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {list.length === 0 && !loading && (
          <div className="p-8 text-center text-slate-500">No judgments yet.</div>
        )}
      </div>
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-lg font-semibold mb-4">Add judgment</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">Court name</label>
                <input
                  value={form.court_name}
                  onChange={(e) => setForm((prev) => ({ ...prev, court_name: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Case title</label>
                <input
                  value={form.case_title}
                  onChange={(e) => setForm((prev) => ({ ...prev, case_title: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Year</label>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm((prev) => ({ ...prev, year: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Judge name</label>
                  <input
                    value={form.judge_name}
                    onChange={(e) => setForm((prev) => ({ ...prev, judge_name: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Summary</label>
                <textarea
                  value={form.summary}
                  onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Full text</label>
                <textarea
                  value={form.full_text}
                  onChange={(e) => setForm((prev) => ({ ...prev, full_text: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={6}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Citation</label>
                <input
                  value={form.citation}
                  onChange={(e) => setForm((prev) => ({ ...prev, citation: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-2">
              <button onClick={save} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">
                Save
              </button>
              <button onClick={() => setModal(false)} className="px-4 py-2 border border-slate-300 rounded-lg">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
