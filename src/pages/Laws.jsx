import { useState, useEffect } from 'react';
import { lawsApi } from '../services/api';

const LAW_TYPES = ['IPC', 'CrPC', 'Evidence Act'];

export default function Laws() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lawType, setLawType] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    law_type: 'IPC',
    section_number: '',
    title: '',
    description: '',
    punishment: '',
    bailable: '',
    cognizable: '',
    court_type: '',
  });

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.q = search;
      if (lawType) params.law_type = lawType;
      const data = await lawsApi.list(params);
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [search, lawType]);

  const openAdd = () => {
    setForm({
      law_type: 'IPC',
      section_number: '',
      title: '',
      description: '',
      punishment: '',
      bailable: '',
      cognizable: '',
      court_type: '',
    });
    setModal('add');
  };

  const openEdit = (row) => {
    setForm({
      law_type: row.lawType,
      section_number: row.sectionNumber,
      title: row.title || '',
      description: row.description || '',
      punishment: row.punishment || '',
      bailable: row.bailable || '',
      cognizable: row.cognizable || '',
      court_type: row.courtType || '',
    });
    setModal(row.id);
  };

  const save = async () => {
    try {
      if (modal === 'add') await lawsApi.create(form);
      else await lawsApi.update(modal, form);
      setModal(null);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this section?')) return;
    try {
      await lawsApi.delete(id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Manage Laws</h1>
      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg w-56"
        />
        <select value={lawType} onChange={(e) => setLawType(e.target.value)} className="px-3 py-2 border rounded-lg">
          <option value="">All types</option>
          {LAW_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button onClick={openAdd} className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700">Add section</button>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? <div className="p-8 text-center text-slate-500">Loading...</div> : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Law</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Section</th>
                <th className="text-left p-3 text-sm font-medium text-slate-700">Title</th>
                <th className="text-right p-3 text-sm font-medium text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="p-3">{row.lawType}</td>
                  <td className="p-3">{row.sectionNumber}</td>
                  <td className="p-3 max-w-xs truncate">{row.title || '-'}</td>
                  <td className="p-3 text-right">
                    <button onClick={() => openEdit(row)} className="text-amber-600 hover:underline mr-2">Edit</button>
                    <button onClick={() => remove(row.id)} className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {list.length === 0 && !loading && <div className="p-8 text-center text-slate-500">No laws yet.</div>}
      </div>
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-lg font-semibold mb-4">{modal === 'add' ? 'Add section' : 'Edit section'}</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-slate-600 mb-1">Law type</label>
                <select value={form.law_type} onChange={(e) => setForm((f) => ({ ...f, law_type: e.target.value }))} className="w-full px-3 py-2 border rounded-lg">
                  {LAW_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Section number</label>
                <input value={form.section_number} onChange={(e) => setForm((f) => ({ ...f, section_number: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Title</label>
                <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" rows={3} />
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Punishment</label>
                <textarea value={form.punishment} onChange={(e) => setForm((f) => ({ ...f, punishment: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" rows={2} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Bailable</label>
                  <input value={form.bailable} onChange={(e) => setForm((f) => ({ ...f, bailable: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm text-slate-600 mb-1">Cognizable</label>
                  <input value={form.cognizable} onChange={(e) => setForm((f) => ({ ...f, cognizable: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-slate-600 mb-1">Court type</label>
                <input value={form.court_type} onChange={(e) => setForm((f) => ({ ...f, court_type: e.target.value }))} className="w-full px-3 py-2 border rounded-lg" />
              </div>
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
