import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

interface QuizProps {
  question: string;
  options: string[];
  correctAnswer: string;
  onComplete?: () => void;
}

const Quiz = ({ question, options, correctAnswer, onComplete }: QuizProps) => {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSubmit = () => {
    if (!selectedAnswer) {
      toast.error("Please select an answer");
      return;
    }

    const correct = selectedAnswer === correctAnswer;
    setIsCorrect(correct);
    setIsSubmitted(true);

    if (correct) {
      toast.success("Correct! Well done! 🎉");
      onComplete?.();
    } else {
      toast.error("Not quite right. Try again!");
    }
  };

  const handleReset = () => {
    setSelectedAnswer("");
    setIsSubmitted(false);
    setIsCorrect(false);
  };

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>Quiz Time!</span>
          {isSubmitted && (
            isCorrect ? (
              <CheckCircle className="h-5 w-5 text-success" />
            ) : (
              <XCircle className="h-5 w-5 text-destructive" />
            )
          )}
        </CardTitle>
        <CardDescription>Test your understanding</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="font-medium">{question}</p>
        
        <RadioGroup value={selectedAnswer} onValueChange={setSelectedAnswer} disabled={isSubmitted}>
          <div className="space-y-3">
            {options.map((option, index) => (
              <div 
                key={index} 
                className={`flex items-center space-x-2 p-3 rounded-lg border transition-colors ${
                  isSubmitted
                    ? option === correctAnswer
                      ? "border-success bg-success/10"
                      : option === selectedAnswer
                      ? "border-destructive bg-destructive/10"
                      : "border-border"
                    : "border-border hover:border-primary"
                }`}
              >
                <RadioGroupItem value={option} id={`option-${index}`} />
                <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>

        <div className="flex gap-2">
          {!isSubmitted ? (
            <Button onClick={handleSubmit} className="w-full">
              Submit Answer
            </Button>
          ) : (
            <Button onClick={handleReset} variant="outline" className="w-full">
              Try Again
            </Button>
          )}
        </div>

        {isSubmitted && !isCorrect && (
          <p className="text-sm text-muted-foreground">
            The correct answer is: <span className="text-success font-medium">{correctAnswer}</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default Quiz;
