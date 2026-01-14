
import React from 'react';
import { ComparisonResult } from '../types';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface ComparisonTableProps {
  result: ComparisonResult;
}

const ComparisonTable: React.FC<ComparisonTableProps> = ({ result }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">Resultados de la Comparación</h3>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-1 text-slate-600">
            <span className="font-medium">{result.summary.totalCells}</span> celdas procesadas
          </div>
          <div className={`flex items-center gap-1 ${result.summary.differences > 0 ? 'text-red-600' : 'text-green-600'}`}>
            {result.summary.differences > 0 ? (
              <AlertCircle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            <span className="font-medium">{result.summary.differences}</span> diferencias encontradas
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="sticky top-0 bg-slate-100 z-10">
            <tr>
              <th className="p-3 border-b border-r border-slate-200 bg-slate-200 text-slate-600 font-bold w-12 text-center">#</th>
              {result.headers.map((header, idx) => (
                <th key={idx} className="p-3 border-b border-r border-slate-200 text-slate-700 font-semibold whitespace-nowrap min-w-[150px]">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-slate-50 transition-colors">
                <td className="p-3 border-b border-r border-slate-200 bg-slate-50 text-slate-400 text-center font-mono text-xs">
                  {rowIdx + 1}
                </td>
                {row.map((cell, colIdx) => (
                  <td
                    key={colIdx}
                    className={`p-3 border-b border-r border-slate-200 align-top transition-colors ${
                      cell.isDifferent ? 'bg-red-50' : ''
                    }`}
                  >
                    {cell.isDifferent ? (
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Archivo 1</span>
                          <span className="text-red-700 font-medium break-words">
                            {cell.val1 === undefined || cell.val1 === null || cell.val1 === '' ? <i className="text-slate-300">(Vacío)</i> : String(cell.val1)}
                          </span>
                        </div>
                        <div className="h-px bg-red-200 my-1"></div>
                        <div className="flex flex-col">
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Archivo 2</span>
                          <span className="text-blue-700 font-medium break-words">
                            {cell.val2 === undefined || cell.val2 === null || cell.val2 === '' ? <i className="text-slate-300">(Vacío)</i> : String(cell.val2)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-600 break-words">
                        {cell.val1 === undefined || cell.val1 === null || cell.val1 === '' ? <i className="text-slate-200">(Vacío)</i> : String(cell.val1)}
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {result.rows.length === 0 && (
        <div className="p-12 text-center text-slate-500">
          No hay datos para mostrar.
        </div>
      )}
    </div>
  );
};

export default ComparisonTable;
