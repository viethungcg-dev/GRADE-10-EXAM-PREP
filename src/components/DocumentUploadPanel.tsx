import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FolderOpen,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { UploadedDocumentInfo } from '../types/app';
import {
  deleteUploadedDocument,
  loadBundledSampleDocuments,
  uploadDocumentFile,
} from '../utils/apiClient';

interface DocumentUploadPanelProps {
  documents: UploadedDocumentInfo[];
  onDocumentsChange: (docs: UploadedDocumentInfo[]) => void;
  title: string;
  subtitle: string;
  defaultCategory: 'sample_exam' | 'reference';
  allowBundledSample?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const DocumentUploadPanel: React.FC<DocumentUploadPanelProps> = ({
  documents,
  onDocumentsChange,
  title,
  subtitle,
  defaultCategory,
  allowBundledSample = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replaceTargetIdRef = useRef<string | null>(null);

  const [category, setCategory] = useState<'sample_exam' | 'reference'>(defaultCategory);
  const [dragging, setDragging] = useState(false);
  const [loadingBundled, setLoadingBundled] = useState(false);
  const [panelError, setPanelError] = useState('');

  const docsRef = useRef(documents);
  docsRef.current = documents;

  const updateDocs = (updater: (prev: UploadedDocumentInfo[]) => UploadedDocumentInfo[]) => {
    const next = updater(docsRef.current);
    docsRef.current = next;
    onDocumentsChange(next);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPanelError('');
    const files = Array.from(fileList);

    // If replacing an existing document, delete old first
    const replaceId = replaceTargetIdRef.current;
    replaceTargetIdRef.current = null;
    if (replaceId) {
      try {
        await deleteUploadedDocument(replaceId);
      } catch {
        // Ignore if already removed
      }
      updateDocs((prev) => prev.filter((d) => d.id !== replaceId));
    }

    for (const file of files) {
      const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const placeholder: UploadedDocumentInfo = {
        id: tempId,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || 'application/octet-stream',
        category,
        status: 'uploading',
        progressPercent: 15,
      };
      updateDocs((prev) => [...prev, placeholder]);

      try {
        const saved = await uploadDocumentFile(file, category, (percent, stage) => {
          updateDocs((prev) =>
            prev.map((d) =>
              d.id === tempId ? { ...d, progressPercent: percent, status: stage } : d
            )
          );
        });
        updateDocs((prev) => prev.map((d) => (d.id === tempId ? saved : d)));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Tải lên thất bại.';
        updateDocs((prev) =>
          prev.map((d) =>
            d.id === tempId ? { ...d, status: 'error', progressPercent: 0, errorMessage: msg } : d
          )
        );
      }
    }
  };

  const handleDelete = async (doc: UploadedDocumentInfo) => {
    setPanelError('');
    if (!doc.id.startsWith('temp_')) {
      try {
        await deleteUploadedDocument(doc.id);
      } catch {
        // Ignore if not stored server-side
      }
    }
    updateDocs((prev) => prev.filter((d) => d.id !== doc.id));
  };

  const handleLoadBundled = async () => {
    setPanelError('');
    setLoadingBundled(true);
    try {
      const loaded = await loadBundledSampleDocuments();
      const existingIds = new Set(docsRef.current.map((d) => d.id));
      const merged = [
        ...docsRef.current,
        ...loaded.filter((d) => !existingIds.has(d.id)),
      ];
      updateDocs(() => merged);
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : 'Không thể nạp tài liệu mẫu.');
    } finally {
      setLoadingBundled(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="font-display text-base sm:text-lg font-bold text-[#102343]">{title}</h3>
          <p className="text-xs sm:text-sm text-slate-600">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="doc-category-select" className="text-xs font-medium text-slate-600">
            Phân loại:
          </label>
          <select
            id="doc-category-select"
            value={category}
            onChange={(e) =>
              setCategory(e.target.value === 'sample_exam' ? 'sample_exam' : 'reference')
            }
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#102343]"
          >
            <option value="sample_exam">Đề thi mẫu / Cấu trúc</option>
            <option value="reference">Tài liệu tham khảo / Ngân hàng đề 3 năm</option>
          </select>
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
          dragging
            ? 'border-[#102343] bg-[#102343]/5'
            : 'border-slate-300 bg-slate-50/70 hover:border-slate-400'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.jpg,.jpeg,.png,.webp,.txt,.md"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
          aria-label="Chọn tệp tài liệu tải lên"
        />

        <div className="flex flex-col items-center gap-2.5">
          <div className="w-11 h-11 rounded-xl bg-[#102343]/10 text-[#102343] flex items-center justify-center">
            <Upload className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-[#102343]">
            Kéo thả tệp vào đây hoặc chọn từ máy tính
          </p>
          <p className="text-xs text-slate-500">
            Hỗ trợ: PDF (văn bản & scan), DOCX, JPG, JPEG, PNG, WEBP · Tải phân mảnh cho tệp lớn (giới hạn phiên an toàn 200 MB trên máy chủ)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                replaceTargetIdRef.current = null;
                inputRef.current?.click();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#102343] hover:bg-[#1B3868] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 cursor-pointer min-h-[40px]"
            >
              <FolderOpen className="w-4 h-4" aria-hidden="true" />
              <span>Chọn tệp tải lên</span>
            </button>

            {allowBundledSample && (
              <button
                type="button"
                disabled={loadingBundled}
                onClick={handleLoadBundled}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#102343] bg-white hover:bg-slate-50 text-[#102343] text-xs sm:text-sm font-semibold px-4 py-2.5 cursor-pointer min-h-[40px]"
              >
                {loadingBundled ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileText className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Nạp bộ cấu trúc mẫu Hải Phòng 2025–2026</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {panelError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[#DC2626]/30 bg-red-50 px-4 py-3 text-xs sm:text-sm text-[#DC2626]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{panelError}</span>
        </div>
      )}

      {/* Uploaded File List */}
      {documents.length > 0 && (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <FileText className="w-4 h-4 text-[#102343] shrink-0" aria-hidden="true" />
                  <p className="text-sm font-semibold text-slate-900 truncate">{doc.fileName}</p>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    ({formatBytes(doc.fileSize)})
                  </span>
                </div>

                <p className="text-xs text-slate-500">
                  {doc.category === 'sample_exam' ? 'Đề thi mẫu / Cấu trúc' : 'Tài liệu tham khảo'}
                  {doc.extractedCharCount
                    ? ` · ${doc.extractedCharCount.toLocaleString('vi-VN')} ký tự · ${doc.chunkCount} phân đoạn`
                    : ''}
                </p>

                {doc.detectedAnalysis && (
                  <p className="text-xs text-slate-600">
                    {doc.detectedAnalysis.summaryVi} {doc.detectedAnalysis.cognitiveEstimateVi}
                  </p>
                )}

                {doc.status === 'error' && doc.errorMessage && (
                  <p className="text-xs text-[#DC2626] font-medium">{doc.errorMessage}</p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {doc.status === 'uploading' || doc.status === 'processing' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#102343] tabular-nums">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    <span>
                      {doc.status === 'uploading' ? 'Đang tải' : 'Đang xử lý'} ({doc.progressPercent}%)
                    </span>
                  </span>
                ) : doc.status === 'ready' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Sẵn sàng</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626]">
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Lỗi</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    replaceTargetIdRef.current = doc.id;
                    inputRef.current?.click();
                  }}
                  aria-label={`Thay thế tệp ${doc.fileName}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs text-slate-700 cursor-pointer min-h-[34px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Thay thế</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleDelete(doc)}
                  aria-label={`Xóa tệp ${doc.fileName}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-red-50 hover:text-[#DC2626] text-xs text-slate-600 cursor-pointer min-h-[34px]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Xóa</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
