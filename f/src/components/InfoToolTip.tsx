import { Info } from "lucide-react";
import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface InfoModalProps {
  content: React.ReactNode;
  title?: string;
}

const InfoModal: React.FC<InfoModalProps> = ({ content, title = "Script Details" }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="ml-2 text-gray-400 hover:text-gray-700 focus:outline-none"
      >
        <Info className="h-5 w-5 inline" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
          </DialogHeader>
          <div className="mt-2 text-gray-700 space-y-2">
            {content}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export { InfoModal };