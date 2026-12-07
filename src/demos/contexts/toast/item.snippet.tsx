"use client";

import { ToastAction, ToastClose, toast, useToastItem } from "@/components/ui/toast/toast.components";

interface Upload {
  name: string;
  progress: number;
}

// Anything rendered by toast.custom() sits inside its toast, so it can read it and act on it.
function UploadToast() {
  const { toast: self, dismiss, update } = useToastItem();
  const upload = self.data as Upload;

  return (
    <div className="flex items-center gap-3 p-3">
      <span className="flex-1">
        {upload.name}: {upload.progress}%
      </span>
      <ToastAction onClick={() => update({ data: { ...upload, progress: 100 } satisfies Upload })}>Finish</ToastAction>
      <button type="button" onClick={() => dismiss()}>
        Hide
      </button>
      <ToastClose />
    </div>
  );
}

export const startUpload = (name: string) => toast.custom(() => <UploadToast />, { duration: Infinity, data: { name, progress: 0 } satisfies Upload });
