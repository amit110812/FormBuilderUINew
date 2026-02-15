
import { useState } from 'react';

export default function FormBuilder() {
  const [formFields, setFormFields] = useState([]);
  const [formName, setFormName] = useState('Untitled Form');
  const [generatedLink, setGeneratedLink] = useState('');
  const [showLink, setShowLink] = useState(false);

  const addField = (type) => {
    const newField = {
      id: Date.now(),
      type: type,
      label: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
      required: false,
      placeholder: `Enter ${type}...`
    };
    setFormFields([...formFields, newField]);
  };

  const removeField = (id) => {
    setFormFields(formFields.filter(field => field.id !== id));
  };

  const updateField = (id, property, value) => {
    setFormFields(formFields.map(field => 
      field.id === id ? { ...field, [property]: value } : field
    ));
  };

  const generateFormLink = () => {
    const formId = Date.now().toString(36);
    const link = `${window.location.origin}/form/${formId}`;
    setGeneratedLink(link);
    setShowLink(true);
    
    // Store form data (in real app, this would be saved to backend)
    const formData = {
      name: formName,
      fields: formFields,
      createdAt: new Date().toISOString()
    };
    
    localStorage.setItem(`form_${formId}`, JSON.stringify(formData));
    
    // Also add to master list of forms
    const masterList = JSON.parse(localStorage.getItem('my_forms_list') || '[]');
    if (!masterList.includes(formId)) {
      masterList.push(formId);
      localStorage.setItem('my_forms_list', JSON.stringify(masterList));
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    alert('Form link copied to clipboard!');
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Form Builder</h1>
      
      {/* Form Settings */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Form Settings</h2>
        <input
          type="text"
          value={formName}
          onChange={(e) => setFormName(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Form Name"
        />
      </div>

      {/* Add Field Buttons */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Add Fields</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => addField('text')}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            + Text Field
          </button>
          <button
            onClick={() => addField('number')}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            + Number Field
          </button>
          <button
            onClick={() => addField('image')}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            + Image Upload
          </button>
        </div>
      </div>

      {/* Form Fields */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Form Fields</h2>
        {formFields.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No fields added yet. Add fields above to get started.</p>
        ) : (
          <div className="space-y-4">
            {formFields.map((field) => (
              <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={field.label}
                      onChange={(e) => updateField(field.id, 'label', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-2"
                      placeholder="Field Label"
                    />
                    <input
                      type="text"
                      value={field.placeholder}
                      onChange={(e) => updateField(field.id, 'placeholder', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Placeholder Text"
                    />
                  </div>
                  <button
                    onClick={() => removeField(field.id)}
                    className="ml-4 px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                  >
                    Remove
                  </button>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(field.id, 'required', e.target.checked)}
                    className="mr-2"
                  />
                  <label className="text-sm text-gray-700">Required Field</label>
                </div>
                
                {/* Field Preview */}
                <div className="mt-4 p-3 bg-gray-50 rounded-md">
                  <p className="text-sm text-gray-600 mb-2">Preview:</p>
                  {field.type === 'text' && (
                    <input
                      type="text"
                      placeholder={field.placeholder}
                      className="w-full p-2 border border-gray-300 rounded-md"
                      disabled
                    />
                  )}
                  {field.type === 'number' && (
                    <input
                      type="number"
                      placeholder={field.placeholder}
                      className="w-full p-2 border border-gray-300 rounded-md"
                      disabled
                    />
                  )}
                  {field.type === 'image' && (
                    <div className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center text-gray-500">
                      Image Upload Field
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate Form Link */}
      <div className="bg-white p-6 rounded-lg shadow">
        <button
          onClick={generateFormLink}
          disabled={formFields.length === 0}
          className={`w-full py-3 rounded-md font-medium transition-colors ${
            formFields.length === 0
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          Generate Form Link
        </button>
        
        {showLink && generatedLink && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
            <p className="text-sm text-green-800 mb-2">Form link generated successfully!</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={generatedLink}
                readOnly
                className="flex-1 p-2 border border-green-300 rounded-md bg-white"
              />
              <button
                onClick={copyToClipboard}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
              >
                Copy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
