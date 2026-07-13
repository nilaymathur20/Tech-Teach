import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Crown, Calendar, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

interface ProfileStats {
  totalLessons: number;
  completedLessons: number;
}

const Profile = () => {
  const navigate = useNavigate();
  const [isPro, setIsPro] = useState<boolean>(() => localStorage.getItem('ai_is_pro') === 'true');
  const [stats, setStats] = useState<ProfileStats>({ totalLessons: 0, completedLessons: 0 });
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate('/auth'); return; }
      setEmail(session.user.email ?? "");

      const { data: allLessons } = await supabase
        .from('lessons')
        .select('id');
      const { data: completed } = await supabase
        .from('user_progress')
        .select('lesson_id')
        .eq('user_id', session.user.id)
        .eq('completed', true);

      setStats({
        totalLessons: allLessons?.length || 0,
        completedLessons: completed?.length || 0,
      });
    };
    load();
  }, [navigate]);

  const completion = stats.totalLessons > 0 ? (stats.completedLessons / stats.totalLessons) * 100 : 0;

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="border-2 border-primary/10">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Profile</span>
              {isPro ? (
                <Badge className="bg-gradient-to-r from-primary to-secondary text-white text-xs">
                  <Crown className="w-3 h-3 mr-1" /> Pro Plan
                </Badge>
              ) : (
                <Badge variant="secondary">Free Plan</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-sm text-muted-foreground">Signed in as</div>
            <div className="text-lg font-medium">{email || '—'}</div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" />
              <span>Member since: Automatically set by Supabase</span>
            </div>
            {!isPro && (
              <div className="pt-3">
                <Button onClick={() => navigate('/pricing')} className="bg-gradient-to-r from-primary to-secondary text-white">
                  <Crown className="w-4 h-4 mr-2" /> Upgrade
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Learning Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Lessons Completed</span>
              <span className="font-medium">{stats.completedLessons} / {stats.totalLessons}</span>
            </div>
            <ProgressBar value={completion} className="h-3" />
            {completion === 100 && (
              <div className="flex items-center gap-2 text-success">
                <CheckCircle2 className="w-4 h-4" /> All lessons completed! 🎉
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;


