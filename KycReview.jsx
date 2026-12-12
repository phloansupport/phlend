import { useState } from "react";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import KycShot from "@/components/ph/KycShot";
import { idTypeLabel } from "@/lib/kyc";

/** The ID captures and liveness result filed with an application. */
export default function KycReview({ application }) {
  const [zoom, setZoom] = useState(null);

  const shots = [
    { label: "ID front", uri: application.id_front_uri },
    { label: "ID back", uri: application.id_back_uri },
    { label: "Liveness selfie", uri: application.selfie_uri },
  ].filter((shot) => shot.uri);

  if (!shots.length) return null;

  const liveness = Boolean(application.liveness_passed);
  const match = Math.round(Number(application.face_match_score) || 0);

  return (
    <div className="mt-3 rounded-lg border border-[#E2E8F0] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold text-[#0F172A]">
          KYC · {idTypeLabel(application.id_type)}
          {application.id_number ? ` · ${application.id_number}` : ""}
        </p>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
            liveness ? "bg-[#E7F8EE] text-[#0B8A45]" : "bg-[#FDECEA] text-[#C43B33]"
          }`}
        >
          {liveness ? <BadgeCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
          {liveness ? `Liveness passed · ${match}% match` : "Liveness not passed"}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2">
        {shots.map((shot) => (
          <KycShot key={shot.label} label={shot.label} fileUri={shot.uri} onOpen={setZoom} />
        ))}
      </div>

      <Dialog open={Boolean(zoom)} onOpenChange={(next) => (next ? null : setZoom(null))}>
        <DialogContent className="max-w-md p-3">
          <DialogTitle className="text-[13px] font-semibold">{zoom?.label}</DialogTitle>
          {zoom ? <Image src={zoom.url} alt={zoom.label} className="w-full rounded-lg" fittingType="fit" /> : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}