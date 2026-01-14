import React from 'react';
import { ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Table = ({ 
  columns, 
  data, 
  onRowClick, 
  isLoading, 
  emptyMessage = "No data available" 
}) => {
  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-2xl border border-slate-100 p-12 flex flex-col items-center justify-center gap-4 animate-pulse">
         <div className="h-10 w-10 border-b-2 border-r-2 border-indigo-500 rounded-full animate-spin"></div>
         <p className="text-slate-400 text-sm font-medium">Loading data...</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead>
            <tr className="bg-slate-50/80">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className={twMerge(
                      "px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider",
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
    </div>
  );
};

export default Table;
