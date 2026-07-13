import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Crown, Sparkles, Check, Smartphone } from "lucide-react";

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  onUnlock?: () => void;
  selectedPlan?: '1month' | '3months' | '6months';
}

const PaymentModal = ({ open, onClose, onUnlock, selectedPlan = '1month' }: PaymentModalProps) => {
  if (!open) return null;
  const qrUrl = (import.meta as any).env?.VITE_QR_URL || "/phonepe-qr.jpg"; // place file in public/
  
  const planDetails = {
    '1month': { price: '₹299', duration: '1 month', savings: null },
    '3months': { price: '₹499', duration: '3 months', savings: '₹398' },
    '6months': { price: '₹999', duration: '6 months', savings: '₹795' }
  };
  
  const currentPlan = planDetails[selectedPlan];
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl mx-4">
        <div className="relative rounded-2xl border bg-card/95 backdrop-blur-premium shadow-2xl overflow-hidden animate-scale-in">
          {/* Header */}
          <div className="relative bg-gradient-to-r from-primary/10 via-transparent to-secondary/10 p-6 border-b animate-gradient">
            <button 
              onClick={onClose} 
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-background/80 hover:bg-background border flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="text-center">
              <Badge className="mb-4 bg-gradient-to-r from-primary to-secondary text-white animate-scale-in">
                <Crown className="w-4 h-4 mr-2 animate-float" />
                Upgrade to Pro
              </Badge>
              <h3 className="text-3xl font-bold mb-2 gradient-text">
                {currentPlan.price}
              </h3>
              <p className="text-muted-foreground mb-2">
                {currentPlan.duration} • Unlock unlimited AI-powered code assistance
              </p>
              {currentPlan.savings && (
                <Badge variant="secondary" className="text-xs">
                  Save {currentPlan.savings}
                </Badge>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Features */}
              <div className="space-y-4">
                <h4 className="font-semibold text-lg mb-4">What you'll get:</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm">AI-powered error explanations</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm">Smart code suggestions</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm">Priority updates & features</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <Check className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-sm">Unlimited code execution</span>
                  </div>
                </div>
              </div>

              {/* Payment */}
              <div className="space-y-4">
                <div className="text-center">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm mb-4">
                    <Smartphone className="w-4 h-4" />
                    Scan with PhonePe
                  </div>
                </div>
                
                <div className="rounded-xl overflow-hidden border bg-background/50 p-4 pulse-ring">
                  <img 
                    src={qrUrl} 
                    alt="PhonePe QR Code" 
                    className="w-full h-auto max-w-xs mx-auto" 
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} 
                  />
                </div>
                
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Amount: <span className="font-semibold text-foreground">{currentPlan.price}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Duration: {currentPlan.duration}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Recipient: NILAY KUSHWAHA
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Button 
                onClick={() => { if (onUnlock) onUnlock(); }} 
                className="flex-1 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white animate-gradient"
              >
                <Sparkles className="w-4 h-4 mr-2 animate-float" />
                I've paid, unlock Pro
              </Button>
              <Button 
                onClick={onClose} 
                variant="outline" 
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;


