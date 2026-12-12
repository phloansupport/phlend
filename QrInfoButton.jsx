import { useState } from "react";
import { Info } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function QrInfoButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label="How QR payment works" className="p-1.5 text-white">
        <Info className="h-5 w-5" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[380px]">
          <DialogHeader>
            <DialogTitle>How QR payment works</DialogTitle>
          </DialogHeader>
          <ol className="space-y-2 text-[13px] text-[#475569]">
            <li>1. Point the camera at the QR Ph code of the bank or e-wallet you are paying.</li>
            <li>2. Check the recipient, then enter the amount if the code does not carry one.</li>
            <li>3. Confirm and PHLEND sends a real InstaPay or PESOnet transfer from the PayMongo wallet.</li>
          </ol>
          <p className="text-[11px] text-[#94A3B8]">
            PayMongo only sends to accounts registered as recipients on your wallet.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}