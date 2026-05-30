import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { Bell, LogOut, LayoutDashboard, Briefcase } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'
import { getPortalNotifications, markNotificationRead } from '@/services/cliente-portal'
import { useRealtime } from '@/hooks/use-realtime'

export default function PortalLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [notifications, setNotifications] = useState<any[]>([])
  const unreadCount = notifications.filter((n) => !n.lida).length

  const loadNotifications = async () => {
    try {
      const data = await getPortalNotifications()
      setNotifications(data.items)
    } catch (err) {
      console.error('Error loading notifications', err)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  useRealtime('notificacoes_cliente', () => {
    loadNotifications()
  })

  const handleSignOut = () => {
    signOut()
    navigate('/portal/login')
  }

  const handleRead = async (id: string) => {
    await markNotificationRead(id)
    loadNotifications()
  }

  const navItems = [
    { name: 'Dashboard', href: '/portal/dashboard', icon: LayoutDashboard },
    { name: 'Meus Serviços', href: '/portal/servicos', icon: Briefcase },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-900">
      <nav className="bg-white dark:bg-zinc-950 border-b border-gray-200 dark:border-zinc-800 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-xl mr-2">
                  P
                </div>
                <span className="text-xl font-bold text-gray-900 dark:text-white hidden sm:block">
                  Portal do Cliente
                </span>
              </div>
              <div className="ml-4 sm:ml-8 flex space-x-4 sm:space-x-8">
                {navItems.map((item) => {
                  const isActive = location.pathname.startsWith(item.href)
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      className={cn(
                        'inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium',
                        isActive
                          ? 'border-primary text-gray-900 dark:text-white'
                          : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400',
                      )}
                    >
                      <item.icon className="w-4 h-4 mr-2" />
                      {item.name}
                    </Link>
                  )
                })}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80">
                  <DropdownMenuLabel>Notificações</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-500">Nenhuma notificação</div>
                  ) : (
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map((n) => (
                        <DropdownMenuItem
                          key={n.id}
                          className={cn(
                            'flex flex-col items-start p-3 cursor-pointer',
                            !n.lida && 'bg-muted/50 font-medium',
                          )}
                          onClick={() => handleRead(n.id)}
                        >
                          <div className="text-sm">{n.titulo}</div>
                          <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {n.mensagem}
                          </div>
                        </DropdownMenuItem>
                      ))}
                    </div>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.email}`}
                      />
                      <AvatarFallback>CL</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.email}</p>
                      <p className="text-xs leading-none text-muted-foreground">Cliente</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-red-600 cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Sair</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-4 sm:px-0 animate-fade-in-up">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
