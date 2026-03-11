import { useState, useEffect } from 'react';
import { draftsApi } from '../services/api';

const DOC_TYPES = ['Bail Application', 'Legal Notice', 'Affidavit', 'Petition', 'Agreement'];

export default function Drafts() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [docType, setDocType] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    document_type: 'Bail Application', title: '', facts: '', draft_text: '', court_type: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.q = search;
      if (docType) params.document_type = docType;
      const data = await draftsApi.list(params);
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, docType]);

  const openAdd = () => {
    setForm({ document_type: 'Bail Application', title: '', facts: '', draft_text: '', court_type: '' });
    setModal('add');
  };

  const openEdit = (row) => {
    setForm({
      document_type: row.documentType,
      title: row.title || '',
      facts: row.facts || '',
      draft_text: row.draftText || '',
      court_type: row.courtType || '',
    });
    setModal(row.id);
  };

  const save = async () => {
    try {
      if (modal === 'add') await draftsApi.create(form);
      else await draftsApi.update(modal, form);
      setModal(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this draft?')) return;
    try {
      await draftsApi.delete(id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Manage Drafts</h1>
      <div className="flex flex-wrap gap-3 mb-4">
        <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="px-3 py-2 border border-slate-300 rounded-lg w-56" />
        <select value={docType} onChange={(e) => setDocType(e.target.value)} className="px-3 py-2 border rounded-lg">
          <option value="">All types</option>
          {DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button onClick={openAdd} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">Add draft</button>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? <div className="p-8 text-center text-slate-500">Loading...</div> : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Type</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Title</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Court</th>
                <th className="text-right p-3 text-sm font-medium text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-3">{row.documentType}</td>
                  <td className="p-3 max-w-xs truncate">{row.title || '-'}</td>
                  <td className="p-3">{row.courtType || '-'}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => openEdit(row)} className="text-amber-600 hover:underline mr-2">Edit</button>
                    <button onClick={() => remove(row.id)} className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {list.length === 0 && !loading && <div className="p-8 text-center text-slate-500">No drafts yet.</div>}
      </div>
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-lg font-semibold mb-4">{modal === 'add' ? 'Add draft' : 'Edit draft'}</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">Document type</label>
                <select value={form.document_type} onChange={(e) => setForm((f) => ({ ...f, document_type: e.target.value }))} className="w-full px-3 py-2 border rounded-lg">
                  {DOC_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div><label className="block text-sm text-slate-600 mb-1">Title</label><input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" /></div>
              <div><label className="block text-sm text-slate-600 mb-1">Facts</label><textarea value={form.facts} onChange={(e) => setForm((f) => ({ ...f, facts: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" rows={3} /></div>
              <div><label className="block text-sm text-slate-600 mb-1">Draft text</label><textarea value={form.draft_text} onChange={(e) => setForm((f) => ({ ...f, draft_text: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" rows={8} /></div>
              <div><label className="block text-sm text-slate-600 mb-1">Court type</label><input value={form.court_type} onChange={(e) => setForm((f) => ({ ...f, court_type: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" /></div>
            </div>
            <div className="mt-6 flex gap-2">
              <button onClick={save} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">Save</button>
              <button onClick={() => setModal(null)} className="px-4 py-2 border border-slate-300 rounded-lg">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
