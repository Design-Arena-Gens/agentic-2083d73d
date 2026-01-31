'use client';

import { useState } from 'react';

interface Contact {
  id: number;
  name: string;
  phone: string;
  remark: string;
  status: 'pending' | 'calling' | 'completed' | 'failed';
}

export default function Home() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.contacts) {
        setContacts(data.contacts.map((c: any, idx: number) => ({
          id: idx,
          name: c.name || 'Unknown',
          phone: c.phone,
          remark: '',
          status: 'pending'
        })));
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file');
    }
  };

  const handleStartCalling = async () => {
    setIsProcessing(true);

    for (let i = 0; i < contacts.length; i++) {
      const contact = contacts[i];

      setContacts(prev => prev.map(c =>
        c.id === contact.id ? { ...c, status: 'calling' } : c
      ));

      try {
        const response = await fetch('/api/call', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: contact.phone,
            name: contact.name
          })
        });

        const data = await response.json();

        setContacts(prev => prev.map(c =>
          c.id === contact.id ? {
            ...c,
            status: data.success ? 'completed' : 'failed',
            remark: data.remark || 'No remark'
          } : c
        ));

        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        setContacts(prev => prev.map(c =>
          c.id === contact.id ? {
            ...c,
            status: 'failed',
            remark: 'Failed to call'
          } : c
        ));
      }
    }

    setIsProcessing(false);
  };

  const handleUpdateRemark = (id: number, remark: string) => {
    setContacts(prev => prev.map(c =>
      c.id === id ? { ...c, remark } : c
    ));
  };

  const handleDownload = async () => {
    try {
      const response = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contacts })
      });

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `calling_results_${Date.now()}.xlsx`;
      a.click();
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Error downloading file');
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Calling Agent</h1>
          <p className="text-gray-600 mb-8">Upload Excel, make calls, and update remarks automatically</p>

          <div className="mb-8">
            <label className="block mb-4">
              <span className="sr-only">Choose Excel file</span>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                disabled={isProcessing}
              />
            </label>

            {contacts.length > 0 && (
              <div className="flex gap-4">
                <button
                  onClick={handleStartCalling}
                  disabled={isProcessing}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
                >
                  {isProcessing ? 'Calling...' : 'Start Calling'}
                </button>
                <button
                  onClick={handleDownload}
                  disabled={isProcessing || contacts.every(c => c.status === 'pending')}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
                >
                  Download Results
                </button>
              </div>
            )}
          </div>

          {contacts.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">#</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Phone</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Remark</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact, idx) => (
                    <tr key={contact.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">{idx + 1}</td>
                      <td className="py-3 px-4">{contact.name}</td>
                      <td className="py-3 px-4 font-mono">{contact.phone}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          contact.status === 'pending' ? 'bg-gray-100 text-gray-700' :
                          contact.status === 'calling' ? 'bg-blue-100 text-blue-700' :
                          contact.status === 'completed' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {contact.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={contact.remark}
                          onChange={(e) => handleUpdateRemark(contact.id, e.target.value)}
                          placeholder="Add remark..."
                          className="w-full px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          disabled={isProcessing}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {contacts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-lg">Upload an Excel file to get started</p>
              <p className="text-sm mt-2">Your Excel should have columns: Name, Phone</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
