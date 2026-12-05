'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function ToolsPage() {
  const [tools, setTools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUserRole(JSON.parse(userData).role);
    }

    const fetchTools = async () => {
      try {
        const res = await api.get('/tools');
        setTools(res.data.tools || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTools();
  }, []);

  const handleCreateTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tools', {
        name,
        description,
        endpoint,
        schema: { type: "object", properties: {} }
      });
      setName('');
      setDescription('');
      setEndpoint('');
      
      const res = await api.get('/tools');
      setTools(res.data.tools || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create tool');
    }
  };

  const canCreate = userRole === 'OWNER' || userRole === 'AI_BUILDER';

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Tools</h1>
        <Link href="/dashboard" className="text-blue-600 hover:underline">
          &larr; Back to Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {canCreate ? (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Register New Tool</h2>
            {error && <div className="p-3 mb-4 text-sm text-red-500 bg-red-100 rounded">{error}</div>}
            <form onSubmit={handleCreateTool} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Tool Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                  className="w-full px-3 py-2 mt-1 border rounded-md text-black" placeholder="e.g. Weather API" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 mt-1 border rounded-md text-black" placeholder="What does this tool do?" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Endpoint URL</label>
                <input type="url" value={endpoint} onChange={(e) => setEndpoint(e.target.value)}
                  className="w-full px-3 py-2 mt-1 border rounded-md text-black" placeholder="https://api.example.com" />
              </div>
              <button type="submit" className="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">
                Register Tool
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white p-6 rounded-lg shadow-sm flex items-center justify-center text-gray-500 text-center">
            Only Owners and AI Builders can register tools.
          </div>
        )}

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Registered Tools</h2>
          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : tools.length === 0 ? (
            <p className="text-gray-500">No tools registered yet.</p>
          ) : (
            <div className="space-y-4">
              {tools.map((tool) => (
                <div key={tool.id} className="p-4 border rounded-md">
                  <h3 className="font-bold text-gray-900">{tool.name}</h3>
                  <p className="text-sm text-gray-500">{tool.description}</p>
                  <p className="text-xs text-blue-500 mt-2">{tool.endpoint}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}