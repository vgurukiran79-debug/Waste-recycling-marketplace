import React, { useState, useEffect } from 'react';
import { X, Inbox, Send, CheckCircle2, Clock } from 'lucide-react';
import { InquiryRecord } from '../types';

interface InquiriesModalProps {
  isOpen: boolean;
  onClose: () => void;
  sentInquiries: InquiryRecord[];
  receivedInquiries: InquiryRecord[];
  onAcknowledge: (inquiryId: string) => Promise<void>;
}

export const InquiriesModal: React.FC<InquiriesModalProps> = ({
  isOpen,
  onClose,
  sentInquiries,
  receivedInquiries,
  onAcknowledge,
}) => {
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const list = activeTab === 'received' ? receivedInquiries : sentInquiries;

  const handleAck = async (id: string) => {
    setBusyId(id);
    try {
      await onAcknowledge(id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiries-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-stone-200 overflow-hidden my-8 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200/90 flex items-center justify-between bg-[#F8FAF7]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#E8F5E9] flex items-center justify-center text-[#2D6A4F]">
              <Inbox className="w-4 h-4" />
            </div>
            <div>
              <h2 id="inquiries-modal-title" className="font-display font-bold text-lg text-stone-900">
                My Cloud Inquiries
              </h2>
              <p className="text-xs text-stone-500">
                Synced live with Firebase Firestore
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 rounded-lg transition-colors cursor-pointer"
            aria-label="Close inquiries dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 pb-2 border-b border-stone-100 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('received')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'received'
                ? 'bg-[#2D6A4F] text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            <span>Received ({receivedInquiries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sent')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sent'
                ? 'bg-[#2D6A4F] text-white'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Sent ({sentInquiries.length})</span>
          </button>
        </div>

        {/* List */}
        <div className="p-6 max-h-[60vh] overflow-y-auto space-y-3">
          {list.length === 0 ? (
            <div className="py-10 text-center space-y-2 text-stone-500">
              <p className="font-display font-semibold text-sm text-stone-800">
                No {activeTab} inquiries yet
              </p>
              <p className="text-xs max-w-sm mx-auto">
                {activeTab === 'received'
                  ? 'When recyclers contact you about one of your Firestore listings, their messages appear here.'
                  : 'Use "Contact Seller" on any cloud listing to send a pickup, inspection, or pricing inquiry.'}
              </p>
            </div>
          ) : (
            list.map((inq) => (
              <div
                key={inq.id}
                className="p-4 rounded-xl border border-stone-200 bg-[#F8FAF7]/70 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-stone-500 font-medium">
                    <span className="font-semibold text-stone-800">{inq.listingTitle}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="capitalize">{inq.inquiryType}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>From: {inq.senderName}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {inq.status === 'acknowledged' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Acknowledged
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <Clock className="w-3.5 h-3.5" />
                        Pending
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                  {inq.message}
                </p>

                {activeTab === 'received' && inq.status === 'pending' && (
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      disabled={busyId === inq.id}
                      onClick={() => handleAck(inq.id)}
                      className="px-3 py-1.5 text-xs font-semibold text-white bg-[#2D6A4F] hover:bg-[#1B4332] disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                    >
                      {busyId === inq.id ? 'Updating...' : 'Mark Acknowledged'}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
