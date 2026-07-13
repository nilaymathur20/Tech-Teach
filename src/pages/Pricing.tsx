import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Zap, Shield, Crown, Code2, Brain, Rocket } from "lucide-react";

const qrUrl = (import.meta as any).env?.VITE_QR_URL || "/phonepe-qr.jpg"; // place file in public/

const Pricing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-transparent to-secondary/10 animate-gradient" />
        <div className="container mx-auto px-4 py-20 relative">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm animate-slide-up">
              <Crown className="w-4 h-4 mr-2 animate-float" />
              Upgrade to Premium
            </Badge>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
              Unlock Your
              <br />
              <span className="gradient-text">
                Coding Potential
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '200ms' }}>
              Get AI-powered code assistance, unlimited access to premium features, and accelerate your learning journey.
            </p>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="container mx-auto px-4 pb-20">
        <div className="grid lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {/* Free Plan */}
          <div className="relative rounded-2xl border-2 border-muted/50 p-6 bg-card/50 backdrop-blur-premium hover:border-primary/30 transition-all duration-300 animate-slide-in-left premium-card">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Free</h2>
              <p className="text-muted-foreground text-sm">Perfect for getting started</p>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm">Multi-language playground</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm">Basic lessons and examples</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm">Light/Dark themes</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm">Community support</span>
              </div>
            </div>
            
            <Button variant="outline" className="w-full" disabled>
              Current Plan
            </Button>
          </div>

          {/* 1 Month Plan */}
          <div className="relative rounded-2xl border-2 border-primary/50 p-6 bg-gradient-to-br from-primary/5 via-card/50 to-secondary/5 backdrop-blur-premium hover:border-primary transition-all duration-300 animate-slide-up premium-card" style={{ animationDelay: '100ms' }}>
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2 gradient-text">
                1 Month
              </h2>
              <p className="text-muted-foreground text-sm">Try Pro features</p>
              <div className="mt-3">
                <span className="text-3xl font-bold">₹299</span>
                <span className="text-muted-foreground text-sm">/month</span>
              </div>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary animate-float" />
                <span className="text-sm font-medium">AI-powered error explanation</span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '0.5s' }} />
                <span className="text-sm font-medium">Smart code suggestions</span>
              </div>
              <div className="flex items-center gap-2">
                <Rocket className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '1s' }} />
                <span className="text-sm font-medium">Priority updates & features</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '1.5s' }} />
                <span className="text-sm font-medium">Advanced security features</span>
              </div>
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '2s' }} />
                <span className="text-sm font-medium">Unlimited code execution</span>
              </div>
            </div>
            
            <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white animate-gradient">
              <Crown className="w-4 h-4 mr-2" />
              Choose 1 Month
            </Button>
          </div>

          {/* 3 Months Plan - Most Popular */}
          <div className="relative rounded-2xl border-2 border-primary p-6 bg-gradient-to-br from-primary/10 via-card/50 to-secondary/10 backdrop-blur-premium shadow-2xl hover:shadow-primary/20 transition-all duration-300 animate-slide-up premium-card animate-glow" style={{ animationDelay: '200ms' }}>
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-1 text-xs animate-scale-in">
                <Sparkles className="w-3 h-3 mr-1 animate-float" />
                Most Popular
              </Badge>
            </div>
            
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2 gradient-text">
                3 Months
              </h2>
              <p className="text-muted-foreground text-sm">Best value</p>
              <div className="mt-3">
                <span className="text-3xl font-bold">₹499</span>
                <span className="text-muted-foreground text-sm">/3 months</span>
              </div>
              <div className="mt-2">
                <Badge variant="secondary" className="text-xs">
                  Save ₹398
                </Badge>
              </div>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary animate-float" />
                <span className="text-sm font-medium">AI-powered error explanation</span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '0.5s' }} />
                <span className="text-sm font-medium">Smart code suggestions</span>
              </div>
              <div className="flex items-center gap-2">
                <Rocket className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '1s' }} />
                <span className="text-sm font-medium">Priority updates & features</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '1.5s' }} />
                <span className="text-sm font-medium">Advanced security features</span>
              </div>
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '2s' }} />
                <span className="text-sm font-medium">Unlimited code execution</span>
              </div>
            </div>
            
            <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white animate-gradient">
              <Crown className="w-4 h-4 mr-2" />
              Choose 3 Months
            </Button>
          </div>

          {/* 6 Months Plan */}
          <div className="relative rounded-2xl border-2 border-primary/50 p-6 bg-gradient-to-br from-primary/5 via-card/50 to-secondary/5 backdrop-blur-premium hover:border-primary transition-all duration-300 animate-slide-in-right premium-card" style={{ animationDelay: '300ms' }}>
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2 gradient-text">
                6 Months
              </h2>
              <p className="text-muted-foreground text-sm">Maximum savings</p>
              <div className="mt-3">
                <span className="text-3xl font-bold">₹999</span>
                <span className="text-muted-foreground text-sm">/6 months</span>
              </div>
              <div className="mt-2">
                <Badge variant="secondary" className="text-xs">
                  Save ₹795
                </Badge>
              </div>
            </div>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary animate-float" />
                <span className="text-sm font-medium">AI-powered error explanation</span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '0.5s' }} />
                <span className="text-sm font-medium">Smart code suggestions</span>
              </div>
              <div className="flex items-center gap-2">
                <Rocket className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '1s' }} />
                <span className="text-sm font-medium">Priority updates & features</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '1.5s' }} />
                <span className="text-sm font-medium">Advanced security features</span>
              </div>
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-primary animate-float" style={{ animationDelay: '2s' }} />
                <span className="text-sm font-medium">Unlimited code execution</span>
              </div>
            </div>
            
            <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white animate-gradient">
              <Crown className="w-4 h-4 mr-2" />
              Choose 6 Months
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 animate-slide-up">Why Choose Pro?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              Experience the future of coding education with AI-powered assistance
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="text-center p-6 rounded-xl bg-card/50 backdrop-blur-premium premium-card animate-slide-up" style={{ animationDelay: '200ms' }}>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 pulse-ring">
                <Brain className="w-8 h-8 text-primary animate-float" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI Code Assistant</h3>
              <p className="text-muted-foreground">
                Get instant explanations for errors and smart suggestions to improve your code quality.
              </p>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-card/50 backdrop-blur-premium premium-card animate-slide-up" style={{ animationDelay: '300ms' }}>
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4 pulse-ring">
                <Rocket className="w-8 h-8 text-secondary animate-float" style={{ animationDelay: '0.5s' }} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Priority Access</h3>
              <p className="text-muted-foreground">
                Be the first to access new features, updates, and premium learning content.
              </p>
            </div>
            
            <div className="text-center p-6 rounded-xl bg-card/50 backdrop-blur-premium premium-card animate-slide-up" style={{ animationDelay: '400ms' }}>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 pulse-ring">
                <Shield className="w-8 h-8 text-primary animate-float" style={{ animationDelay: '1s' }} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Enhanced Security</h3>
              <p className="text-muted-foreground">
                Advanced security features to protect your code and ensure safe execution environment.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Comparison Table */}
      <div className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 animate-slide-up">Feature Comparison</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              See exactly what you get with each plan
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="rounded-2xl border bg-card/50 backdrop-blur-premium overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-0">
                {/* Header */}
                <div className="p-4 sm:p-6 bg-muted/30 border-b sm:border-b-0 sm:border-r">
                  <h3 className="font-semibold text-base sm:text-lg">Features</h3>
                </div>
                <div className="p-4 sm:p-6 bg-muted/30 border-b sm:border-b-0 sm:border-r text-center">
                  <h3 className="font-semibold text-base sm:text-lg">Free</h3>
                </div>
                <div className="p-4 sm:p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-b sm:border-b-0 sm:border-r text-center">
                  <h3 className="font-semibold text-base sm:text-lg gradient-text">1 Month</h3>
                  <p className="text-xs text-muted-foreground">₹299</p>
                </div>
                <div className="p-4 sm:p-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-b sm:border-b-0 sm:border-r text-center">
                  <h3 className="font-semibold text-base sm:text-lg gradient-text">3 Months</h3>
                  <p className="text-xs text-muted-foreground">₹499</p>
                </div>
                <div className="p-4 sm:p-6 bg-gradient-to-br from-primary/5 to-secondary/5 text-center">
                  <h3 className="font-semibold text-base sm:text-lg gradient-text">6 Months</h3>
                  <p className="text-xs text-muted-foreground">₹999</p>
                </div>
                
                {/* Features */}
                {[
                  { feature: "Multi-language Playground", free: true, month1: true, month3: true, month6: true },
                  { feature: "Basic Lessons & Examples", free: true, month1: true, month3: true, month6: true },
                  { feature: "Light/Dark Themes", free: true, month1: true, month3: true, month6: true },
                  { feature: "Community Support", free: true, month1: true, month3: true, month6: true },
                  { feature: "AI Error Explanations", free: false, month1: true, month3: true, month6: true },
                  { feature: "Smart Code Suggestions", free: false, month1: true, month3: true, month6: true },
                  { feature: "Priority Updates", free: false, month1: true, month3: true, month6: true },
                  { feature: "Advanced Security", free: false, month1: true, month3: true, month6: true },
                  { feature: "Unlimited Code Execution", free: false, month1: true, month3: true, month6: true },
                  { feature: "Premium Support", free: false, month1: true, month3: true, month6: true }
                ].map((item, index) => (
                  <div key={index} className="contents">
                    <div className="p-3 sm:p-4 border-t border-b sm:border-b-0 sm:border-r bg-muted/10">
                      <span className="text-xs sm:text-sm">{item.feature}</span>
                    </div>
                    <div className="p-3 sm:p-4 border-t border-b sm:border-b-0 sm:border-r text-center">
                      {item.free ? (
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mx-auto" />
                      ) : (
                        <span className="text-muted-foreground text-xs sm:text-sm">—</span>
                      )}
                    </div>
                    <div className="p-3 sm:p-4 border-t border-b sm:border-b-0 sm:border-r text-center">
                      {item.month1 ? (
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-primary mx-auto" />
                      ) : (
                        <span className="text-muted-foreground text-xs sm:text-sm">—</span>
                      )}
                    </div>
                    <div className="p-3 sm:p-4 border-t border-b sm:border-b-0 sm:border-r text-center">
                      {item.month3 ? (
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-primary mx-auto" />
                      ) : (
                        <span className="text-muted-foreground text-xs sm:text-sm">—</span>
                      )}
                    </div>
                    <div className="p-3 sm:p-4 border-t text-center">
                      {item.month6 ? (
                        <Check className="w-4 h-4 sm:w-5 sm:h-5 text-primary mx-auto" />
                      ) : (
                        <span className="text-muted-foreground text-xs sm:text-sm">—</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;


