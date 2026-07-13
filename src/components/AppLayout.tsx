import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { SidebarProvider, Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail, SidebarSeparator, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Code, Home, BookOpen, Terminal, Settings as SettingsIcon, Mail, CreditCard, LogIn, LogOut, User, Crown } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";

const AppLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useI18n();
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [isPro, setIsPro] = useState<boolean>(() => localStorage.getItem('ai_is_pro') === 'true');

  const isActive = (path: string) => location.pathname === path;

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsPro(false);
    localStorage.removeItem('ai_is_pro');
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas" className="border-r">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 py-1">
            <Code className="h-5 w-5 text-primary" />
            <span className="font-semibold">{t("app_name")}</span>
          </div>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Main</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <Link to="/">
                    <SidebarMenuButton isActive={isActive("/")}>{<Home className="mr-2" />}<span>{t("nav_home")}</span></SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Link to="/courses">
                    <SidebarMenuButton isActive={isActive("/courses")}>{<BookOpen className="mr-2" />}<span>{t("nav_courses")}</span></SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Link to="/playground">
                    <SidebarMenuButton isActive={isActive("/playground")}>{<Terminal className="mr-2" />}<span>{t("nav_playground")}</span></SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Link to="/profile">
                    <SidebarMenuButton isActive={isActive("/profile")}>{<User className="mr-2" />}<span>Profile</span></SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Account</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {user ? (
                  <>
                    <SidebarMenuItem>
                      <div className="flex items-center gap-2 px-2 py-1">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground truncate">
                          {user.email}
                        </span>
                        {isPro && (
                          <Badge className="bg-gradient-to-r from-primary to-secondary text-white text-xs">
                            <Crown className="w-3 h-3 mr-1" />
                            Pro
                          </Badge>
                        )}
                      </div>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={handleLogout}
                        className="w-full justify-start"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </SidebarMenuItem>
                  </>
                ) : (
                  <>
                    <SidebarMenuItem>
                      <Link to="/auth">
                        <SidebarMenuButton>
                          <LogIn className="mr-2" />
                          <span>Login / Register</span>
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                  </>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>Preferences</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <Link to="/settings">
                    <SidebarMenuButton isActive={isActive("/settings")}>{<SettingsIcon className="mr-2" />}<span>{t("nav_settings")}</span></SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Link to="/contact">
                    <SidebarMenuButton isActive={isActive("/contact")}>{<Mail className="mr-2" />}<span>{t("nav_contact")}</span></SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <Link to="/pricing">
                    <SidebarMenuButton isActive={isActive("/pricing")}>{<CreditCard className="mr-2" />}<span>Upgrade</span></SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="text-xs text-muted-foreground">
          <div className="px-2">© {new Date().getFullYear()} CodeByte</div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <div className="flex items-center gap-2 px-4 pt-2">
          <SidebarTrigger />
        </div>
        <div className="animate-fade-in">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AppLayout;

