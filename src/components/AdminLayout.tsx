import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader as ShadcnSidebarHeader,
} from '@/components/ui/sidebar'
import {
  Users,
  Shield,
  Settings,
  Building2,
  HardHat,
  Briefcase,
  Layers,
  Banknote,
  Landmark,
  FileSignature,
  ScrollText,
  ArrowLeft,
  UserCircle,
  Calculator,
} from 'lucide-react'

export function AdminLayout() {
  const { user, signOut } = useAuth()
  const location = useLocation()

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50 dark:bg-background">
        <Sidebar className="border-r border-border bg-slate-900 text-slate-100">
          <ShadcnSidebarHeader className="p-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Settings className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-bold tracking-tight text-[#091712]">Administração</h2>
            </div>
          </ShadcnSidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu className="opacity-[1] text-[#000000]">
                  {user?.cargo === 'administrador' && (
                    <>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          isActive={location.pathname.startsWith('/admin/usuarios')}
                          className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                        >
                          <Link to="/admin/usuarios">
                            <Users />
                            <span>Usuários</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          isActive={location.pathname.startsWith('/admin/permissoes')}
                          className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                        >
                          <Link to="/admin/permissoes">
                            <Shield />
                            <span>Permissões</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </>
                  )}
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith('/admin/configuracoes')}
                      className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                    >
                      <Link to="/admin/configuracoes">
                        <Building2 />
                        <span>Configurações Gerais</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith('/admin/responsaveis')}
                      className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                    >
                      <Link to="/admin/responsaveis">
                        <HardHat />
                        <span>Responsáveis Técnicos</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith('/admin/parceiros')}
                      className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                    >
                      <Link to="/admin/parceiros">
                        <Briefcase />
                        <span>Parceiros</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {(user?.cargo === 'administrador' || user?.cargo === 'gerente_projeto') && (
                    <SidebarMenuItem>
                      <SidebarMenuButton
                        asChild
                        isActive={location.pathname.startsWith('/admin/portfolio-servicos')}
                        className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                      >
                        <Link to="/admin/portfolio-servicos">
                          <Layers />
                          <span>Portfólio de Serviços</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith('/admin/categorias-financeiras')}
                      className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                    >
                      <Link to="/admin/categorias-financeiras">
                        <Banknote />
                        <span>Categorias Financeiras</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith('/admin/contas-bancarias')}
                      className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                    >
                      <Link to="/admin/contas-bancarias">
                        <Landmark />
                        <span>Contas Bancárias</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith('/admin/modelos-documento')}
                      className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                    >
                      <Link to="/admin/modelos-documento">
                        <FileSignature />
                        <span>Modelos de Documentos</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith('/admin/configuracoes-precificacao')}
                      className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                    >
                      <Link to="/admin/configuracoes-precificacao">
                        <Calculator />
                        <span>Precificação</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith('/admin/logs')}
                      className="hover:bg-slate-800 hover:text-white data-[active=true]:bg-emerald-600 data-[active=true]:text-white"
                    >
                      <Link to="/admin/logs">
                        <ScrollText />
                        <span>Logs de Sistema</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <div className="mt-auto p-4 border-t border-slate-800">
              <Link
                to="/dashboard"
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar ao Aplicativo
              </Link>
            </div>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-background">
          <header className="h-16 border-b bg-card flex items-center justify-between px-4 sm:px-6 sticky top-0 z-10 shadow-sm">
            <div className="font-semibold text-lg text-slate-700 dark:text-slate-200">
              Painel de Controle Administrativo
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">{user?.name}</span>
              <Button variant="ghost" size="icon" className="rounded-full">
                <UserCircle className="h-6 w-6 text-slate-600" />
              </Button>
            </div>
          </header>
          <div className="flex-1 overflow-auto p-4 sm:p-6 animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}
