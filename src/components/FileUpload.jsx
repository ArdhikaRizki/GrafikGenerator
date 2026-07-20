import { useCallback, useRef, useState } from 'react';

export default function FileUpload({ onFilesAdded }) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = useCallback(
    (files) => {
      const xlsFiles = Array.from(files).filter(
        (f) => f.name.endsWith('.xls') || f.name.endsWith('.xlsx'),
      );
      if (xlsFiles.length > 0) onFilesAdded(xlsFiles);
    },
    [onFilesAdded],
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles],
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
      className={`
        cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200
        ${
          isDragging
            ? 'border-blue-500 bg-blue-50 scale-[1.01]'
            : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50/50'
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".xls,.xlsx"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <div className="flex flex-col items-center gap-3">
        <svg
          className={`h-12 w-12 transition-colors ${isDragging ? 'text-blue-500' : 'text-gray-400'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>
        <p className="text-lg font-semibold text-gray-700">
          {isDragging ? 'Lepaskan file di sini' : 'Drag & Drop file .xls di sini'}
        </p>
        <p className="text-sm text-gray-500">atau klik untuk memilih file</p>
      </div>
    </div>
  );
}
