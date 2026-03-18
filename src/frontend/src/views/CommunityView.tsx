import { Card, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";

export function CommunityView() {
  return (
    <div data-ocid="community.page">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Community</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Connect with fellow learners
        </p>
      </div>
      <Card className="card-shadow">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">
            Community Coming Soon
          </h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-sm">
            Connect with other learners, share progress, and stay motivated
            together.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
