import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

interface CourseCardProps {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  icon: string;
  color: string;
}

const CourseCard = ({ id, title, description, difficulty, icon, color }: CourseCardProps) => {
  return (
    <Link to={`/course/${id}`}>
      <Card className="h-full hover:shadow-glow transition-all duration-300 group cursor-pointer border-2 hover:border-primary/50 hover-lift animate-fade-in">
        <CardHeader>
          <div className="flex items-start justify-between mb-2">
            <div 
              className="text-4xl p-3 rounded-xl"
              style={{ backgroundColor: `${color}20` }}
            >
              {icon}
            </div>
            <Badge variant="secondary" className="capitalize">
              {difficulty}
            </Badge>
          </div>
          <CardTitle className="text-xl group-hover:text-primary transition-colors">
            {title}
          </CardTitle>
          <CardDescription className="line-clamp-2">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center text-sm text-accent group-hover:gap-2 transition-all">
            Start Learning
            <ArrowRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default CourseCard;
