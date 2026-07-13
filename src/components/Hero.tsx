import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Code, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import heroImage from "@/assets/hero-coding.jpg";

const Hero = () => {
  const { t } = useI18n();
  return (
    <div className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background image with overlay */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-background/80" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border mb-6">
            <Sparkles className="h-4 w-4 text-foreground" />
            <span className="text-sm text-foreground">{t("hero_badge")}</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-foreground">
            {t("hero_title_line1")}
            <br />
            {t("hero_title_line2")}
          </h1>
          
          <p className="text-xl text-foreground mb-8 max-w-2xl mx-auto">
            {t("hero_subtitle")}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/courses">
              <Button size="lg">
                <Code className="mr-2 h-5 w-5 text-foreground" />
                {t("hero_cta_primary")}
              </Button>
            </Link>
            <Link to="/playground">
              <Button size="lg" variant="outline">
                {t("hero_cta_secondary")}
              </Button>
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-2 gap-8 max-w-xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground mb-1">6</div>
              <div className="text-sm text-foreground">Courses</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground mb-1">50+</div>
              <div className="text-sm text-foreground">Lessons</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
