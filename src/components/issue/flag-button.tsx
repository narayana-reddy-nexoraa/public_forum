"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Flag } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getDeviceFingerprint } from "@/lib/fingerprint";
import { toast } from "sonner";
import type { FlagReason } from "@/lib/types/database";

export function FlagButton({ issueId }: { issueId: string }) {
  const [reason, setReason] = useState<FlagReason>("spam");
  const [open, setOpen] = useState(false);

  async function handleFlag() {
    const fp = await getDeviceFingerprint();
    const supabase = createClient();
    const { error } = await supabase.from("flags").insert({
      issue_id: issueId,
      reason,
      device_fingerprint: fp,
    });
    if (error?.code === "23505") toast.error("You already flagged this issue");
    else if (error) toast.error("Could not flag issue");
    else toast.success("Issue flagged. Thank you.");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="sm" />}>
        <Flag className="h-4 w-4 mr-1" /> Flag
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Flag this issue</DialogTitle></DialogHeader>
        <Select value={reason} onValueChange={(v) => setReason(v as FlagReason)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="spam">Spam</SelectItem>
            <SelectItem value="duplicate">Duplicate</SelectItem>
            <SelectItem value="inappropriate">Inappropriate</SelectItem>
            <SelectItem value="fake">Fake report</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleFlag}>Submit Flag</Button>
      </DialogContent>
    </Dialog>
  );
}
