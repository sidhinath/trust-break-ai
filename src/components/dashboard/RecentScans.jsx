import React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MessageSquareWarning, Link2, Image, ShieldCheck, Trash2, Share2 } from "lucide-react";
import { motion } from "framer-motion";
import { deleteScanHistory } from "@/lib/data";

import { formatShareMessage } from "@/utils/share";

const iconMap = {
  message: MessageSquareWarning,
  link: Link2,
  screenshot: Image,
};

const isMobile = () => /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

export default function RecentScans({ scans = [] }) {
  const queryClient = useQueryClient();

  const handleShare = (scan) => {
    const message = formatShareMessage({
      riskLevel: scan.risk_level,
      fraudScore: scan.fraud_score,
      scanType: scan.scan_type,
      content: scan.input_content,
    });

    if (isMobile()) {
      const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    } else {
      navigator.clipboard.writeText(message).then(() => {
        alert('Scam warning copied to clipboard!');
      }).catch(() => {
        alert('Failed to copy. Please try again.');
      });
    }
  };

  const handleDelete = async (id) => {
    // Optimistic removal from the query cache so the row vanishes immediately
    queryClient.setQueryData(['scanHistory'], (old = []) =>
      Array.isArray(old) ? old.filter((s) => s.id !== id) : old
    );

    try {
      await deleteScanHistory(id);
    } catch (err) {
      // Roll back on failure
      queryClient.invalidateQueries({ queryKey: ['scanHistory'] });
      console.warn('[RecentScans] Delete failed:', err);
    }

    queryClient.invalidateQueries({ queryKey: ['scanHistory'] });
  };
  if (!scans || scans.length === 0) {
    return (
      <div className="tb-card p-8 text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto"
          style={{ background: 'var(--tb-surface-2)', borderColor: 'var(--tb-border)', color: 'var(--tb-text-muted)' }}>
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-sm font-bold" style={{ color: 'var(--tb-text)' }}>No Scan Activity Yet</h4>
          <p className="text-xs mt-1 max-w-sm mx-auto" style={{ color: 'var(--tb-text-dim)' }}>
            Your recent scans and security analyses will appear here. Try pasting a message or scanning a link above.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {scans.slice(0, 4).map((scan, i) => {
        const Icon = iconMap[scan.scan_type] || MessageSquareWarning;
        const isScam = scan.risk_level === 'scam';
        const isSuspicious = scan.risk_level === 'suspicious';
        
        const badgeClass = isScam ? 'badge-scam' : isSuspicious ? 'badge-suspicious' : 'badge-safe';
        const iconColor = isScam ? 'var(--tb-red)' : isSuspicious ? 'var(--tb-orange)' : 'var(--tb-green)';
        const iconBg = isScam ? 'rgba(239,68,68,0.12)' : isSuspicious ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)';

        return (
          <motion.div
            key={scan.id || i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            className="tb-card p-3.5 flex items-center justify-between gap-4 transition-all">
            
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: iconBg }}>
                <Icon className="w-4 h-4" style={{ color: iconColor }} />
              </div>

              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold capitalize" style={{ color: 'var(--tb-text)' }}>
                    {scan.scan_type} Inspection
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.2 rounded-full ${badgeClass}`}>
                    {scan.risk_level}
                  </span>
                </div>
                
                <p className="text-xs truncate max-w-md font-medium" style={{ color: 'var(--tb-text-dim)' }}>
                  {scan.input_content || scan.ai_analysis || "Inspected payload"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <span className="text-sm font-black font-mono block" style={{ color: iconColor }}>
                  {scan.fraud_score}%
                </span>
                <span className="text-[10px] font-mono block" style={{ color: 'var(--tb-text-muted)' }}>
                  {new Date(scan.created_date || scan.created_at || Date.now()).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleShare(scan)
                }}
                className="touch-manipulation min-h-[44px] shrink-0 rounded-lg px-3 py-2 flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 hover:border-emerald-500/50 transition-all duration-75 active:scale-95"
                aria-label="Share scam warning"
              >
                <Share2 className="w-4 h-4" />
                <span className="text-sm font-semibold hidden sm:inline">Share Warning</span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleDelete(scan.id)
                }}
                className="touch-manipulation min-h-[44px] min-w-[44px] shrink-0 rounded-lg flex items-center justify-center text-slate-400 hover:bg-rose-500 hover:text-rose-400 transition-transform duration-75 active:scale-95"
                aria-label="Delete inspection"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

