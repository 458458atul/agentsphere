'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function KnowledgePage() {
  const [sources, setSources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [name, setName] = useState('');
  const [type, setType] = useState('TXT');
  const [error, setError] = useState('');
  
  // Role check ke liye state
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUserRole(JSON.parse(userData).role);
    }

    const fetchSources = async () => {
      try {
        const res = await api.get('/knowledge');
        setSources(res.data.sources || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSources();
  }, []);

  const handleCreateSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/knowledge', { name, type });
      setName('');
      // Refresh list
      const res = await api.get('/knowledge');
      setSources(res.data.sources || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create knowledge source');
    }
  };

  const handleUploadDocument = async (sourceId: string) => {
    try {
      await api.post(`/knowledge/${sourceId}/upload`);
      const res = await api.get('/knowledge');
      setSources(res.data.sources || []);
      alert('Document processed successfully!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to process document');
    }
  };

  const canCreate = userRole === 'OWNER' || userRole === 'AI_BUILDER';

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
        <Link href="/dashboard" className="text-blue-600 hover:underline">
          &larr; Back to Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Add Source Form - Sirf Owners aur Builders ko dikhega */}
        {canCreate ? (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Add Knowledge Source</h2>
            {error && <div className="p-3 mb-4 text-sm text-red-500 bg-red-100 rounded">{error}</div>}
            <form onSubmit={handleCreateSource} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Source Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                  className="w-full px-3 py-2 mt-1 border rounded-md text-black" placeholder="e.g. Company Policies" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select value={type} onChange={(e) => setType(e.target.value)}
                  className="w-full px-3 py-2 mt-1 border rounded-md text-black">
                  <option value="TXT">Text</option>
                  <option value="PDF">PDF</option>
                  <option value="URL">URL</option>
                </select>
              </div>
              <button type="submit" className="w-full px-4 py-2 font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700">
                Add Source
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-lg shadow-sm flex items-center justify-center text-gray-500 text-center">
            Only Owners and AI Builders can add knowledge sources.
          </div>
        )}

        {/* Sources List */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Your Knowledge Sources</h2>
          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : sources.length === 0 ? (
            <p className="text-gray-500">No knowledge sources yet.</p>
          ) : (
            <div className="space-y-4">
              {sources.map((source) => (
                <div key={source.id} className="p-4 border rounded-md flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-900">{source.name}</h3>
                    <p className="text-sm text-gray-500">Type: {source.type}</p>
                    <span className={`text-xs px-2 py-1 rounded ${source.status === 'READY' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {source.status}
                    </span>
                  </div>
                  {source.status === 'PENDING' && canCreate && (
                    <button onClick={() => handleUploadDocument(source.id)}
                      className="text-sm bg-gray-800 text-white px-3 py-1 rounded hover:bg-gray-900">
                      Process Doc
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}