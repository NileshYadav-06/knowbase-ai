"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ConversationList } from "@/components/chat/ConversationList";
import { Icon } from "@/components/ui/Icon";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/documents", label: "Documents", icon: "file" },
  { href: "/chat", label: "New chat", icon: "chat" },
  { href: "/settings", label: "Settings", icon: "settings" },
];

// Only added to the menu of an admin
const adminLink = { href: "/admin", label: "Admin", icon: "shield" };

// The menu itself. The desktop sidebar and the mobile drawer both show this,
// so there is only one menu to maintain.
// onNavigate lets the drawer close itself after a link is clicked.
export function SidebarContent({ onNavigate }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const showToast = useToast();
  const visibleLinks = user.role === "ADMIN" ? [...links, adminLink] : links;

  async function handleLogout() {
    try {
      await logout();
      showToast("You are logged out");
    } catch (error) {
      showToast(error.message, "error");
    }
  }

  return (
    <>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-1">
          {visibleLinks.map((link) => {
            // /documents/123 also belongs to "Documents". But /chat/123 is an
            // old chat and not "New chat".
            const isCurrent =
              pathname === link.href || (link.href !== "/chat" && pathname.startsWith(`${link.href}/`));
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={onNavigate}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`flex h-11 items-center gap-3 rounded-sm px-3 text-sm font-medium transition-colors ${
                    isCurrent ? "bg-primary-soft text-primary-hover" : "hover:bg-background"
                  }`}
                >
                  <Icon name={link.icon} />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <ConversationList onNavigate={onNavigate} />
      </nav>

      <div className="border-t border-border p-3">
        {/* "truncate" cuts very long names and emails with "…" */}
        <div className="px-3 py-2 text-sm">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-muted" title={user.email}>
            {user.email}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-11 flex-1 items-center gap-3 rounded-sm px-3 text-sm font-medium transition-colors hover:bg-background"
          >
            <Icon name="logout" />
            Log out
          </button>
          <ThemeToggle />
        </div>
      </div>
    </>
  );
}
