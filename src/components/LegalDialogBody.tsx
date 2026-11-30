import type { ReactNode } from 'react';
import { FileText, X } from 'lucide-react';
import { legalContent, type LegalDocument, type LegalDocumentType } from '../legalContent';
import type { Language } from '../translations';
import { LegalDocumentContent } from './LegalDocumentContent';

type LegalDialogBodyProps = {
  language: Language;
  type: LegalDocumentType;
  onClose: () => void;
  document?: LegalDocument;
  children?: ReactNode;
};

export function LegalDialogBody({ language, type, onClose, document = legalContent[language][type], children }: LegalDialogBodyProps) {
  return (
    <>
    {/* Modal header */}
    <div className="flex items-center justify-between border-b border-white/10 pb-4">
      <div className="flex items-center gap-2 min-w-0">
        <FileText className="text-gold shrink-0" size={18} />
        <span id="legal-modal-title" className="font-display font-bold text-white uppercase text-sm tracking-widest [overflow-wrap:anywhere]">
          {document.title}
        </span>
      </div>
      <button aria-label={document.closeLabel}
        onClick={onClose}
        className="w-8 h-8 shrink-0 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
      >
        <X size={16} />
      </button>
    </div>

    <LegalDocumentContent language={language} type={type} document={document} />
    {children}

    {/* Close button inside modal */}
    <button
      onClick={onClose}
      className="w-full mt-2 py-3 bg-gold hover:opacity-90 transition-opacity text-black font-display font-bold text-xs uppercase tracking-widest rounded-xl cursor-pointer"
    >
      {document.closeLabel}
    </button>
    </>
  );
}
