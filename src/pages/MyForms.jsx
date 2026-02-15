import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MyForms() {
  const [savedForms, setSavedForms] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadSavedForms();
  }, []);

  const loadSavedForms = () => {
    const forms = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('form_')) {
        try {
          const formData = JSON.parse(localStorage.getItem(key));
          forms.push({
            id: key.replace('form_', ''),
            ...formData
          });
        } catch (error) {
          console.error('Error parsing form data:', error);
        }
      }
    }
    setSavedForms(forms.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  };

  const copyToClipboard = (link) => {
    navigator.clipboard.writeText(link);
    alert('Form link copied to clipboard!');
  };

  const deleteForm = (formId) => {
    if (window.confirm('Are you sure you want to delete this form?')) {
      localStorage.removeItem(`form_${formId}`);
      loadSavedForms();
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Forms</h1>
      
      {savedForms.length === 0 ? (
        <div className="bg-white p-12 rounded-lg shadow text-center">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No forms created yet</h3>
          <p className="text-gray-500 mb-6">Create your first form to see it here</p>
          <button
            onClick={() => navigate('/forms')}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Create Form
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {savedForms.map((form) => (
            <div key={form.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 truncate flex-1">
                    {form.name}
                  </h3>
                  <button
                    onClick={() => deleteForm(form.id)}
                    className="ml-2 text-red-500 hover:text-red-700 transition-colors"
                    title="Delete form"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    {form.fields?.length || 0} field{(form.fields?.length || 0) !== 1 ? 's' : ''}
                  </p>
                  <p className="text-xs text-gray-500">
                    Created: {formatDate(form.createdAt)}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={`${window.location.origin}/form/${form.id}`}
                      readOnly
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md bg-gray-50"
                    />
                    <button
                      onClick={() => copyToClipboard(`${window.location.origin}/form/${form.id}`)}
                      className="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                      title="Copy link"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                  </div>
                  
                  <button
                    onClick={() => window.open(`/form/${form.id}`, '_blank')}
                    className="w-full px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    View Form
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
