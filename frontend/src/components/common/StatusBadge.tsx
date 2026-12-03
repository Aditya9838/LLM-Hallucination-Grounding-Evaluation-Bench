import React from 'react';
import { ClaimStatus } from '../../types';
import { CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';

interface StatusBadgeProps {
  status: ClaimStatus | 'indexed' | 'processing' | 'error';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  }[size];

  switch (status) {
    case 'supported':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 ${sizeClasses}`}
        >
          {showIcon && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
          Supported
        </span>
      );
    case 'unsupported':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 ${sizeClasses}`}
        >
          {showIcon && <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
          Unsupported
        </span>
      );
    case 'contradicted':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 ${sizeClasses}`}
        >
          {showIcon && <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
          Contradicted
        </span>
      );
    case 'indexed':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 ${sizeClasses}`}
        >
          {showIcon && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
          Indexed in ChromaDB
        </span>
      );
    case 'processing':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30 animate-pulse ${sizeClasses}`}
        >
          {showIcon && <Info className="w-3.5 h-3.5 text-blue-400 shrink-0" />}
          Processing
        </span>
      );
    case 'error':
      return (
        <span
          className={`inline-flex items-center font-medium rounded-full bg-red-500/15 text-red-400 border border-red-500/30 ${sizeClasses}`}
        >
          {showIcon && <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />}
          Error
        </span>
      );
    default:
      return null;
  }
};
