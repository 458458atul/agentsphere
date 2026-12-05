'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function ApprovalsPage() {
  const [approvals, setApprovals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApprovals = async () => {
    try {
      const res = await api.get('/approvals/pending');
      setApprovals(res.data.approvals || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, []);

  const handleAction = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await api.put(`/approvals/${id}`, { status, reason: 'Reviewed by Owner' });
      fetchApprovals(); // Refresh list
    } catch (err) {
      alert('Failed to process approval');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Pending Approvals</h1>
        <Link href="/dashboard" className="text-blue-600 hover:underline">
          &larr; Back to Dashboard
        </Link>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : approvals.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No pending approvals found.</p>
        ) : (
          <div className="space-y-4">
            {approvals.map((app) => (
              <div key={app.id} className="p-4 border rounded-md flex justify-between items-center bg-gray-50">
                <div>
                  <p className="font-bold text-gray-900">Execution ID: {app.executionId}</p>
                  <p className="text-sm text-gray-600">Prompt: {app.execution?.input?.prompt || 'N/A'}</p>
                  <p className="text-xs text-gray-500 mt-1">Created: {new Date(app.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleAction(app.id, 'APPROVED')}
                    className="px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700">
                    Approve
                  </button>
                  <button onClick={() => handleAction(app.id, 'REJECTED')}
                    className="px-4 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}