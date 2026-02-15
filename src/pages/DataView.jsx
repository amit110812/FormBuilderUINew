
import { useMemo, useState } from 'react';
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
  const data = useMemo(() => hotelData, []);
  const [columnFilters, setColumnFilters] = useState([]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'id',
        header: ({ column }) => (
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">ID</div>
            <input
              type="number"
              placeholder="Filter ID..."
              value={column.getFilterValue() || ''}
              onChange={e => column.setFilterValue(e.target.value)}
              className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        ),
        cell: info => info.getValue(),
      },
      {
        accessorKey: 'hotel_name',
        header: ({ column }) => (
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Hotel Name</div>
            <input
              type="text"
              placeholder="Filter hotels..."
              value={column.getFilterValue() || ''}
              onChange={e => column.setFilterValue(e.target.value)}
              className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        ),
        cell: info => info.getValue(),
      },
      {
        accessorKey: 'address',
        header: ({ column }) => (
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Address</div>
            <input
              type="text"
              placeholder="Filter address..."
              value={column.getFilterValue() || ''}
              onChange={e => column.setFilterValue(e.target.value)}
              className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        ),
        cell: info => info.getValue(),
      },
      {
        accessorKey: 'budget',
        header: ({ column }) => (
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</div>
            <select
              value={column.getFilterValue() || ''}
              onChange={e => column.setFilterValue(e.target.value || undefined)}
              className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All</option>
              <option value="Luxury">Luxury</option>
              <option value="Mid-Range">Mid-Range</option>
              <option value="Economy">Economy</option>
            </select>
          </div>
        ),
        cell: info => {
          const budget = info.getValue();
          const budgetColors = {
            'Luxury': 'bg-purple-100 text-purple-800',
            'Mid-Range': 'bg-blue-100 text-blue-800',
            'Economy': 'bg-green-100 text-green-800'
          };
          return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${budgetColors[budget] || 'bg-gray-100 text-gray-800'}`}>
              {budget}
            </span>
          );
        },
      },
      {
        accessorKey: 'rooms',
        header: ({ column }) => (
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Rooms</div>
            <input
              type="number"
              placeholder="Min rooms..."
              value={column.getFilterValue() || ''}
              onChange={e => column.setFilterValue(e.target.value)}
              className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        ),
        cell: info => info.getValue().toLocaleString(),
      },
      {
        accessorKey: 'perks',
        header: ({ column }) => (
          <div>
            <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Perks</div>
            <input
              type="text"
              placeholder="Filter perks..."
              value={column.getFilterValue() || ''}
              onChange={e => column.setFilterValue(e.target.value)}
              className="mt-1 w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        ),
        cell: info => {
          const perks = info.getValue();
          return (
            <div className="flex flex-wrap gap-1">
              {perks.slice(0, 2).map((perk, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                  {perk}
                </span>
              ))}
              {perks.length > 2 && (
                <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                  +{perks.length - 2} more
                </span>
              )}
            </div>
          );
        },
      },
    ],
    []
  );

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
      <h1 className="text-2xl font-bold mb-6">Hotel Data</h1>
      
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Hotel Directory</h2>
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
        <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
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
    </div>
  );
}
