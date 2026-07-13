import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CodePlayground from "@/components/CodePlayground";
import { useSettings } from "@/components/SettingsContext";
import Quiz from "@/components/Quiz";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface LessonData {
  id: string;
  title: string;
  content: string;
  code_example: string | null;
  course_id: string;
}

interface QuizData {
  id: string;
  question: string;
  options: string[];
  correct_answer: string;
}

const inferLanguage = (code: string): string => {
  const trimmed = code.trim().toLowerCase();
  if (trimmed.includes('<html') || trimmed.includes('<!doctype html') || trimmed.includes('<div') || trimmed.includes('<head') || trimmed.includes('<body')) {
    return 'html';
  }
  // Heuristic for CSS: braces + colons, no angle brackets, no JS keywords
  if (
    trimmed.includes('{') && trimmed.includes('}') && trimmed.includes(':') &&
    !trimmed.includes('<') && !trimmed.includes('>') &&
    !trimmed.includes('function ') && !trimmed.includes('const ') && !trimmed.includes('let ')
  ) {
    return 'css';
  }
  if (trimmed.includes('import') || trimmed.includes('export') || trimmed.includes('const ') || trimmed.includes('let ') || trimmed.includes('function ')) {
    return 'javascript';
  }
  return 'javascript';
};

const Lesson = () => {
  const { lessonId } = useParams();
  const { language: preferredLanguage } = useSettings();
  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<null | { id: string }>(null);
  const [completed, setCompleted] = useState(false);

  const checkProgress = useCallback(async (userId: string) => {
    try {
      const { data } = await supabase
        .from("user_progress")
        .select("completed")
        .eq("user_id", userId)
        .eq("lesson_id", lessonId)
        .single();

      if (data) {
        setCompleted(data.completed);
      }
    } catch (error) {
      console.error("Error checking progress:", error);
    }
  }, [lessonId]);

  const checkAuth = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user ?? null);

    if (session?.user) {
      checkProgress(session.user.id);
    }
  }, [checkProgress]);

  const loadLessonData = useCallback(async () => {
    try {
      // Load lesson
      const { data: lessonData, error: lessonError } = await supabase
        .from("lessons")
        .select("*")
        .eq("id", lessonId)
        .single();

      if (lessonError) throw lessonError;
      setLesson(lessonData);

      // Load quiz
      const { data: quizData, error: quizError } = await supabase
        .from("quizzes")
        .select("*")
        .eq("lesson_id", lessonId)
        .maybeSingle();

      if (!quizError && quizData) {
        setQuiz({
          ...quizData,
          options: quizData.options as string[],
        });
      }
    } catch (error) {
      console.error("Error loading lesson:", error);
    } finally {
      setLoading(false);
    }
  }, [lessonId]);

  useEffect(() => {
    loadLessonData();
    checkAuth();
  }, [lessonId, loadLessonData, checkAuth]);

  const markComplete = async () => {
    if (!user) {
      toast.error("Please login to track your progress");
      return;
    }

    try {
      const { error } = await supabase
        .from("user_progress")
        .upsert({
          user_id: user.id,
          lesson_id: lessonId,
          completed: true,
          completed_at: new Date().toISOString(),
        });

      if (error) throw error;
      
      setCompleted(true);
      toast.success("Lesson marked as complete! 🎉");
    } catch (error) {
      console.error("Error marking complete:", error);
      toast.error("Failed to save progress");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold">Lesson not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Lesson Header */}
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-bold">{lesson.title}</h1>
            {completed && (
              <div className="flex items-center gap-2 text-success">
                <CheckCircle className="h-5 w-5" />
                <span className="text-sm font-medium">Completed</span>
              </div>
            )}
          </div>

          {/* Lesson Content */}
          <Card>
            <CardHeader>
              <CardTitle>Lesson Content</CardTitle>
            </CardHeader>
            <CardContent className="prose prose-invert max-w-none">
              <p className="whitespace-pre-wrap">{lesson.content}</p>
            </CardContent>
          </Card>

          {/* Code Example */}
          {lesson.code_example && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Try It Yourself</h2>
              <CodePlayground initialCode={lesson.code_example} language={inferLanguage(lesson.code_example)} />
            </div>
          )}
          {!lesson.code_example && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Practice</h2>
              <CodePlayground language={preferredLanguage} />
            </div>
          )}

          {/* Quiz */}
          {quiz && (
            <div>
              <h2 className="text-2xl font-bold mb-4">Test Your Knowledge</h2>
              <Quiz
                question={quiz.question}
                options={quiz.options}
                correctAnswer={quiz.correct_answer}
                onComplete={markComplete}
              />
            </div>
          )}

          {/* Mark Complete Button */}
          {!completed && (
            <div className="flex justify-center">
              <Button onClick={markComplete} size="lg" className="shadow-glow">
                <CheckCircle className="mr-2 h-5 w-5" />
                Mark as Complete
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Lesson;
