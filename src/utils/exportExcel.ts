import * as XLSX from "xlsx";

/** Downloads rows as an .xlsx file (columns = keys of the first row). */
export function exportExcel(rows: Record<string, unknown>[], fileName: string, sheet = "Sheet1") {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheet);
  XLSX.writeFile(wb, fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`);
}
