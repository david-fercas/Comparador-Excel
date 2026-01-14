
import * as XLSX from 'xlsx';
import { ExcelData, ComparisonResult, DiffCell } from '../types';

export const readExcelFile = async (file: File): Promise<ExcelData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to 2D array
        const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        if (jsonData.length === 0) {
          throw new Error('El archivo está vacío');
        }

        const headers = jsonData[0] as string[];
        const rows = jsonData.slice(1);

        resolve({
          fileName: file.name,
          data: jsonData,
          headers: headers
        });
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};

export const compareExcelData = (file1: ExcelData, file2: ExcelData): ComparisonResult => {
  const data1 = file1.data;
  const data2 = file2.data;

  // Get all unique headers from both files (union) to ensure we compare correctly
  const maxRows = Math.max(data1.length, data2.length);
  const maxCols = Math.max(
    ...data1.map(r => r.length),
    ...data2.map(r => r.length)
  );

  const diffRows: DiffCell[][] = [];
  let differencesCount = 0;
  let totalCellsCount = 0;

  for (let r = 0; r < maxRows; r++) {
    const row: DiffCell[] = [];
    for (let c = 0; c < maxCols; c++) {
      const val1 = data1[r]?.[c];
      const val2 = data2[r]?.[c];
      
      const isDifferent = val1 !== val2;
      
      if (isDifferent) differencesCount++;
      totalCellsCount++;

      row.push({
        val1,
        val2,
        isDifferent
      });
    }
    diffRows.push(row);
  }

  // Headers are just the first row of the comparison result
  const headers = diffRows[0]?.map(cell => (cell.val1 || cell.val2 || `Col ${diffRows[0].indexOf(cell) + 1}`).toString()) || [];

  return {
    headers,
    rows: diffRows.slice(1),
    summary: {
      totalCells: totalCellsCount,
      differences: differencesCount
    }
  };
};
