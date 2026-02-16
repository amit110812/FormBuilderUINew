
import { useMemo, useState, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table';
import { hotelData } from '../data/hotelData';

export default function DataView() {
  const [selectedForm, setSelectedForm] = useState('');
  const [apiData, setApiData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [columnFilters, setColumnFilters] = useState([]);

  const availableForms = [
    { value: '', label: 'Select a data table' },
    { value: 'hotel%20details', label: 'Hotel Details' },
    { value: 'hospital%20details', label: 'Hospital Details' },
  ];

  useEffect(() => {
    if (selectedForm) {
      fetchData(selectedForm);
    } else {
      setApiData([]);
    }
  }, [selectedForm]);

  const fetchData = async (formName) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://localhost:5000/api/forms/${formName}/`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      // Handle API response structure where data is in result.data
      setApiData(result.data || []);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const data = useMemo(() => apiData, [apiData]);

  const columns = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    // Get all unique keys from the first data object
    const firstItem = data[0];
    const keys = Object.keys(firstItem).filter(key => 
      key !== '__v' && key !== 'hotel_images' // Exclude system fields and complex objects for now
    );
    
    return keys.map(key => ({
      accessorKey: key,
      header: ({ column }) => (
        <div>
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">
            {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </div>
          <input
            type="text"
            placeholder={`Filter ${key}...`}
            value={column.getFilterValue() || ''}
            onChange={e => column.setFilterValue(e.target.value)}
            className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      ),
      cell: info => {
        const value = info.getValue();
        
        // Handle different data types
        if (value === null || value === undefined) {
          return <span className="text-gray-400">-</span>;
        }
        
        if (typeof value === 'object') {
          if (key === 'hotel_images' && value.url) {
            return (
              <img 
                src={`http://localhost:5000${value.url}`} 
                alt="Hotel" 
                className="h-12 w-12 object-cover rounded"
              />
            );
          }
          return <span className="text-gray-600">{JSON.stringify(value)}</span>;
        }
        
        if (typeof value === 'boolean') {
          return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {value ? 'Yes' : 'No'}
            </span>
          );
        }
        
        // Handle dates
        if (key.includes('At') && typeof value === 'string') {
          try {
            const date = new Date(value);
            return <span className="text-sm">{date.toLocaleDateString()}</span>;
          } catch {
            // If not a valid date, show as string
          }
        }
        
        // Handle long strings
        if (typeof value === 'string' && value.length > 50) {
          return <span className="text-sm" title={value}>{value.substring(0, 50)}...</span>;
        }
        
        return <span className="text-sm">{value}</span>;
      },
    }));
  }, [data]);

  const table = useReactTable({
    data,
    columns,
    state: {
      columnFilters,
    },
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Data View</h1>
      
      {/* Data Table Selector */}
      <div className="mb-6">
        <label htmlFor="form-selector" className="block text-sm font-medium text-gray-700 mb-2">
          Select Data Table
        </label>
        <select
          id="form-selector"
          value={selectedForm}
          onChange={(e) => setSelectedForm(e.target.value)}
          className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          {availableForms.map((form) => (
            <option key={form.value} value={form.value}>
              {form.label}
            </option>
          ))}
        </select>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <p className="mt-2 text-gray-600">Loading data...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <div className="text-red-800">
            <strong>Error:</strong> {error}
          </div>
        </div>
      )}

      {/* Data Table */}
      {!loading && !error && data.length > 0 && (
        <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="p-4 bg-gray-200 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">
              {selectedForm ? decodeURIComponent(selectedForm).charAt(0).toUpperCase() + decodeURIComponent(selectedForm).slice(1) : 'Data'}
            </h2>
            <div className="text-sm text-gray-600">
              {table.getFilteredRowModel().rows.length} of {table.getCoreRowModel().rows.length} results
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <th
                      key={header.id}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      <div className="space-y-2">
                        <div 
                          className="flex items-center space-x-1 cursor-pointer hover:bg-gray-100 p-1 rounded"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                          <span>
                            {{
                              asc: '↑',
                              desc: '↓',
                            }[header.column.getIsSorted()] ?? null}
                          </span>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {table.getRowModel().rows.map(row => (
                <tr key={row.id} className="hover:bg-gray-50">
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-gray-200 px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </button>
            <button
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">
                  {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
                </span>
                {' '}to{' '}
                <span className="font-medium">
                  {Math.min(
                    (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                    table.getFilteredRowModel().rows.length
                  )}
                </span>
                {' '}of{' '}
                <span className="font-medium">{table.getFilteredRowModel().rows.length}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  Previous
                </button>
                <div className="flex">
                  {Array.from({ length: Math.ceil(table.getFilteredRowModel().rows.length / table.getState().pagination.pageSize) }, (_, i) => (
                    <button
                      key={i}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        i === table.getState().pagination.pageIndex
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                      onClick={() => table.setPageIndex(i)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
        </div>
      )}

      {/* No Data State */}
      {!loading && !error && data.length === 0 && selectedForm && (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">No data available for the selected table.</p>
        </div>
      )}

      {/* Initial State */}
      {!loading && !error && !selectedForm && (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <p className="text-gray-600">Please select a data table to view its contents.</p>
        </div>
      )}
    </div>
  );
}
