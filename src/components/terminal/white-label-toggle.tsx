import { Monitor, Layout } from "lucide-react";
import { Switch } from "@/components/ui/switch";

interface WhiteLabelToggleProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
}

export function WhiteLabelToggle({ enabled, onChange }: WhiteLabelToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-white/12 bg-white/[0.03] p-4">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Monitor className="size-4 shrink-0 text-gold" />
          White-Label Partner Mode
        </div>
        <div className="mt-0.5 text-xs text-muted-foreground">
          Your brand on terminal header, compliance badge & executive reports
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">Kestrel Native</span>
        <Switch
          checked={enabled}
          onCheckedChange={onChange}
          className="data-[state=checked]:bg-emerald data-[state=unchecked]:bg-input"
        />
        <span className="text-xs text-muted-foreground">Your Brand</span>
      </div>
    </div>
  );
}
