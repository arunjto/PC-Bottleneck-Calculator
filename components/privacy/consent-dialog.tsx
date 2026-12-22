'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import type { ConsentPreferences } from '@/lib/consent';
import type { getConsentCopy } from '@/lib/consent-i18n';

type ConsentDialogProps = {
  copy: ReturnType<typeof getConsentCopy>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  draftPreferences: ConsentPreferences;
  onDraftChange: (next: ConsentPreferences) => void;
  onReject: () => void;
  onSave: () => void;
};

// Loaded on demand by ConsentController, so the dialog and switch code is not
// part of every page's initial JavaScript.
export default function ConsentDialog({
  copy,
  open,
  onOpenChange,
  draftPreferences,
  onDraftChange,
  onReject,
  onSave,
}: ConsentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-labelledby="consent-dialog-title">
        <DialogHeader>
          <DialogTitle id="consent-dialog-title">{copy.dialogTitle}</DialogTitle>
          <DialogDescription>{copy.dialogDescription}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-md border p-3">
            <div className="pr-4">
              <p className="font-medium">{copy.essentialCookies}</p>
              <p className="text-sm text-muted-foreground">{copy.essentialDescription}</p>
            </div>
            <Switch checked disabled aria-readonly />
          </div>

          <div className="flex items-center justify-between rounded-md border p-3">
            <div className="pr-4">
              <p className="font-medium">{copy.analyticsCookies}</p>
              <p className="text-sm text-muted-foreground">{copy.analyticsDescription}</p>
            </div>
            <Switch
              checked={draftPreferences.analytics}
              onCheckedChange={(analytics) =>
                onDraftChange({ analytics, advertising: false })
              }
              aria-label={copy.analyticsCookies}
            />
          </div>
        </div>

        <DialogFooter className="gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={onReject}>
            {copy.rejectOptional}
          </Button>
          <Button type="button" onClick={onSave}>
            {copy.savePreferences}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
