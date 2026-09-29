import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/shadcn/ui/select";
import { useSidebar } from "@/shadcn/ui/sidebar";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function ThemeSettings() {
  const [mounted, setMounted] = useState(false);
  const { theme: nextTheme, setTheme: setNextTheme } = useTheme();
  const [currentTheme, setCurrentTheme] = useState<string>("light");
  const { state } = useSidebar();

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("theme") || nextTheme || "light";
    const normalized = saved === "dark" ? "dark" : "light";
    setCurrentTheme(normalized);
    document.documentElement.className = normalized;
  }, []);

  const toggleTheme = (selectedTheme: string) => {
    const normalized = selectedTheme === "dark" ? "dark" : "light";
    setCurrentTheme(normalized);
    document.documentElement.className = normalized;
    localStorage.setItem("theme", normalized);
    if (setNextTheme) {
      setNextTheme(normalized);
    }
  };

  if (!mounted) {
    return (
      <div className="w-full h-9 rounded-md border border-border bg-background px-3 py-2 text-xs text-muted-foreground">
        Theme
      </div>
    );
  }

  return (
    <div className="w-full">
      <Select onValueChange={toggleTheme} value={currentTheme}>
        <SelectTrigger className="w-full flex items-center justify-between text-xs h-9">
          <SelectValue placeholder="Theme" />
        </SelectTrigger>
        <SelectContent align="start">
          <SelectGroup>
            <SelectLabel className="text-xs">Theme</SelectLabel>
            <SelectItem value="light" className="text-xs">
              <span className="flex items-center gap-2">
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                Light
              </span>
            </SelectItem>
            <SelectItem value="dark" className="text-xs">
              <span className="flex items-center gap-2">
                <Moon className="h-3.5 w-3.5 text-blue-400" />
                Dark
              </span>
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
