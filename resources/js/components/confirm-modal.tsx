import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info';
    isLoading?: boolean;
}

export function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    confirmText = 'Konfirmasi',
    cancelText = 'Batal',
    type = 'info',
    isLoading = false,
}: ConfirmModalProps) {
    
    const getIcon = () => {
        switch (type) {
            case 'danger':
                return <ShieldAlert className="size-10 text-red-600 dark:text-red-400" />;
            case 'warning':
                return <AlertTriangle className="size-10 text-amber-500 dark:text-amber-400" />;
            default:
                return <Info className="size-10 text-blue-500 dark:text-blue-400" />;
        }
    };

    const getConfirmButtonStyles = () => {
        switch (type) {
            case 'danger':
                return 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500';
            case 'warning':
                return 'bg-amber-500 text-white hover:bg-amber-600 focus:ring-amber-500';
            default:
                return 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500';
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-[440px] border-neutral-200/60 shadow-xl dark:border-neutral-800">
                <div className="flex flex-col items-center text-center pt-2">
                    <div className="flex size-16 items-center justify-center rounded-full bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-xs mb-4">
                        {getIcon()}
                    </div>
                    
                    <DialogHeader>
                        <DialogTitle className="text-xl font-extrabold text-neutral-900 dark:text-neutral-50 text-center">
                            {title}
                        </DialogTitle>
                        <DialogDescription className="mt-2 text-sm text-neutral-500 dark:text-neutral-400 text-center leading-relaxed">
                            {description}
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <DialogFooter className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center sm:gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={isLoading}
                        className="w-full sm:w-auto font-medium border-neutral-200 text-neutral-700 dark:border-neutral-800 dark:text-neutral-300"
                    >
                        {cancelText}
                    </Button>
                    <Button
                        type="button"
                        disabled={isLoading}
                        onClick={onConfirm}
                        className={`w-full sm:w-auto font-semibold ${getConfirmButtonStyles()}`}
                    >
                        {isLoading ? 'Memproses...' : confirmText}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
