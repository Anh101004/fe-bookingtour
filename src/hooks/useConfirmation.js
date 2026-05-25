import { useState } from 'react';
import useToast from './useToast';

export const useConfirmation = () => {
  const [pendingAction, setPendingAction] = useState(null);
  const toast = useToast();

  const confirm = (message) => {
    return new Promise((resolve) => {
      setPendingAction({
        message,
        onConfirm: () => {
          setPendingAction(null);
          toast.success('✅ Xác nhận');
          resolve(true);
        },
        onCancel: () => {
          setPendingAction(null);
          resolve(false);
        }
      });

      // Auto show toast
      toast.warning(message);
    });
  };

  return { confirm, pendingAction };
};
