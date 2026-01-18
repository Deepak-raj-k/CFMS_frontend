import React from 'react';
import { ChevronRight, ChevronLeft, ChevronRight as ChevronNext } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const TableSkeleton = ({ columns }) => {
  return (
    <div className="w-full bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-100 flex gap-4">
             {columns.map((_, i) => (
                 <div key={i} className="h-4 bg-slate-200 rounded w-24 animate-pulse"></div>
             ))}
        </div>
        {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="px-6 py-4 border-b border-slate-50 flex gap-4 items-center">
                {columns.map((_, i) => (
                    <div key={i} className="h-4 bg-slate-100 rounded w-full animate-pulse"></div>
                ))}
            </div>
        ))}
    </div>
  );
};

const Table = ({ 
  columns, 
  data, 
  onRowClick, 
  isLoading, 
  emptyMessage = "No data available",
  pagination
}) => {
  if (isLoading) {
    return <TableSkeleton columns={columns} />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm bg-white flex flex-col">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead>
            <tr className="bg-slate-50/80">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className={twMerge(
                      "px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap",
                      col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
              {onRowClick && <th className="px-6 py-4 w-10"></th>}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {data.length > 0 ? (
              data.map((row, rowIndex) => (
                <tr 
                  key={row.id || rowIndex} 
                  onClick={() => onRowClick && onRowClick(row)}
                  className={clsx(
                      "group transition-all duration-200",
                      onRowClick ? "cursor-pointer hover:bg-blue-50/30" : ""
                  )}
                >
                  {columns.map((col, colIndex) => (
                    <td 
                        key={colIndex} 
                        className={twMerge(
                            "px-6 py-4 whitespace-nowrap text-sm text-slate-600 transition-colors group-hover:text-slate-900",
                            col.cellClassName
                        )}
                    >
                      {col.render ? col.render(row) : row[col.accessor]}
                    </td>
                  ))}
                  {onRowClick && (
                      <td className="px-6 py-4 text-right">
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                      </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + (onRowClick ? 1 : 0)} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                        <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                            <span className="text-2xl">🔍</span>
                        </div>
                        <h3 className="text-slate-900 font-medium">No records found</h3>
                        <p className="text-slate-500 text-sm">{emptyMessage}</p>
                    </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Footer */}
      {pagination && data.length > 0 && (
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex items-center justify-between">
              <span className="text-sm text-slate-500">
                  Showing <span className="font-medium text-slate-900">{(pagination.currentPage - 1) * pagination.itemsPerPage + 1}</span> to <span className="font-medium text-slate-900">{Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)}</span> of <span className="font-medium text-slate-900">{pagination.totalItems}</span> results
              </span>
              <div className="flex items-center gap-2">
                  <button 
                    onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="p-2 rounded-lg hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                      <ChevronLeft className="w-4 h-4 text-slate-600" />
                  </button>
                  {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
                      // Simplified Logic for page numbers (showing first 5 for now)
                      // Ideally, implement full pagination range logic if pages > 5
                      const pageNum = i + 1; 
                      return (
                        <button 
                            key={pageNum}
                            onClick={() => pagination.onPageChange(pageNum)}
                            className={clsx(
                                "w-8 h-8 rounded-lg text-sm font-medium transition-all",
                                pagination.currentPage === pageNum 
                                    ? "bg-white text-indigo-600 border border-indigo-100 shadow-sm" 
                                    : "text-slate-500 hover:bg-white hover:text-slate-800"
                            )}
                        >
                            {pageNum}
                        </button>
                      );
                  })}
                  <button 
                    onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="p-2 rounded-lg hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                      <ChevronNext className="w-4 h-4 text-slate-600" />
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};

export default Table;
