"use client";
import { ReactNode } from "react";
import { Dialog, DialogHeader, DialogFooter } from "./Dialog";
import { Button } from "./Button";

interface ModalProps {
  open: boolean; onOpenChange: (open: boolean) => void;
  title: string; description?: string; children?: ReactNode;
  confirmLabel?: string; cancelLabel?: string;
  onConfirm?: () => void; onCancel?: () => void;
  variant?: "primary" | "danger"; loading?: boolean;
}

export function Modal({ open, onOpenChange, title, description, children, confirmLabel = "确认", cancelLabel = "取消", onConfirm, onCancel, variant = "primary", loading }: ModalProps) {
  const handleCancel = () => { onCancel?.(); onOpenChange(false); };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader title={title} description={description} />
      {children}
      <DialogFooter>
        <Button variant="secondary" onClick={handleCancel}>{cancelLabel}</Button>
        <Button variant={variant === "danger" ? "danger" : "primary"} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </DialogFooter>
    </Dialog>
  );
}
