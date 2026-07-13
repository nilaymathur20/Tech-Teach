import Hero from "@/components/Hero";
import { useI18n } from "@/lib/i18n";

const Index = () => {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <div className="container mx-auto px-4 py-16">
        <section className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("about_title")}</h2>
            <p className="text-foreground/90 leading-relaxed mb-4">
              {t("about_line1")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border bg-card/60 p-4">
                <p className="text-sm"><span className="font-semibold text-foreground">{t("about_point1")}</span></p>
              </div>
              <div className="rounded-lg border bg-card/60 p-4">
                <p className="text-sm"><span className="font-semibold text-foreground">{t("about_point2")}</span></p>
              </div>
              <div className="rounded-lg border bg-card/60 p-4">
                <p className="text-sm"><span className="font-semibold text-foreground">{t("about_point3")}</span></p>
              </div>
              <div className="rounded-lg border bg-card/60 p-4">
                <p className="text-sm"><span className="font-semibold text-foreground">{t("about_point4")}</span></p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Questions or ideas? Email <span className="font-medium text-foreground">codebyyte@gmail.com</span>
            </p>
          </div>
          <div className="rounded-xl border p-6 bg-card/60 backdrop-blur-sm hover-lift">
            <ul className="space-y-3 text-sm">
              <li><span className="text-foreground">• Multi-language playground</span></li>
              <li><span className="text-foreground">• Smart error insights</span></li>
              <li><span className="text-foreground">• Keyboard-first navigation</span></li>
              <li><span className="text-foreground">• Light & dark themes</span></li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Index;
