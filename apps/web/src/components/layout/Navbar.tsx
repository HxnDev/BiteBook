import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Moon, Heart, Sun, BookOpen, House } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";

export function Navbar() {
  const { pathname, search } = useLocation();
  const favorites = new URLSearchParams(search).has("favorites");
  const links = [
    { to: "/", label: "Home", Icon: House, active: pathname === "/" },
    {
      to: "/recipes",
      label: "My Recipes",
      Icon: BookOpen,
      active: pathname.startsWith("/recipes") && !favorites,
    },
    {
      to: "/recipes?favorites",
      label: "Favorites",
      Icon: Heart,
      active: favorites,
    },
  ];
  const { theme, toggle } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center border-b bg-background/95 backdrop-blur"
    >
      <nav
        className={cn(
          "container flex items-center justify-between gap-1 px-2 sm:px-6",
          scrolled && "bg-background",
        )}
      >
        <Link
          to="/"
          className="flex items-center font-display text-xl sm:text-2xl md:text-4xl"
        >
          BiteBook
          <svg
            aria-hidden="true"
            viewBox="0 0 32 44"
            className="ml-1 w-4 sm:w-6 rotate-[24deg] fill-none stroke-primary md:w-8"
            strokeWidth="5"
            strokeLinecap="round"
          >
            <path d="M6 4v11q0 8 10 8t10-8V4M16 4v36" />
          </svg>
        </Link>
        <div className="flex gap-1 md:gap-6">
          {links.map(({ to, label, Icon, active }) => (
            <Link
              key={to}
              to={to}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 border-b-4 px-2 py-5 font-bold hover:text-primary",
                active ? "border-primary" : "border-transparent",
              )}
            >
              <Icon size={20} />
              <span className="hidden md:inline">{label}</span>
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {theme === "dark" ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </button>
          <span
            className="hidden size-9 place-items-center rounded-full sm:grid border border-border text-xs text-muted-foreground"
            aria-label="Signed in as HS"
          >
            HS
          </span>
        </div>
      </nav>
    </motion.header>
  );
}
