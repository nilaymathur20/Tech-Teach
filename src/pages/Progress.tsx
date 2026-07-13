import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Trophy, BookOpen, CheckCircle } from "lucide-react";

interface ProgressData {
  totalLessons: number;
  completedLessons: number;
  courses: {
    course_id: string;
    course_title: string;
    total: number;
    completed: number;
  }[];
}

const Progress = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<ProgressData>({
    totalLessons: 0,
    completedLessons: 0,
    courses: [],
  });

  const checkAuthAndLoadProgress = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      navigate("/auth");
      return;
    }

    await loadProgress(session.user.id);
  }, [navigate]);

  useEffect(() => {
    checkAuthAndLoadProgress();
  }, [checkAuthAndLoadProgress]);

  const loadProgress = async (userId: string) => {
    try {
      // Get all lessons grouped by course
      const { data: allLessons } = await supabase
        .from("lessons")
        .select(`
          id,
          course_id,
          courses (
            id,
            title
          )
        `);

      // Get user's completed lessons
      const { data: completedData } = await supabase
        .from("user_progress")
        .select("lesson_id")
        .eq("user_id", userId)
        .eq("completed", true);

      const completedLessonIds = new Set(completedData?.map(p => p.lesson_id) || []);

      // Group by course
      const courseProgress = new Map<string, { title: string; total: number; completed: number }>();
      
      allLessons?.forEach(lesson => {
        const courseId = lesson.course_id;
        const courseTitle = (lesson.courses as { title: string } | null)?.title || "Unknown Course";
        
        if (!courseProgress.has(courseId)) {
          courseProgress.set(courseId, {
            title: courseTitle,
            total: 0,
            completed: 0,
          });
        }

        const current = courseProgress.get(courseId)!;
        current.total++;
        if (completedLessonIds.has(lesson.id)) {
          current.completed++;
        }
      });

      const coursesArray = Array.from(courseProgress.entries()).map(([course_id, data]) => ({
        course_id,
        course_title: data.title,
        total: data.total,
        completed: data.completed,
      }));

      setProgress({
        totalLessons: allLessons?.length || 0,
        completedLessons: completedLessonIds.size,
        courses: coursesArray,
      });
    } catch (error) {
      console.error("Error loading progress:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  const overallProgress = progress.totalLessons > 0
    ? (progress.completedLessons / progress.totalLessons) * 100
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-8">
            Your <span className="bg-gradient-primary bg-clip-text text-transparent">Progress</span>
          </h1>

          {/* Overall Progress */}
          <Card className="mb-8 border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-6 w-6 text-accent" />
                Overall Progress
              </CardTitle>
              <CardDescription>
                Keep up the great work!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Lessons Completed</span>
                  <span className="font-medium">{progress.completedLessons} / {progress.totalLessons}</span>
                </div>
                <ProgressBar value={overallProgress} className="h-3" />
                <p className="text-sm text-center font-medium text-accent">
                  {overallProgress.toFixed(0)}% Complete
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Course Progress */}
          <h2 className="text-2xl font-bold mb-4">Course Progress</h2>
          <div className="space-y-4">
            {progress.courses.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Start learning to track your progress!</p>
                </CardContent>
              </Card>
            ) : (
              progress.courses.map((course) => {
                const courseProgress = course.total > 0
                  ? (course.completed / course.total) * 100
                  : 0;

                return (
                  <Card key={course.course_id} className="hover:shadow-glow transition-all">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center justify-between">
                        <span>{course.course_title}</span>
                        {course.completed === course.total && (
                          <CheckCircle className="h-5 w-5 text-success" />
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{course.completed} / {course.total} lessons</span>
                      </div>
                      <ProgressBar value={courseProgress} className="h-2" />
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Progress;
