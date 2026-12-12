import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { phRemoveDemoAccount } from "@/lib/loan-fns";

export default function RemoveDemoButton({ borrower, onRemoved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await phRemoveDemoAccount({ data: { borrower_id: borrower.id } });
      onRemoved?.();
    } catch (err) {
      setError(err?.message ?? "The demo account could not be removed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          aria-label={`Remove ${borrower.full_name}`}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#94A3B8] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#B91C1C]"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this demo account?</AlertDialogTitle>
          <AlertDialogDescription>
            {borrower.full_name} and every application, loan and payment filed under it will be deleted. The sign-in
            email is freed up so you can create the demo again.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <p className="text-[12px] text-[#B91C1C]">{error}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={busy}>Keep it</AlertDialogCancel>
          <AlertDialogAction
            disabled={busy}
            onClick={(event) => {
              event.preventDefault();
              remove();
            }}
            className="bg-[#DC2626] text-white hover:bg-[#B91C1C]"
          >
            {busy ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : null}
            Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}