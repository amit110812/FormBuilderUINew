import { useNavigate } from 'react-router-dom';


export default function Dashboard() {
  const navigate = useNavigate();
  // Mock data - in real app, this would come from API
  const dbStats = {
    databaseSize: '2.4 GB',
    totalEntries: 15847,
    lastUpdated: '2024-01-15 14:30:00',
    userName: 'User'
  };

  return (
    <div>
      {/* Welcome Message */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Hello {dbStats.userName}, welcome to Form Builder!
        </h1>
        <p className="text-gray-600">Manage your forms and data efficiently</p>
      </div>

      {/* Database Info Card */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-lg p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Database Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold mb-1">{dbStats.databaseSize}</div>
            <div className="text-blue-100 text-sm">Database Size</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold mb-1">{dbStats.totalEntries.toLocaleString()}</div>
            <div className="text-blue-100 text-sm">Total Entries</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold mb-1">{dbStats.lastUpdated}</div>
            <div className="text-blue-100 text-sm">Last Updated</div>
          </div>
        </div>
      </div>
      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div onClick={() => navigate('/upload')} className="bg-white p-6 shadow rounded hover:shadow-lg transition-shadow cursor-pointer">
          <h3 className="text-lg font-semibold mb-2">Data Upload</h3>
          <p className="text-gray-600 text-sm">Upload CSV and Excel files</p>
        </div>
        <div onClick={() => navigate('/forms')} className="bg-white p-6 shadow rounded hover:shadow-lg transition-shadow cursor-pointer">
          <h3 className="text-lg font-semibold mb-2">Form Creation</h3>
          <p className="text-gray-600 text-sm">Create and manage forms</p>
        </div>
        <div onClick={() => navigate('/data')} className="bg-white p-6 shadow rounded hover:shadow-lg transition-shadow cursor-pointer">
          <h3 className="text-lg font-semibold mb-2">Data View</h3>
          <p className="text-gray-600 text-sm">View and analyze data</p>
        </div>
      </div>
    </div>
  );
}
