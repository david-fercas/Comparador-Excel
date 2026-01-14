
import React, { useState } from 'react';
import { Files, RefreshCw, Download, AlertTriangle, Table } from 'lucide-react';
import DropZone from './components/DropZone';
import ComparisonTable from './components/ComparisonTable';
import { readExcelFile, compareExcelData } from './services/excelService';
import { ComparisonResult } from './types';
import * as XLSX from 'xlsx';

const App: React.FC = () => {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = async () => {
    if (!file1 || !file2) {
      setError("Por favor, selecciona ambos archivos para comparar.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data1 = await readExcelFile(file1);
      const data2 = await readExcelFile(file2);
      
      const result = compareExcelData(data1, data2);
      setComparisonResult(result);
    } catch (err: any) {
      console.error(err);
      setError(`Error procesando los archivos: ${err.message || 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFile1(null);
    setFile2(null);
    setComparisonResult(null);
    setError(null);
  };

  const downloadReport = () => {
    if (!comparisonResult || !file1 || !file2) return;

    const wb = XLSX.utils.book_new();

    // 1. Hoja de Resumen
    const summaryData = [
      ["REPORTE DE DIFERENCIAS EXCEL"],
      [""],
      ["Archivo 1 (Base)", file1.name],
      ["Archivo 2 (Comparado)", file2.name],
      ["Fecha de análisis", new Date().toLocaleString()],
      [""],
      ["ESTADÍSTICAS"],
      ["Total de celdas analizadas", comparisonResult.summary.totalCells],
      ["Diferencias encontradas", comparisonResult.summary.differences],
      ["Estado", comparisonResult.summary.differences > 0 ? "⚠️ Se encontraron discrepancias" : "✅ Los archivos son idénticos"]
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen");

    // 2. Preparar datos para Comparación Completa y Solo Diferencias
    const fullData: any[] = [];
    const onlyDiffsData: any[] = [];

    comparisonResult.rows.forEach((row, idx) => {
      const rowObj: any = { 'Fila': idx + 1 };
      let hasDifference = false;

      comparisonResult.headers.forEach((header, hIdx) => {
        const cell = row[hIdx];
        if (cell.isDifferent) {
          hasDifference = true;
          rowObj[header] = `≠ [${cell.val1 ?? ''}] → [${cell.val2 ?? ''}]`;
        } else {
          rowObj[header] = cell.val1 ?? '';
        }
      });

      fullData.push(rowObj);
      if (hasDifference) {
        onlyDiffsData.push(rowObj);
      }
    });

    // 3. Crear hoja de Comparación Completa
    const wsFull = XLSX.utils.json_to_sheet(fullData);
    XLSX.utils.book_append_sheet(wb, wsFull, "Comparación Completa");

    // 4. Crear hoja de Solo Diferencias (si existen)
    if (onlyDiffsData.length > 0) {
      const wsDiffs = XLSX.utils.json_to_sheet(onlyDiffsData);
      XLSX.utils.book_append_sheet(wb, wsDiffs, "Solo Diferencias");
    }

    // Exportar archivo
    XLSX.writeFile(wb, `Reporte_Diferencias_${new Date().getTime()}.xlsx`);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Files className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">ExcelDiff Pro</h1>
              <p className="text-xs text-slate-500 font-medium">Comparación local y segura de archivos Excel</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {comparisonResult && (
              <button
                onClick={downloadReport}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all shadow-md text-sm"
              >
                <Download className="w-4 h-4" /> Descargar Reporte Excel
              </button>
            )}
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-900 font-medium transition-all text-sm"
            >
              <RefreshCw className="w-4 h-4" /> Reiniciar
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-8 space-y-8">
        {!comparisonResult ? (
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-extrabold text-slate-800">Compara tus hojas de cálculo</h2>
              <p className="text-slate-500 max-w-xl mx-auto">
                Selecciona dos archivos .xlsx para encontrar las diferencias exactas. 
                Se generará un reporte descargable con los cambios resaltados para tu revisión.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <DropZone 
                id="file1" 
                label="Archivo Maestro (Base)" 
                selectedFile={file1} 
                onFileSelect={setFile1} 
              />
              <DropZone 
                id="file2" 
                label="Archivo a Comparar" 
                selectedFile={file2} 
                onFileSelect={setFile2} 
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium">{error}</p>
              </div>
            )}

            <div className="flex justify-center pt-4">
              <button
                disabled={!file1 || !file2 || isLoading}
                onClick={handleCompare}
                className={`
                  flex items-center gap-2 px-10 py-4 rounded-xl font-bold text-lg shadow-lg transition-all
                  ${!file1 || !file2 || isLoading 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105 active:scale-95'}
                `}
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-6 h-6 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-6 h-6" />
                    Comparar Archivos
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
              <FeatureCard 
                title="Reporte Inteligente" 
                description="Descarga un nuevo Excel con las diferencias marcadas y clasificadas." 
                icon="📊"
              />
              <FeatureCard 
                title="100% Privado" 
                description="Tus datos no salen de tu ordenador. El análisis es totalmente local." 
                icon="🔒"
              />
              <FeatureCard 
                title="Resaltado Visual" 
                description="Diferencias visuales claras tanto en la app como en el archivo exportado." 
                icon="💡"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setComparisonResult(null)}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-2"
              >
                &larr; Volver a la selección
              </button>
              
              <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold border border-blue-100">
                <Table className="w-3 h-3" /> Visualización de Datos
              </div>
            </div>
            <ComparisonTable result={comparisonResult} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-100 border-t border-slate-200 py-8 px-6 mt-auto">
        <div className="max-w-7xl mx-auto text-center space-y-2">
          <p className="text-slate-500 text-sm font-medium">ExcelDiff Pro &copy; {new Date().getFullYear()}</p>
          <p className="text-slate-400 text-xs">Desarrollado con React 19, Tailwind CSS y SheetJS</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ title: string; description: string; icon: string }> = ({ title, description, icon }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="text-3xl mb-4">{icon}</div>
    <h4 className="text-lg font-bold text-slate-800 mb-2">{title}</h4>
    <p className="text-slate-500 text-sm leading-relaxed">{description}</p>
  </div>
);

export default App;
