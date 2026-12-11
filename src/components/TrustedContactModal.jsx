import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Share2, Copy, Check, X, Users, MessageCircle } from "lucide-react";
import { triggerHaptic } from "@/lib/haptics";
import VoiceAssistance from "./VoiceAssistance";

/**
 * TrustedContactModal Component
 * User-initiated workflow to share scan findings with a trusted family member.
 * Theme-aware high contrast styling.
 * Touch-manipulation and pointer-events-none applied to ensure 100% surface touch target registration.
 */
export default function TrustedContactModal({ isOpen, onClose, scanSummary }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const defaultText = scanSummary
    ? `TrustBreak AI Safety Check Report:\nRisk: ${scanSummary.risk_level?.toUpperCase() || 'UNKNOWN'}\nFindings: ${scanSummary.analysis || 'Suspicious content detected.'}\nPlease help me review this message/link.`
    : `Hi! I ran a safety check on TrustBreak AI and wanted your advice on a message/link I received.`;

  const handleNativeShare = async () => {
    await triggerHaptic("medium");
    if (navigator.share) {
      try {
        await navigator.share({
          title: "TrustBreak AI Family Safety Check",
          text: defaultText,
        });
        onClose();
      } catch (e) {
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const handleWhatsAppShare = async () => {
    await triggerHaptic("medium");
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(defaultText)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const copyToClipboard = async () => {
    await triggerHaptic("light");
    try {
      await navigator.clipboard.writeText(defaultText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (e) {
      setCopied(true);
    }
  };

  const speechText = "Trusted Contact Sharing. You can ask a family member or friend to inspect this message with you. Choose Share with Trusted Contact to send them a summary.";

  const modalContent = (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto my-4 pb-6 border-2 border-slate-300 dark:border-slate-700 rounded-3xl shadow-2xl p-5 space-y-5"
        style={{ background: 'var(--tb-surface)', color: 'var(--tb-text)' }}>
        
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--tb-border)' }}>
          <div className="flex items-center gap-2.5 pointer-events-none">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 pointer-events-none">
              <Users className="w-5 h-5 pointer-events-none" />
            </div>
            <div className="pointer-events-none">
              <h3 className="font-extrabold text-base sm:text-lg tracking-tight font-display pointer-events-none">
                ASK A TRUSTED CONTACT
              </h3>
              <p className="text-xs font-bold pointer-events-none" style={{ color: 'var(--tb-text-dim)' }}>Family & Guardian Safety Verification</p>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await triggerHaptic("light");
              onClose();
            }}
            className="w-9 h-9 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200 transition-all cursor-pointer touch-manipulation"
          >
            <X className="w-4 h-4 pointer-events-none" />
          </button>
        </div>

        {/* Voice Assistance */}
        <VoiceAssistance textToRead={speechText} title="🔊 Listen to Instructions" />

        {/* Preview Summary Box */}
        <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 max-h-36 overflow-y-auto text-sm font-mono text-slate-900 dark:text-slate-200 space-y-1">
          <div className="font-bold text-emerald-700 dark:text-emerald-400 font-sans">Summary Preview to Send:</div>
          <p className="whitespace-pre-wrap leading-relaxed">{defaultText}</p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="w-full h-12 rounded-2xl bg-[#25D366] hover:bg-[#22c35e] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer touch-manipulation"
          >
            <MessageCircle className="w-4 h-4 pointer-events-none" />
            <span className="pointer-events-none">Share on WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleNativeShare}
            className="w-full h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer touch-manipulation"
          >
            <Share2 className="w-4 h-4 fill-current pointer-events-none" />
            <span className="pointer-events-none">Ask a Trusted Contact (Share)</span>
          </button>

          <button
            type="button"
            onClick={copyToClipboard}
            className="w-full h-12 rounded-2xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer touch-manipulation"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 pointer-events-none" /> : <Copy className="w-4 h-4 pointer-events-none" />}
            <span className="pointer-events-none">{copied ? "Copied to Clipboard!" : "Copy Summary Text"}</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              await triggerHaptic("light");
              onClose();
            }}
            className="w-full h-11 rounded-2xl bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 font-semibold text-xs transition-all cursor-pointer touch-manipulation"
          >
            <span className="pointer-events-none">Check Myself First / Cancel</span>
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent;
}


