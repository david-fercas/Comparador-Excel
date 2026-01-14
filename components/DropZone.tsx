
import React, { useState, useRef } from 'react';
import { FileUp, FileCheck, X } from 'lucide-react';

interface DropZoneProps {
  id: string;
  label: string;
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
}

const DropZone: React.FC<DropZoneProps> = ({ id, label, onFileSelect, selectedFile }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      onFileSelect(file);
    } else {
      alert('Por favor, selecciona un archivo Excel (.xlsx o .xls)');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative h-48 flex flex-col items-center justify-center border-2 border-dashed rounded-xl cursor-pointer transition-all
          ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50'}
          ${selectedFile ? 'border-green-500 bg-green-50' : ''}
        `}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".xlsx, .xls"
          onChange={handleFileChange}
        />
        
        {selectedFile ? (
          <div className="flex flex-col items-center p-4 text-center">
            <div className="bg-green-100 p-3 rounded-full mb-3">
              <FileCheck className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-sm font-semibold text-green-800 truncate max-w-[200px]">
              {selectedFile.name}
            </p>
            <p className="text-xs text-green-600 mt-1">
              {(selectedFile.size / 1024).toFixed(1)} KB
            </p>
            <button
              onClick={clearFile}
              className="mt-4 flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium"
            >
              <X className="w-3 h-3" /> Quitar archivo
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center p-4 text-center">
            <div className="bg-slate-100 p-3 rounded-full mb-3">
              <FileUp className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-sm font-medium text-slate-600">
              Arrastra aquí tu archivo o haz clic para buscar
            </p>
            <p className="text-xs text-slate-400 mt-2">
              Soporta .xlsx y .xls
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DropZone;
