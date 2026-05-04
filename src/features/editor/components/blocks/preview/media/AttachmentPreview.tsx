import React from 'react';
import { AttachmentContent } from '@/types/course';
import { File, Download } from 'lucide-react';
import { formatBytes } from '@/lib/utils';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';

interface AttachmentPreviewProps {
    content: AttachmentContent;
    isAuthoring?: boolean;
}

const AttachmentPreview: React.FC<AttachmentPreviewProps> = ({ content, isAuthoring = false }) => {
    if (!content?.fileId) {
        return (
            <div className="flex items-center justify-center p-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50 text-slate-400 italic text-sm">
                No file attached
            </div>
        );
    }

    const downloadUrl = `${API_BASE_URL}/api/files/${content.fileId}`;

    return (
        <div className="group relative overflow-hidden bg-white border border-slate-200 rounded-2xl p-5 transition-all hover:shadow-xl hover:border-emerald-500/30 hover:-translate-y-1">
            <div className="flex items-center gap-5">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 transition-transform group-hover:scale-110 group-hover:rotate-3">
                    <File className="h-7 w-7" />
                </div>

                <div className="flex-1 min-w-0">
                    <h4 className="text-base font-bold text-slate-800 truncate leading-tight mb-1" title={content.displayName || content.originalFilename}>
                        {content.displayName || content.originalFilename}
                    </h4>
                    {content.description && (
                        <p className="text-sm text-slate-500 line-clamp-1 mb-2">
                            {content.description}
                        </p>
                    )}
                </div>

                <div className="flex-shrink-0 relative z-10">
                    {isAuthoring ? (
                        <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                            <Download className="h-5 w-5" />
                        </div>
                    ) : (
                        <a
                            href={downloadUrl}
                            download={content.originalFilename || 'download'}
                            className="flex items-center justify-center h-12 w-12 rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-200 transition-all hover:bg-emerald-700 hover:scale-105 active:scale-95"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <Download className="h-5 w-5" />
                        </a>
                    )}
                </div>
            </div>

            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150 pointer-events-none" />
        </div>
    );
};

export default AttachmentPreview;
