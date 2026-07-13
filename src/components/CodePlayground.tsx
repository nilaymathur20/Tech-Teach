import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Play, RotateCcw, AlertCircle, MessageSquare, Wrench, ClipboardCopy, Clipboard, Crown, Sparkles, Zap } from "lucide-react";
import { ENDPOINTS } from "@/config";
import PaymentModal from "@/components/PaymentModal";
import { toast } from "sonner";

interface CodePlaygroundProps {
  initialCode?: string;
  language?: string;
  readOnly?: boolean;
}

const defaultSnippets: Record<string, string> = {
  javascript: "// write your program here\n",
  typescript: "// write your program here\n",
  html: "<!-- write your HTML here -->\n",
  css: "/* write your CSS here */\n",
  python: "# write your program here\n",
  go: "// write your program here\n",
  c: "// write your program here\n",
  cpp: "// write your program here\n",
  java: "// write your program here\n",
  php: "// write your program here\n",
  rust: "// write your program here\n",
};

const CodePlayground = ({ 
  initialCode, 
  language = "javascript",
  readOnly = false 
}: CodePlaygroundProps) => {
  const [code, setCode] = useState<string>(initialCode ?? defaultSnippets[language] ?? "");
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<string>("");
  const [lastError, setLastError] = useState<string | null>(null);
  const [explaining, setExplaining] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [editorFontSize, setEditorFontSize] = useState<number>(14);
  const [copied, setCopied] = useState<"code" | "output" | null>(null);
  const [showPay, setShowPay] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'1month' | '3months' | '6months'>('3months');
  const [freeTokens, setFreeTokens] = useState<number>(() => {
    const v = localStorage.getItem('ai_free_tokens');
    return v ? Number(v) : 5;
  });
  const [isPro, setIsPro] = useState<boolean>(() => localStorage.getItem('ai_is_pro') === 'true');
  const [upgradeRequired, setUpgradeRequired] = useState<boolean>(false);

  const stripAnsi = (text: string): string => {
    // Remove ANSI escape codes and most non-printable control characters except \n, \r, \t
    const ansiRegex = /\u001B\[[0-9;]*[A-Za-z]|\u009B\[[0-9;]*[A-Za-z]/g;
    const noAnsi = text.replace(ansiRegex, "");
    return noAnsi.replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F\u007F]/g, "");
  };

  useEffect(() => {
    const readCssVarFontSize = () => {
      const root = document.documentElement;
      const val = getComputedStyle(root).getPropertyValue("--code-font-size").trim();
      const num = Number(val.replace("px", ""));
      if (!Number.isNaN(num) && num > 0) setEditorFontSize(num);
    };

    readCssVarFontSize();

    const onStorage = (e: StorageEvent) => {
      if (e.key === "codeFontSize") {
        readCssVarFontSize();
      }
    };
    window.addEventListener("storage", onStorage);
    const observer = new MutationObserver(readCssVarFontSize);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    return () => {
      window.removeEventListener("storage", onStorage);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    // When language changes and code is empty or matches previous default, set appropriate default
    setCode(prev => {
      const nextDefault = defaultSnippets[language] ?? "";
      if (!prev || prev.trim() === "// write your program here" || prev.trim() === "# write your program here" || prev.trim() === "/* write your CSS here */" || prev.trim() === "<!-- write your HTML here -->") {
        return nextDefault;
      }
      return prev;
    });
  }, [language]);

  const getLanguageInfo = (lang: string) => {
    const languages = {
      javascript: { name: "JavaScript", executable: true, runtime: "Browser/Backend" },
      python: { name: "Python", executable: true, runtime: "Backend" },
      c: { name: "C", executable: true, runtime: "Backend" },
      cpp: { name: "C++", executable: true, runtime: "Backend" },
      java: { name: "Java", executable: true, runtime: "Backend" },
      html: { name: "HTML", executable: true, runtime: "Browser" },
      css: { name: "CSS", executable: false, runtime: "Simulated" },
      typescript: { name: "TypeScript", executable: true, runtime: "Browser/Backend" },
      php: { name: "PHP", executable: true, runtime: "Backend" },
      go: { name: "Go", executable: true, runtime: "Backend" },
      rust: { name: "Rust", executable: true, runtime: "Backend" }
    };
    return languages[lang as keyof typeof languages] || { name: lang, executable: false, runtime: "Simulated" };
  };

  const runCode = async () => {
    const langInfo = getLanguageInfo(language);
    if (!language || !String(language).trim()) {
      setOutput('Error: No language selected.');
      return;
    }
    if (!code || code.trim().length === 0) {
      setOutput('Error: Code is empty. Please write some code before running.');
      return;
    }
    
    if (!langInfo.executable) {
      setOutput(`⚠️ ${langInfo.name} execution is simulated in this playground.\n\nIn a real environment, ${langInfo.name} code would be compiled and executed by the appropriate runtime.\n\nFor actual ${langInfo.name} development, use:\n• Online IDEs like Programiz (https://www.programiz.com/c-programming/online-compiler/)\n• Local development environments\n• Cloud-based development platforms`);
      return;
    }

    // Show loading state inline (separate from output to avoid stray chars)
    setStatus("Running...");
    setOutput("");

    try {
      const response = await fetch(ENDPOINTS.execute, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code,
          language,
          timeout: 10000
        })
      });

      const result = await response.json();

      if (result && result.success) {
        const stderr = stripAnsi(result.stderr || "");
        const stdout = stripAnsi(result.output || "");
        if (stderr) {
          setOutput(stderr);
          setLastError(stderr);
        } else if (stdout) {
          setOutput(stdout);
          setLastError(null);
        } else {
          setOutput('No output.');
          setLastError(null);
        }
      } else {
        const errText = stripAnsi(result?.error || result?.stderr || 'Unknown error');
        const execMs = typeof result?.executionTime === 'number' ? `${result.executionTime}ms` : 'n/a';
        setOutput(`Error: ${errText}\n\nExecution time: ${execMs}`);
        setLastError(result.error || 'Unknown error');
      }
      setStatus("");
    } catch (error) {
      // Fallback to local execution for JavaScript/HTML/TypeScript
      if (['javascript', 'html', 'typescript'].includes(language)) {
        try {
          // Capture console.log output
          const logs: string[] = [];
          const originalLog = console.log;
          console.log = (...args) => {
            logs.push(args.map(arg => String(arg)).join(' '));
          };

          // Create a safer execution environment
          const safeCode = code.replace(/eval\s*\(/g, '/* eval disabled for security */ (');
          
          // Use Function constructor instead of eval for better security
          const func = new Function(safeCode);
          func();

          // Restore console.log
          console.log = originalLog;

          setOutput(stripAnsi(logs.join('\n') || 'Code executed successfully!'));
          setLastError(null);
          setStatus("");
        } catch (localError) {
          setOutput(stripAnsi(`Error: ${localError instanceof Error ? localError.message : 'Unknown error'}\n\nNote: Backend server is not running. Using local execution fallback.`));
          setLastError(localError instanceof Error ? localError.message : 'Unknown error');
          setStatus("");
        }
      } else {
        setOutput(stripAnsi(`Error: Backend server is not running. Cannot execute ${langInfo.name} code.\n\nPlease start the backend server or use a local development environment.`));
        setLastError('Backend not available');
        setStatus("");
      }
    }
  };

  const explainError = async () => {
    if (!lastError) { toast.error('No error to explain yet. Run code to produce an error.'); return; }
    if (!language || !String(language).trim()) { setOutput('Error: No language selected.'); return; }
    if (!code || code.trim().length === 0) { setOutput('Error: Code is empty.'); return; }
    if (freeTokens <= 0 && !isPro) { setUpgradeRequired(true); return; }
    setExplaining(true);
    setStatus("Explaining error...");
    try {
      const resp = await fetch(ENDPOINTS.explain, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-access': isPro ? 'pro' : '', 'x-free-token': (!isPro && freeTokens > 0) ? 'true' : '' },
        body: JSON.stringify({ code, language, error: lastError })
      });
      const data = await resp.json();
      if (resp.status === 402) {
        setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}Upgrade required to use Explain Error. Starting from ₹299/month.`));
        setUpgradeRequired(true);
      } else {
        // consume a token on any attempt that reached the backend
        if (resp.ok) setFreeTokens(t => { const n = Math.max(0, t - 1); localStorage.setItem('ai_free_tokens', String(n)); return n; });
        if (data?.explanation) {
          setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}Explanation (Gemini):\n${data.explanation}`));
        } else if (data?.error) {
          setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}Failed to get explanation: ${data.error}`));
        } else {
          setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}No explanation returned.`));
        }
      }
    } catch (e) {
      setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}Failed to get explanation.`));
    } finally {
      setExplaining(false);
      setStatus("");
    }
  };

  const fixCode = async () => {
    if (!lastError) { toast.error('No error to fix yet. Run code and get an error first.'); return; }
    if (!language || !String(language).trim()) { setOutput('Error: No language selected.'); return; }
    if (!code || code.trim().length === 0) { setOutput('Error: Code is empty.'); return; }
    if (freeTokens <= 0 && !isPro) { setUpgradeRequired(true); return; }
    setFixing(true);
    setStatus("Proposing fix...");
    try {
      const resp = await fetch(ENDPOINTS.fix, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-access': isPro ? 'pro' : '', 'x-free-token': (!isPro && freeTokens > 0) ? 'true' : '' },
        body: JSON.stringify({ code, language, error: lastError })
      });
      const data = await resp.json();
      if (resp.status === 402) {
        setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}Upgrade required to use Fix Code. Starting from ₹299/month.`));
        setUpgradeRequired(true);
      } else {
        if (resp.ok) setFreeTokens(t => { const n = Math.max(0, t - 1); localStorage.setItem('ai_free_tokens', String(n)); return n; });
        if (data?.fixedCode) {
          setCode(data.fixedCode);
          setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}Proposed Fix applied.\n${data.explanation ? `Explanation: ${data.explanation}` : ''}`));
          setLastError(null);
        } else if (data?.error) {
          setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}Failed to propose fix: ${data.error}`));
        } else {
          setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}No fix was returned.`));
        }
      }
    } catch (e) {
      setOutput(prev => stripAnsi(`${prev ? prev + "\n\n" : ''}Failed to contact AI fix endpoint.`));
    } finally {
      setFixing(false);
      setStatus("");
    }
  };

  const resetCode = () => {
    setCode(initialCode);
    setOutput("");
    toast.info("Code reset");
  };

  // Persist code per language
  useEffect(() => {
    const storageKey = `playground_code_${language}`;
    try {
      localStorage.setItem(storageKey, code);
    } catch {}
  }, [code, language]);

  useEffect(() => {
    const storageKey = `playground_code_${language}`;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved && saved.length > 0) {
        setCode(saved);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const copyToClipboard = async (kind: "code" | "output") => {
    try {
      await navigator.clipboard.writeText(kind === "code" ? code : output);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1200);
    } catch {}
  };

  const langInfo = getLanguageInfo(language);

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="bg-card-foreground/5 px-4 py-3 flex items-center justify-between border-b border-border">
          {/* Left side - Editor info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{langInfo.name} Editor</span>
              <span className="px-2 py-1 bg-muted rounded-md text-xs text-muted-foreground">{langInfo.runtime}</span>
              {!langInfo.executable && (
                <div className="flex items-center gap-1 text-amber-600 text-xs">
                  <AlertCircle className="h-3 w-3" />
                  <span>Simulated</span>
                </div>
              )}
            </div>
            
            {/* Status indicators */}
            <div className="flex items-center gap-2">
              {!isPro && (
                <span className="text-xs text-muted-foreground">Free tokens: {freeTokens}</span>
              )}
              {isPro ? (
                <Badge className="bg-gradient-to-r from-primary to-secondary text-white text-xs">
                  <Crown className="w-3 h-3 mr-1" />
                  Pro
                </Badge>
              ) : (
                <div className="flex items-center gap-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => setShowPay(true)}
                    className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20 hover:from-primary/20 hover:to-secondary/20 text-xs px-3 py-1 h-7"
                  >
                    <Sparkles className="w-3 h-3 mr-1" />
                    Upgrade
                  </Button>
                  {upgradeRequired && (
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => setUpgradeRequired(false)}
                      className="text-xs px-3 py-1 h-7"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right side - Action buttons */}
          <div className="flex items-center gap-1">
            {/* Primary actions */}
            <Button size="sm" onClick={runCode} className="h-8 px-3">
              <Play className="h-4 w-4 mr-1" />
              {langInfo.executable ? 'Run' : 'Simulate'}
            </Button>
            
            {/* Secondary actions - grouped */}
            <div className="flex items-center gap-1 ml-2">
              <Button size="sm" variant="ghost" onClick={() => copyToClipboard("code")} title="Copy code" className="h-8 w-8 p-0">
                {copied === 'code' ? <Clipboard className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
              </Button>
              <Button size="sm" variant="ghost" onClick={resetCode} title="Reset code" className="h-8 w-8 p-0">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            {/* AI actions - only show if not Pro or has tokens */}
            {(!isPro && freeTokens > 0) || isPro ? (
              <div className="flex items-center gap-1 ml-2 border-l border-border pl-2">
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={explainError} 
                  disabled={!lastError || explaining}
                  title="Explain error"
                  className="h-8 w-8 p-0"
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={fixCode} 
                  disabled={fixing}
                  title="Fix code"
                  className="h-8 w-8 p-0"
                >
                  <Wrench className="h-4 w-4" />
                </Button>
              </div>
            ) : null}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          <Editor
            height="400px"
            language={language}
            value={code}
            onChange={(value) => setCode(value || "")}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: editorFontSize,
              lineNumbers: "on",
              readOnly,
              scrollBeyondLastLine: false,
              automaticLayout: true,
            }}
          />
          <div className="p-4 border-l border-border bg-background">
            <div className="text-sm font-medium mb-2 text-muted-foreground">
              {status ? status : (langInfo.executable ? 'Output' : 'Information')}
            </div>
            <div className="mb-2">
              <Button size="sm" variant="outline" onClick={() => copyToClipboard("output")} title="Copy output">
                {copied === 'output' ? <Clipboard className="h-4 w-4 mr-1" /> : <ClipboardCopy className="h-4 w-4 mr-1" />}
                {copied === 'output' ? 'Copied' : 'Copy Output'}
              </Button>
            </div>
            {language === 'html' ? (
              <div className="grid grid-rows-[auto,1fr] gap-2 min-h-[352px]">
                <div className="text-xs text-muted-foreground">Live Preview</div>
                <iframe title="HTML Preview" className="w-full h-full bg-white rounded-lg" sandbox="allow-scripts allow-same-origin" srcDoc={code} />
              </div>
            ) : language === 'css' ? (
              <pre className="font-code text-sm bg-code-bg p-3 rounded-lg overflow-x-auto whitespace-pre-wrap min-h-[352px] text-muted-foreground">
                CSS has no console output. Write styles on the left; in real apps these styles affect HTML.
              </pre>
            ) : (
              <pre className="font-code text-sm bg-code-bg p-3 rounded-lg overflow-x-auto whitespace-pre-wrap min-h-[352px]">
                {output}
              </pre>
            )}
          </div>
        </div>
      </Card>

      {/* Premium Upgrade Section */}
      {!isPro && (
        <Card className="bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 border-primary/20">
          <div className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white animate-float" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-1">Unlock Premium Features</h3>
                  <p className="text-sm text-muted-foreground">
                    Get unlimited AI assistance, smart code suggestions, and priority support
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-2xl font-bold gradient-text">₹299</div>
                  <div className="text-xs text-muted-foreground">starting from</div>
                </div>
                <Button 
                  onClick={() => setShowPay(true)}
                  className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Upgrade Now
                </Button>
                {upgradeRequired && (
                  <Button 
                    variant="outline"
                    onClick={() => setUpgradeRequired(false)}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      {showPay && (
        <PaymentModal 
          open={showPay} 
          onClose={() => setShowPay(false)} 
          onUnlock={() => { 
            localStorage.setItem('ai_is_pro','true'); 
            setIsPro(true); 
            setShowPay(false); 
            toast.success("Welcome to Pro! Enjoy unlimited AI assistance.");
          }} 
          selectedPlan={selectedPlan}
        />
      )}

      {!langInfo.executable && (
        <Card className="p-4 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="text-sm">
              <div className="font-medium text-amber-800 dark:text-amber-200 mb-1">
                {langInfo.name} Execution Note
              </div>
              <p className="text-amber-700 dark:text-amber-300">
                This playground simulates {langInfo.name} execution. For real {langInfo.name} development, 
                use dedicated online compilers like <a href="https://www.programiz.com/c-programming/online-compiler/" 
                target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">Programiz</a> 
                or local development environments.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default CodePlayground;
