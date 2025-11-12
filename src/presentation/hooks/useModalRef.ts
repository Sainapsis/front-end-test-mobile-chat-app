import { useRef, useCallback } from "react";

export interface ModalRef {
  open: () => void;
  close: () => void;
}

export function useModalRef() {
  const modalRef = useRef<ModalRef>(null);

  const openModal = useCallback(() => {
    modalRef.current?.open();
  }, []);

  const closeModal = useCallback(() => {
    modalRef.current?.close();
  }, []);

  return {
    modalRef,
    openModal,
    closeModal,
  };
}
