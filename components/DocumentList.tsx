'use client';

import { useEffect, useState } from 'react';
import { Document } from '@/types/database';

interface DocumentListProps {
  userId: string;
  refreshTrigger?: number;
}

export default function DocumentList({ userId, refreshTrigger }: DocumentListProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDocuments = async () => {
    try {
      const response = await fetch(`/api/documents?userId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch documents');
      const data = await response.json();
      setDocuments(data.documents);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [userId, refreshTrigger]);

  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const response = await fetch('/api/documents', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId, userId }),
      });

      if (!response.ok) throw new Error('Failed to delete document');
      
      setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));
    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document');
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading documents...</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold mb-4">Your Documents</h2>

      {documents.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No documents uploaded yet. Upload your first document to get started.
        </p>
      ) : (
        <div className="space-y-3">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{doc.title}</h3>
                <p className="text-sm text-gray-500">{doc.file_name}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      doc.status === 'completed'
                        ? 'bg-green-100 text-green-700'
                        : doc.status === 'processing'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {doc.status}
                  </span>
                  {doc.metadata?.total_chunks && (
                    <span className="text-xs text-gray-500">
                      {doc.metadata.total_chunks} chunks
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={() => handleDelete(doc.id)}
                className="ml-4 px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

