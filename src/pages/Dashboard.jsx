import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { lawsApi, judgmentsApi, draftsApi, templatesApi, questionsApi } from '../services/api';

const cards = [
  { label: 'Laws', path: '/laws', key: 'laws', color: 'bg-blue-500' },
  { label: 'Judgments', path: '/judgments', key: 'judgments', color: 'bg-emerald-500' },
  { label: 'Drafts', path: '/drafts', key: 'drafts', color: 'bg-amber-500' },
  { label: 'Templates', path: '/templates', key: 'templates', color: 'bg-violet-500' },
  { label: 'Legal Q&A', path: '/questions', key: 'questions', color: 'bg-rose-500' },
];

export default function Dashboard() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [laws, judgments, drafts, templates, questions] = await Promise.all([
          lawsApi.list().then((r) => r.length),
          judgmentsApi.list().then((r) => r.length),
          draftsApi.list().then((r) => r.length),
          templatesApi.list().then((r) => r.length),
          questionsApi.list().then((r) => r.length),
        ]);
        setCounts({ laws, judgments, drafts, templates, questions });
      } catch (_) {
        setCounts({});
      }
    };
    fetchCounts();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Dashboard</h1>
      <p className="text-slate-600 mb-8">
        Manage legal knowledge for the AI assistant. Data is indexed for RAG retrieval when you add or update records.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ label, path, key, color }) => (
          <Link
            key={key}
            to={path}
            className="flex items-center justify-between p-5 bg-white rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md transition"
          >
            <span className="font-medium text-slate-800">{label}</span>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-slate-700">{counts[key] ?? '–'}</span>
              <span className={`w-2 h-2 rounded-full ${color}`} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
