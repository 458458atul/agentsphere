'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/login');
      return;
    }
    
    setUser(JSON.parse(userData));

    const fetchAgents = async () => {
      try {
        const res = await api.get('/agents');
        setAgents(res.data.agents || []);
      } catch (err) {
        console.error('Failed to fetch agents', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAgents();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-xl">Loading Dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-lg shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AgentSphere Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome, {user?.email} (Role: {user?.role})</p>
        </div>
        <button 
          onClick={handleLogout}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Total Agents</h3>
          <p className="text-3xl font-bold text-gray-900">{agents.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-green-500">
          <h3 className="text-gray-500 text-sm font-medium">Total Tools</h3>
          <p className="text-3xl font-bold text-gray-900">0</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border-l-4 border-purple-500">
          <h3 className="text-gray-500 text-sm font-medium">Knowledge Sources</h3>
          <p className="text-3xl font-bold text-gray-900">0</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900">Your Agents</h2>
          <Link href="/dashboard/create-agent" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
            + Create Agent
          </Link>
        </div>

        {agents.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No agents found. Create your first agent!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700">
                  <th className="p-3 border-b">Agent Name</th>
                  <th className="p-3 border-b">Description</th>
                  <th className="p-3 border-b">Created At</th>
                  <th className="p-3 border-b">Action</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((agent) => (
                  <tr key={agent.id} className="border-b hover:bg-gray-50 text-gray-800">
                    <td className="p-3 font-medium">{agent.name}</td>
                    <td className="p-3">{agent.description || '-'}</td>
                    <td className="p-3">{new Date(agent.createdAt).toLocaleDateString()}</td>
                    <td className="p-3">
                      <Link href={`/dashboard/chat?id=${agent.id}`} className="text-blue-600 hover:underline font-medium">
                        Chat
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}