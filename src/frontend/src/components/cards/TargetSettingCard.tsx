import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Loader2, Plus, X } from "lucide-react";
import { useState } from "react";
import type { StudyTargetLocal } from "../../types/study";

const SUGGESTED_SUBJECTS = [
  "Web Development",
  "Computer Science",
  "Mathematics",
  "Data Structures",
  "Machine Learning",
  "System Design",
];

interface TargetSettingCardProps {
  target: StudyTargetLocal;
  onSave: (target: StudyTargetLocal) => Promise<void>;
}

export function TargetSettingCard({ target, onSave }: TargetSettingCardProps) {
  const [hours, setHours] = useState(target.dailyHours);
  const [subjects, setSubjects] = useState<string[]>(target.focusSubjects);
  const [newSubject, setNewSubject] = useState("");
  const [saving, setSaving] = useState(false);

  const addSubject = (sub: string) => {
    const s = sub.trim();
    if (s && !subjects.includes(s)) setSubjects((p) => [...p, s]);
    setNewSubject("");
  };

  const removeSubject = (sub: string) => {
    setSubjects((p) => p.filter((s) => s !== sub));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ dailyHours: hours, focusSubjects: subjects });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card
      data-ocid="target_setting.card"
      className="card-shadow border-border fade-in"
    >
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold text-foreground">
          Target Setting
        </CardTitle>
        <p className="text-[11px] text-muted-foreground">
          Set your daily study goal
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Hours slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-xs font-medium">Daily Goal</Label>
            <span className="text-sm font-bold text-primary">
              {hours}h / day
            </span>
          </div>
          <Slider
            data-ocid="target_setting.hours.select"
            min={1}
            max={12}
            step={0.5}
            value={[hours]}
            onValueChange={([v]) => v !== undefined && setHours(v)}
            className="mt-1"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-muted-foreground">1h</span>
            <span className="text-[10px] text-muted-foreground">12h</span>
          </div>
        </div>

        {/* Focus subjects */}
        <div>
          <Label className="text-xs font-medium block mb-2">
            Focus Subjects
          </Label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {subjects.map((sub) => (
              <Badge
                key={sub}
                className="bg-primary/10 text-primary border-0 text-[11px] gap-1 pr-1 font-medium"
              >
                {sub}
                <button
                  type="button"
                  data-ocid="target_setting.remove_subject.button"
                  onClick={() => removeSubject(sub)}
                  className="ml-0.5 hover:text-destructive transition-colors"
                  aria-label={`Remove ${sub}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              data-ocid="target_setting.subject.input"
              placeholder="Add subject..."
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSubject(newSubject)}
              className="h-7 text-xs"
            />
            <Button
              data-ocid="target_setting.add_subject.button"
              size="sm"
              variant="outline"
              className="h-7 w-7 p-0 flex-shrink-0"
              onClick={() => addSubject(newSubject)}
            >
              <Plus className="w-3.5 h-3.5" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {SUGGESTED_SUBJECTS.filter((s) => !subjects.includes(s))
              .slice(0, 3)
              .map((s) => (
                <button
                  type="button"
                  key={s}
                  data-ocid="target_setting.suggest_subject.button"
                  onClick={() => addSubject(s)}
                  className="text-[10px] text-muted-foreground hover:text-primary border border-border rounded px-1.5 py-0.5 hover:border-primary/50 transition-colors"
                >
                  + {s}
                </button>
              ))}
          </div>
        </div>

        <Button
          data-ocid="target_setting.save.button"
          className="w-full h-8 text-xs font-semibold"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
              Saving...
            </>
          ) : (
            "Set Target"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
