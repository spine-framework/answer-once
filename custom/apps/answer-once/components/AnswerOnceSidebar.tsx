
import * as React from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useAppPath } from "@core/hooks/useAppPath"
import { useAuth } from "@core/contexts/AuthContext"
import { apiFetch } from "@core/lib/api"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@core/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@core/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@core/components/ui/dialog"
import { Button } from "@core/components/ui/button"
import { Input } from "@core/components/ui/input"
import { useBranding } from "@core/hooks/useBranding"
import {
  LayoutDashboard,
  Ticket,
  BookOpen,
  Users,
  Building2,
  BarChart3,
  Compass,
  MoreVertical,
  Settings,
  LogOut,
} from "lucide-react"
import type { AOModule } from "../src/types/module"

interface AnswerOnceSidebarProps extends React.ComponentProps<typeof Sidebar> {
  /** Installed AO modules discovered by import.meta.glob in index.tsx. */
  modules?: AOModule[]
}

export function AnswerOnceSidebar({ modules, ...props }: AnswerOnceSidebarProps) {
  const appPath = useAppPath()
  const location = useLocation()
  const navigate = useNavigate()
  const branding = useBranding()
  const { user, logout, refreshUser } = useAuth()
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const [fullName, setFullName] = React.useState('')
  const [saving, setSaving] = React.useState(false)
  const [settingsError, setSettingsError] = React.useState<string | null>(null)

  const openSettings = () => {
    setFullName(user?.full_name || '')
    setSettingsError(null)
    setSettingsOpen(true)
  }

  const saveSettings = async () => {
    if (!user?.id) return
    setSaving(true)
    setSettingsError(null)
    try {
      const res = await apiFetch(`/api/admin-data?entity=people&id=${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName.trim() || user.full_name }),
      })
      const json = await res.json()
      if (!res.ok || json.error) throw new Error(json.error || `HTTP ${res.status}`)
      await refreshUser?.()
      setSettingsOpen(false)
    } catch (e: any) {
      setSettingsError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const roles = user?.roles || []
  const isCompany = roles.includes("support") || roles.includes("support_admin") || roles.includes("system_admin")
  const isAdmin = roles.includes("support_admin") || roles.includes("system_admin")

  const customerNav = [
    { title: "Dashboard", url: appPath("/dashboard"), icon: LayoutDashboard },
    { title: "Tickets", url: appPath("/tickets"), icon: Ticket },
    { title: "Knowledgebase", url: appPath("/kb"), icon: BookOpen },
    { title: "Team", url: appPath("/team"), icon: Users },
  ]

  const companyNav = [
    { title: "Dashboard", url: appPath("/company/dashboard"), icon: LayoutDashboard },
    { title: "Tickets", url: appPath("/company/tickets"), icon: Ticket },
    { title: "Knowledgebase", url: appPath("/company/kb"), icon: BookOpen },
    { title: "Accounts", url: appPath("/company/accounts"), icon: Building2 },
    { title: "Team", url: appPath("/company/team"), icon: Users },
    ...(isAdmin ? [{ title: "Directives", url: appPath("/company/directives"), icon: Compass }] : []),
    { title: "Reporting", url: appPath("/company/reporting"), icon: BarChart3 },
  ]

  const navItems = isCompany ? companyNav : customerNav

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={() => navigate(appPath("/"))}>
              <a href={appPath("/")}>
                <img src={branding.logo_url} alt={branding.app_name} className="h-14 w-auto" />
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{isCompany ? "Support" : "Customer"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location.pathname === item.url || location.pathname.startsWith(item.url + '/')}>
                    <a href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Module nav sections — each installed ao-* module may contribute a
            sidebar group (e.g. Community's live channel list). */}
        {(modules ?? [])
          .filter((m) => m.navSection && (!m.requiresRoles || roles.some((r) => m.requiresRoles!.includes(r))))
          .map((m) => {
            const nav = m.navSection!
            const Icon = nav.icon
            if (nav.path) {
              const url = appPath(`/${nav.path}`)
              const active = location.pathname === url || location.pathname.startsWith(url + '/')
              return (
                <SidebarGroup key={m.slug}>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                      >
                        <a href={url}>
                          <Icon className="h-4 w-4" />
                          <span>{nav.group}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroup>
              )
            }
            const NavComponent = nav.Component!
            return (
              <SidebarGroup key={m.slug}>
                <SidebarGroupLabel>
                  <Icon className="h-4 w-4 mr-1.5 inline-block" />
                  {nav.group}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <NavComponent />
                </SidebarGroupContent>
              </SidebarGroup>
            )
          })}
      </SidebarContent>

      <SidebarFooter className="p-2">
        <div className="flex items-center gap-1 rounded-md px-1 py-1">
          <span className="flex-1 truncate text-xs text-muted-foreground" title={user?.email || ''}>
            {user?.email || 'Not signed in'}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" aria-label="User menu">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="w-48">
              <DropdownMenuItem onSelect={openSettings}>
                <Settings className="mr-2 h-4 w-4" /> User settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onSelect={async () => { await logout(); navigate('/login') }}
              >
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </SidebarFooter>

      <SidebarRail />

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>User settings</DialogTitle>
            <DialogDescription>Your profile details for this workspace.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-1.5">
              <label htmlFor="ao-settings-name" className="text-xs font-medium text-muted-foreground">Full name</label>
              <Input
                id="ao-settings-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="grid gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">Email</label>
              <p className="text-sm">{user?.email || '—'}</p>
            </div>
            <div className="grid gap-1.5">
              <label className="text-xs font-medium text-muted-foreground">Roles</label>
              <p className="text-sm">{user?.roles?.join(', ') || '—'}</p>
            </div>
            {settingsError && <p className="text-sm text-destructive">{settingsError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSettingsOpen(false)} disabled={saving}>Cancel</Button>
            <Button onClick={saveSettings} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Sidebar>
  )
}
