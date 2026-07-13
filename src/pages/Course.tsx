import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, BookOpen, Clock } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  lesson_order: number;
}

interface CourseData {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  icon: string;
  color: string;
}

const Course = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState<CourseData | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCourseData = useCallback(async () => {
    try {
      // Load course details
      const { data: courseData, error: courseError } = await supabase
        .from("courses")
        .select("*")
        .eq("id", courseId)
        .single();

      if (courseError) throw courseError;
      setCourse(courseData);

      // Load lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from("lessons")
        .select("id, title, lesson_order")
        .eq("course_id", courseId)
        .order("lesson_order", { ascending: true });

      if (lessonsError) throw lessonsError;
      setLessons(lessonsData || []);
    } catch (error) {
      console.error("Error loading course:", error);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourseData();
  }, [loadCourseData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold">Course not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Course Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div 
                className="text-5xl p-4 rounded-xl"
                style={{ backgroundColor: `${course.color}20` }}
              >
                {course.icon}
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-2">{course.title}</h1>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="capitalize">
                    {course.difficulty}
                  </Badge>
                  <span className="text-sm text-muted-foreground flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    {lessons.length} Lessons
                  </span>
                </div>
              </div>
            </div>
            <p className="text-lg text-muted-foreground">{course.description}</p>
          </div>

          {/* Lessons List */}
          <div className="space-y-3">
            <h2 className="text-2xl font-bold mb-4">Course Lessons</h2>
            {lessons.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No lessons available yet
                </CardContent>
              </Card>
            ) : (
              lessons.map((lesson, index) => (
                <Link key={lesson.id} to={`/lesson/${lesson.id}`}>
                  <Card className="hover:shadow-glow transition-all hover:border-primary/50 cursor-pointer group">
                    <CardHeader className="flex-row items-center gap-4 space-y-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="group-hover:text-primary transition-colors">
                          {lesson.title}
                        </CardTitle>
                      </div>
                      <Clock className="h-5 w-5 text-muted-foreground" />
                    </CardHeader>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Course;
