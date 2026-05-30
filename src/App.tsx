import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider } from '@/hooks/use-auth'
import { ThemeProvider } from '@/components/theme-provider'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { PortalProtectedRoute } from '@/components/PortalProtectedRoute'

import Layout from '@/components/Layout'
import PortalLayout from '@/components/PortalLayout'
import PortalLogin from '@/pages/portal/PortalLogin'
import PortalPasswordReset from '@/pages/portal/PortalPasswordReset'
import PortalDashboard from '@/pages/portal/PortalDashboard'
import PortalServicos from '@/pages/portal/PortalServicos'
import PortalServicoDetails from '@/pages/portal/PortalServicoDetails'
import NotFound from '@/pages/NotFound'
import Login from '@/pages/Login'
import Index from '@/pages/Index'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import ClientDetail from '@/pages/ClientDetail'
import SubcadastroDetail from '@/pages/SubcadastroDetail'
import PropostasPage from '@/pages/propostas/PropostasPage'
import PropostaFormPage from '@/pages/propostas/PropostaFormPage'
import PropostaDetailsPage from '@/pages/propostas/PropostaDetailsPage'
import PropostaPrintPage from '@/pages/propostas/PropostaPrintPage'
import ContratosPage from '@/pages/contratos/ContratosPage'
import ContratoFormPage from '@/pages/contratos/ContratoFormPage'
import ContratoDetailsPage from '@/pages/contratos/ContratoDetailsPage'
import ContratoPrintPage from '@/pages/contratos/ContratoPrintPage'
import OrdensServicoPage from '@/pages/ordens-servico/OrdensServicoPage'
import OrdemServicoFormPage from '@/pages/ordens-servico/OrdemServicoFormPage'
import OrdemServicoDetailsPage from '@/pages/ordens-servico/OrdemServicoDetailsPage'
import ProjetosKanbanPage from '@/pages/projetos/ProjetosKanbanPage'
import AgendaPage from '@/pages/agenda/AgendaPage'
import FinanceiroPage from '@/pages/financeiro/FinanceiroPage'
import RelatoriosPage from '@/pages/relatorios/RelatoriosPage'
import MeuPerfilPage from '@/pages/profile/MeuPerfilPage'
import ConfiguracoesPage from '@/pages/profile/ConfiguracoesPage'

import { AdminLayout } from '@/components/AdminLayout'
import { AdminProtectedRoute } from '@/components/AdminProtectedRoute'
import AdminUsuariosPage from '@/pages/admin/AdminUsuariosPage'
import AdminPermissoesPage from '@/pages/admin/AdminPermissoesPage'
import AdminConfiguracoesPage from '@/pages/admin/AdminConfiguracoesPage'
import AdminResponsaveisPage from '@/pages/admin/AdminResponsaveisPage'
import AdminParceirosPage from '@/pages/admin/AdminParceirosPage'
import AdminPortfolioServicosPage from '@/pages/admin/AdminPortfolioServicosPage'
import AdminPortfolioServicoFormPage from '@/pages/admin/AdminPortfolioServicoFormPage'
import AdminCategoriasFinanceirasPage from '@/pages/admin/AdminCategoriasFinanceirasPage'
import AdminContasBancariasPage from '@/pages/admin/AdminContasBancariasPage'
import AdminModelosDocumentoPage from '@/pages/admin/AdminModelosDocumentoPage'
import AdminLogsPage from '@/pages/admin/AdminLogsPage'
import AdminConfiguracoesPrecificacaoPage from '@/pages/admin/precificacao/AdminConfiguracoesPrecificacaoPage'

const App = () => (
  <BrowserRouter future={{ v7_startTransition: false, v7_relativeSplatPath: false }}>
    <AuthProvider>
      <ThemeProvider defaultTheme="system" storageKey="app-ui-theme">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route path="/portal/login" element={<PortalLogin />} />
            <Route path="/portal/recuperar-senha" element={<PortalPasswordReset />} />

            <Route element={<PortalProtectedRoute />}>
              <Route element={<PortalLayout />}>
                <Route path="/portal" element={<Navigate to="/portal/dashboard" replace />} />
                <Route path="/portal/dashboard" element={<PortalDashboard />} />
                <Route path="/portal/servicos" element={<PortalServicos />} />
                <Route path="/portal/servicos/:id" element={<PortalServicoDetails />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/propostas/:id/imprimir" element={<PropostaPrintPage />} />
              <Route path="/contratos/:id/imprimir" element={<ContratoPrintPage />} />
              <Route element={<Layout />}>
                <Route path="/" element={<Navigate to="/clientes" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/clientes" element={<Index />} />
                <Route path="/clientes/:id" element={<ClientDetail />} />
                <Route path="/clientes/:id/subcadastros/:subId" element={<SubcadastroDetail />} />

                <Route path="/agenda" element={<AgendaPage />} />

                <Route path="/propostas" element={<PropostasPage />} />
                <Route path="/propostas/nova" element={<PropostaFormPage />} />
                <Route path="/propostas/:id" element={<PropostaDetailsPage />} />
                <Route path="/propostas/:id/editar" element={<PropostaFormPage />} />

                <Route path="/contratos" element={<ContratosPage />} />
                <Route path="/contratos/novo" element={<ContratoFormPage />} />
                <Route path="/contratos/:id" element={<ContratoDetailsPage />} />
                <Route path="/contratos/:id/editar" element={<ContratoFormPage />} />

                <Route path="/ordens-servico" element={<OrdensServicoPage />} />
                <Route path="/ordens-servico/nova" element={<OrdemServicoFormPage />} />
                <Route path="/ordens-servico/:id" element={<OrdemServicoDetailsPage />} />
                <Route path="/ordens-servico/:id/editar" element={<OrdemServicoFormPage />} />

                <Route path="/kanban" element={<ProjetosKanbanPage />} />

                <Route path="/financeiro" element={<FinanceiroPage />} />
                <Route path="/relatorios" element={<RelatoriosPage />} />

                <Route path="/perfil" element={<MeuPerfilPage />} />
                <Route path="/configuracoes-usuario" element={<ConfiguracoesPage />} />
              </Route>

              <Route element={<AdminProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route path="/admin" element={<Navigate to="/admin/usuarios" replace />} />
                  <Route path="/admin/usuarios" element={<AdminUsuariosPage />} />
                  <Route path="/admin/permissoes" element={<AdminPermissoesPage />} />
                  <Route path="/admin/configuracoes" element={<AdminConfiguracoesPage />} />
                  <Route path="/admin/responsaveis" element={<AdminResponsaveisPage />} />
                  <Route path="/admin/parceiros" element={<AdminParceirosPage />} />
                  <Route
                    path="/admin/portfolio-servicos"
                    element={<AdminPortfolioServicosPage />}
                  />
                  <Route
                    path="/admin/portfolio-servicos/criar"
                    element={<AdminPortfolioServicoFormPage />}
                  />
                  <Route
                    path="/admin/portfolio-servicos/editar/:id"
                    element={<AdminPortfolioServicoFormPage />}
                  />
                  <Route
                    path="/admin/categorias-financeiras"
                    element={<AdminCategoriasFinanceirasPage />}
                  />
                  <Route path="/admin/contas-bancarias" element={<AdminContasBancariasPage />} />
                  <Route path="/admin/modelos-documento" element={<AdminModelosDocumentoPage />} />
                  <Route
                    path="/admin/configuracoes-precificacao"
                    element={<AdminConfiguracoesPrecificacaoPage />}
                  />
                  <Route path="/admin/logs" element={<AdminLogsPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </ThemeProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
