import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { Button } from './Button.jsx';
import { cn } from '../../utils/cn.js';

export function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description = 'This action cannot be undone.',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isLoading = false,
}) {
  const isDanger = variant === 'danger';
  const Icon = isDanger ? AlertTriangle : Info;

  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? undefined : onClose}
      size="sm"
      showCloseButton={!isLoading}
      closeOnOverlay={!isLoading}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            size="sm"
            isLoading={isLoading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
            isDanger ? 'bg-[#FDECEC] text-[#DC4C4C]' : 'bg-[#E6F4EE] text-[#2F7667]'
          )}
        >
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-[Manrope] text-base font-bold text-[#153B35]">{title}</h3>
          <p className="mt-1.5 text-sm text-[#687871] leading-relaxed">{description}</p>
        </div>
      </div>
    </Modal>
  );
}

export default ConfirmationDialog;