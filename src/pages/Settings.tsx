import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useSettings } from "@/components/SettingsContext";
import { toast } from "sonner";

const Settings = () => {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("theme") === "dark";
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    return localStorage.getItem("reducedMotion") === "true";
  });
  const [density, setDensity] = useState<string>(() => {
    return localStorage.getItem("density") || "comfortable";
  });
  const [emailNotifications, setEmailNotifications] = useState<boolean>(() => {
    return localStorage.getItem("emailNotifications") === "true";
  });
  const [pushNotifications, setPushNotifications] = useState<boolean>(() => {
    return localStorage.getItem("pushNotifications") === "true";
  });
  const { language, setLanguage } = useSettings();
  const [codeFontSize, setCodeFontSize] = useState<number>(() => {
    const stored = localStorage.getItem("codeFontSize");
    return stored ? Number(stored) : 14;
  });
  

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("reducedMotion", String(reducedMotion));
    const root = document.documentElement;
    if (reducedMotion) {
      root.setAttribute("data-reduced-motion", "true");
    } else {
      root.removeAttribute("data-reduced-motion");
    }
  }, [reducedMotion]);

  useEffect(() => {
    localStorage.setItem("density", density);
    const root = document.documentElement;
    root.setAttribute("data-density", density);
  }, [density]);

  useEffect(() => {
    localStorage.setItem("emailNotifications", String(emailNotifications));
  }, [emailNotifications]);

  useEffect(() => {
    localStorage.setItem("pushNotifications", String(pushNotifications));
  }, [pushNotifications]);

  // language persistence is handled by SettingsContext

  useEffect(() => {
    localStorage.setItem("codeFontSize", String(codeFontSize));
    const root = document.documentElement;
    root.style.setProperty("--code-font-size", `${codeFontSize}px`);
  }, [codeFontSize]);

  

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-6">Settings</h1>
        <div className="grid gap-6 max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <Label htmlFor="dark-mode" className="mr-4">Dark Mode</Label>
                <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="reduced-motion" className="mr-4">Reduce Motion</Label>
                <Switch id="reduced-motion" checked={reducedMotion} onCheckedChange={setReducedMotion} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="density" className="mr-4">Content Density</Label>
                <Select value={density} onValueChange={setDensity}>
                  <SelectTrigger id="density" className="w-40">
                    <SelectValue placeholder="Select density" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="comfortable">Comfortable</SelectItem>
                    <SelectItem value="spacious">Spacious</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Editor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="code-font-size" className="mr-4">Code Font Size</Label>
                  <span className="text-sm text-muted-foreground">{codeFontSize}px</span>
                </div>
                <div className="pt-2">
                  <Slider
                    id="code-font-size"
                    min={10}
                    max={24}
                    step={1}
                    value={[codeFontSize]}
                    onValueChange={(v) => setCodeFontSize(v[0])}
                  />
                </div>
              </div>
              
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <Label htmlFor="email-notifications" className="mr-4">Email Notifications</Label>
                <Switch id="email-notifications" checked={emailNotifications} onCheckedChange={setEmailNotifications} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="push-notifications" className="mr-4">Push Notifications</Label>
                <Switch id="push-notifications" checked={pushNotifications} onCheckedChange={setPushNotifications} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Language</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <Label htmlFor="language" className="mr-4">Preferred Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="language" className="w-48">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Español</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="de">Deutsch</SelectItem>
                    <SelectItem value="hi">हिन्दी</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Demo Utilities</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium">Reset Free Tokens</div>
                  <div className="text-sm text-muted-foreground">Sets demo tokens back to 5</div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    try {
                      localStorage.setItem("ai_free_tokens", "5");
                      toast.success("Demo tokens reset to 5");
                    } catch {}
                  }}
                >
                  Reset Tokens
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;

