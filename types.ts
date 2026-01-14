
export interface ExcelData {
  fileName: string;
  data: any[][];
  headers: string[];
}

export interface DiffCell {
  val1: any;
  val2: any;
  isDifferent: boolean;
}

export interface ComparisonResult {
  headers: string[];
  rows: DiffCell[][];
  summary: {
    totalCells: number;
    differences: number;
  };
}
