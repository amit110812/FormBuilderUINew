import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function PublicForm() {
  const { formId, formName, submissionId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editSubmissionId, setEditSubmissionId] = useState(null);
  const [newSubmissionId, setNewSubmissionId] = useState(null);
  const [dynamicFields, setDynamicFields] = useState([]);
  const api = import.meta.env.VITE_API_URL;

  useEffect(() => {
    // Check if we're in edit mode
    const editMode = !!(formName && submissionId);
    setIsEditMode(editMode);
    if (editMode) {
      setEditSubmissionId(submissionId);
      fetchFormDataFromAPI(formName, submissionId);
    } else {
      // Load form data from localStorage for new submissions
      const storedForm = localStorage.getItem(`form_${formId}`);
      if (storedForm) {
        const parsedForm = JSON.parse(storedForm);
        setFormData(parsedForm);
        
        // Initialize form values
        const initialValues = {};
        parsedForm.fields.forEach(field => {
          initialValues[field.id] = '';
        });
        setFormValues(initialValues);
      } else {
        setFormData(null);
      }
      setLoading(false);
    }
  }, [formId, formName, submissionId]);

  const fetchFormDataFromAPI = async (formName, submissionId) => {
    try {
      setLoading(true);
      const response = await fetch(`${api}/api/forms/${encodeURIComponent(formName)}/${submissionId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch form data');
      }
      
      const result = await response.json();
      
      if (result.success && result.data) {
        const data = result.data;
        
        // Create dynamic form fields from the data keys
        const fields = [];
        const initialValues = {};
        
        Object.keys(data).forEach(key => {
          // Skip system fields
          if (['_id', 'id', 'createdAt', 'updatedAt', '__v'].includes(key)) {
            return;
          }
          
          const value = data[key];
          
          // Determine field type based on value
          let fieldType = 'text';
          if (typeof value === 'number') {
            fieldType = 'number';
          } else if (value && typeof value === 'object' && value.url) {
            fieldType = 'image';
          }
          
          // Create field object
          const field = {
            id: key,
            label: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            type: fieldType,
            required: true,
            placeholder: `Enter ${key.replace(/_/g, ' ')}`
          };
          
          fields.push(field);
          
          // Set initial value
          if (fieldType === 'image' && value && value.url) {
            initialValues[key] = value.url;
          } else {
            initialValues[key] = value || '';
          }
        });
        
        setDynamicFields(fields);
        setFormValues(initialValues);
        
        // Create a mock formData object for compatibility
        setFormData({
          name: formName.replace(/%20/g, ' '),
          fields: fields
        });
      }
    } catch (error) {
      console.error('Error fetching form data:', error);
      alert('Error loading form data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (fieldId, value) => {
    setFormValues(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const handleFileUpload = (fieldId, file) => {
    setFormValues(prev => ({
      ...prev,
      [fieldId]: file
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    const missingRequired = formData.fields.filter(field => 
      field.required && !formValues[field.id]
    );
    
    if (missingRequired.length > 0) {
      alert(`Please fill in all required fields: ${missingRequired.map(f => f.label).join(', ')}`);
      return;
    }

    // Transform form values to use label-based keys with underscores
    const transformedFields = {};
    const fieldsToUse = isEditMode ? dynamicFields : (formData?.fields || []);
    
    fieldsToUse.forEach(field => {
      // Use field.id directly for dynamic fields, or convert label to key for static fields
      const key = isEditMode ? field.id : field.label.toLowerCase().replace(/\s+/g, '_');
      transformedFields[key] = formValues[field.id];
    });

    // Create FormData for file upload support
    const formDataToSend = new FormData();
    formDataToSend.append('formName', formData.name);
    
    // Add each field to FormData
    Object.entries(transformedFields).forEach(([key, value]) => {
      if (value instanceof File) {
        // If it's a file, append it directly
        formDataToSend.append(key, value);
      } else {
        // If it's text data, append as string
        formDataToSend.append(key, value);
      }
    });
    
    // Send submission to API
    try {
      let url, method;
      
      if (isEditMode) {
        // Update existing entry
        url = `${api}/api/forms/${encodeURIComponent(formData.name)}/${editSubmissionId}`;
        method = 'PUT';
      } else {
        // Create new entry
        url = `${api}/api/forms/submit`;
        method = 'POST';
      }
      
      const response = await fetch(url, {
        method,
        body: formDataToSend // Don't set Content-Type header for FormData
      });
      
      if (!response.ok) {
        throw new Error(`Failed to ${isEditMode ? 'update' : 'submit'} form`);
      }
      
      const result = await response.json();
      
      // Extract and save the submission ID
      if (result.success && result.data && result.data.id) {
        setNewSubmissionId(result.data.id);
      }
      
      // Also save to localStorage as backup (text data only)
      const submission = {
        formName: formData.name,
        fields: transformedFields,
        submissionId: result.data?.id || editSubmissionId || null
      };
      
      if (isEditMode) {
        // Update existing submission in localStorage
        const submissions = JSON.parse(localStorage.getItem(`submissions_${formId}`) || '[]');
        const index = submissions.findIndex(sub => sub.submissionId === editSubmissionId);
        if (index !== -1) {
          submissions[index] = submission;
        } else {
          submissions.push(submission);
        }
        localStorage.setItem(`submissions_${formId}`, JSON.stringify(submissions));
      } else {
        // Add new submission to localStorage
        const submissions = JSON.parse(localStorage.getItem(`submissions_${formId}`) || '[]');
        submissions.push(submission);
        localStorage.setItem(`submissions_${formId}`, JSON.stringify(submissions));
      }
      
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting form:', error);
      alert(`Error ${isEditMode ? 'updating' : 'submitting'} form. Please try again.`);
    }
  };

  const resetForm = () => {
    const initialValues = {};
    const fieldsToUse = isEditMode ? dynamicFields : (formData?.fields || []);
    
    fieldsToUse.forEach(field => {
      initialValues[field.id] = '';
    });
    setFormValues(initialValues);
    setSubmitted(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading form...</div>
      </div>
    );
  }

  if (!formData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Form Not Found</h1>
          <p className="text-gray-600 mb-6">The form you're looking for doesn't exist or has been removed.</p>
          <p className="text-gray-600 mb-6">you can update your form by clicking this link - </p>
          <a 
            href={`${window.location.origin}/form/${formId}/${formData?.name?.toLowerCase().replace(/\s+/g, '%20')}/${submissionId}`}
            className="text-blue-600 hover:text-blue-800 underline mb-6 inline-block"
            target="_blank"
            rel="noopener noreferrer"
          >
            {`${window.location.origin}/form/${formId}/${formData?.name?.toLowerCase().replace(/\s+/g, '%20')}/${submissionId}`}
          </a>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            {isEditMode ? 'Form Updated!' : 'Form Submitted!'}
          </h1>
          <p className="text-gray-600 mb-4">
            {isEditMode ? 'Your form has been successfully updated.' : 'Thank you for filling out the form. Your response has been recorded.'}
          </p>
          {(newSubmissionId || editSubmissionId) && (
            <div className="mb-6 p-4 bg-blue-50 rounded-md">
              <p className="text-sm text-gray-700 mb-2">You can edit your submission later using this link:</p>
              <a 
                href={`${window.location.origin}/form/${formId}/${formData?.name?.toLowerCase().replace(/\s+/g, '%20')}/${newSubmissionId || editSubmissionId}`}
                className="text-blue-600 hover:text-blue-800 underline text-sm break-all"
                target="_blank"
                rel="noopener noreferrer"
              >
                {`${window.location.origin}/form/${formId}/${formData?.name?.toLowerCase().replace(/\s+/g, '%20')}/${newSubmissionId || editSubmissionId}`}
              </a>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {formData.name}
          </h1>
          <p className="text-gray-600 mb-8">
            {isEditMode ? 'Update your form information below. Fields marked with * are required.' : 'Please fill out the form below. Fields marked with * are required.'}
          </p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {(isEditMode ? dynamicFields : (formData?.fields || [])).map((field) => (
              <div key={field.id}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                
                {field.type === 'text' && (
                  <input
                    type="text"
                    value={formValues[field.id] || ''}
                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                    placeholder={field.placeholder}
                    required={field.required}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                )}
                
                {field.type === 'number' && (
                  <input
                    type="number"
                    value={formValues[field.id] || ''}
                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                    placeholder={field.placeholder}
                    required={field.required}
                    className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                )}
                
                {field.type === 'image' && (
                  <div className="border-2 border-dashed border-gray-300 rounded-md p-6 text-center">
                    {formValues[field.id] && typeof formValues[field.id] === 'string' && (
                      <div className="mb-4">
                        <img 
                          src={`${api}${formValues[field.id]}`} 
                          alt="Current" 
                          className="max-h-32 mx-auto rounded"
                        />
                        <p className="text-sm text-gray-600 mt-2">Current image</p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(field.id, e.target.files[0])}
                      required={field.required && !formValues[field.id]}
                      className="hidden"
                      id={`file-${field.id}`}
                    />
                    <label
                      htmlFor={`file-${field.id}`}
                      className="cursor-pointer flex flex-col items-center"
                    >
                      <svg className="w-12 h-12 text-gray-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path>
                      </svg>
                      <span className="text-gray-600">
                        {formValues[field.id] instanceof File ? formValues[field.id].name : 
                         (typeof formValues[field.id] === 'string' ? 'Change image' : 'Click to upload image')}
                      </span>
                      <span className="text-sm text-gray-500">PNG, JPG, GIF up to 10MB</span>
                    </label>
                  </div>
                )}
              </div>
            ))}
            
            <div className="pt-6">
              <button
                type="submit"
                className="w-full py-3 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                {isEditMode ? 'Update Form' : 'Submit Form'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
