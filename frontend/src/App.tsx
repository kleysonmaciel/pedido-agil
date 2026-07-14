import {
  Banknote,
  BarChart3,
  Boxes,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  Coffee,
  LayoutDashboard,
  PackagePlus,
  PanelLeftClose,
  Plus,
  Settings,
  Tags,
  Truck,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

type View = 'board' | 'orders' | 'products' | 'categories' | 'cashier' | 'reports' | 'settings'
type Status = 'new' | 'preparing' | 'ready' | 'delivering'

type Order = {
  id: string
  customer: string
  channel: string
  status: Status
  elapsed: string
  total: number
  items: string[]
  note?: string
}

const initialOrders: Order[] = [
  {
    id: 'PA-001',
    customer: 'Mesa 04',
    channel: 'Salão',
    status: 'new',
    elapsed: '03 min',
    total: 62.8,
    items: ['2x Smash Clássico', '2x Refrigerante lata'],
  },
  {
    id: 'PA-002',
    customer: 'Ana Delivery',
    channel: 'Delivery',
    status: 'preparing',
    elapsed: '11 min',
    total: 24.9,
    items: ['1x Smash Clássico'],
    note: 'Sem cebola',
  },
  {
    id: 'PA-003',
    customer: 'Balcão',
    channel: 'Retirada',
    status: 'ready',
    elapsed: '17 min',
    total: 39.8,
    items: ['1x X-Salada', '1x Batata Crocante'],
  },
  {
    id: 'PA-004',
    customer: 'Carlos',
    channel: 'Entrega',
    status: 'delivering',
    elapsed: '25 min',
    total: 58.4,
    items: ['2x Combo da Casa'],
  },
]

const columns: Array<{ id: Status; title: string; icon: typeof Clock3; hint: string }> = [
  { id: 'new', title: 'Novos', icon: ClipboardList, hint: 'Entrada' },
  { id: 'preparing', title: 'Preparo', icon: Clock3, hint: 'Cozinha' },
  { id: 'ready', title: 'Prontos', icon: CheckCircle2, hint: 'Chamar cliente' },
  { id: 'delivering', title: 'Entrega', icon: Truck, hint: 'Rota' },
]

const navigation: Array<{ id: View; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'board', label: 'Quadro', icon: LayoutDashboard },
  { id: 'orders', label: 'Pedidos', icon: ClipboardList },
  { id: 'products', label: 'Produtos', icon: Boxes },
  { id: 'categories', label: 'Categorias', icon: Tags },
  { id: 'cashier', label: 'Caixa', icon: Banknote },
  { id: 'reports', label: 'Relatórios', icon: BarChart3 },
  { id: 'settings', label: 'Configurações', icon: Settings },
]

const products = [
  { name: 'Smash Clássico', category: 'Burgers', price: 24.9, active: true },
  { name: 'Batata Crocante', category: 'Acompanhamentos', price: 14.9, active: true },
  { name: 'Refrigerante Lata', category: 'Bebidas', price: 6.5, active: true },
]

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function App() {
  const [activeView, setActiveView] = useState<View>('board')
  const [compact, setCompact] = useState(false)
  const [orders, setOrders] = useState(initialOrders)

  const totalOpen = orders.length
  const totalRevenue = useMemo(() => orders.reduce((sum, order) => sum + order.total, 0), [])

  return (
    <main className={compact ? 'app compact' : 'app'}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Coffee size={22} />
          </div>
          <div>
            <strong className="brand-name">Pedido<span>Ágil</span></strong>
            <span>Operação rápida</span>
          </div>
        </div>

        <nav className="nav">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <button
                className={activeView === item.id ? 'nav-button active' : 'nav-button'}
                key={item.id}
                onClick={() => setActiveView(item.id)}
                title={item.label}
                type="button"
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Hoje, operação em tempo real</p>
            <h1>{activeView === 'board' ? 'Quadro de pedidos' : navigation.find((item) => item.id === activeView)?.label}</h1>
          </div>
          <div className="actions">
            <button className="icon-button" onClick={() => setCompact((value) => !value)} title="Alternar modo compacto" type="button">
              <PanelLeftClose size={18} />
            </button>
            <button className="primary-button" type="button">
              <Plus size={18} />
              Novo pedido
            </button>
          </div>
        </header>

        <section className="metrics" aria-label="Indicadores">
          <article>
            <span>Pedidos abertos</span>
            <strong>{totalOpen}</strong>
          </article>
          <article>
            <span>Ticket médio</span>
            <strong>{currency.format(totalRevenue / totalOpen)}</strong>
          </article>
          <article>
            <span>Vendas em tela</span>
            <strong>{currency.format(totalRevenue)}</strong>
          </article>
          <article>
            <span>Tempo alvo</span>
            <strong>18 min</strong>
          </article>
        </section>

        {activeView === 'board' ? <OrderBoard orders={orders} onOrdersChange={setOrders} /> : <ModuleView view={activeView} />}
      </section>
    </main>
  )
}

function OrderBoard({ orders, onOrdersChange }: { orders: Order[]; onOrdersChange: (orders: Order[]) => void }) {
  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<Status | null>(null)
  const [glow, setGlow] = useState<{ status: Status; sequence: number } | null>(null)
  const glowTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (glowTimer.current) window.clearTimeout(glowTimer.current)
  }, [])

  function moveOrder(orderId: string, status: Status) {
    const order = orders.find((item) => item.id === orderId)

    if (!order || order.status === status) return

    onOrdersChange(orders.map((item) => (item.id === orderId ? { ...item, status } : item)))
    setGlow({ status, sequence: Date.now() })
    setDropTarget(null)
    if (glowTimer.current) window.clearTimeout(glowTimer.current)
    glowTimer.current = window.setTimeout(() => setGlow(null), 2300)
  }

  function advanceOrder(order: Order) {
    const currentIndex = columns.findIndex((column) => column.id === order.status)
    const nextStatus = columns[currentIndex + 1]?.id

    if (nextStatus) moveOrder(order.id, nextStatus)
  }

  return (
    <section className="order-board" aria-label="Quadro de pedidos">
      {columns.map((column) => {
        const Icon = column.icon
        const columnOrders = orders.filter((order) => order.status === column.id)
        const isGlowing = glow?.status === column.id
        return (
          <article
            className={`lane lane-${column.id}${isGlowing ? ' lane-glowing' : ''}${dropTarget === column.id ? ' lane-drop-target' : ''}`}
            key={`${column.id}-${isGlowing ? glow.sequence : 'idle'}`}
            onDragEnter={() => setDropTarget(column.id)}
            onDragOver={(event) => {
              event.preventDefault()
              event.dataTransfer.dropEffect = 'move'
            }}
            onDrop={(event) => {
              event.preventDefault()
              const orderId = event.dataTransfer.getData('text/order-id') || draggedOrderId
              if (orderId) moveOrder(orderId, column.id)
              setDraggedOrderId(null)
            }}
          >
            <header>
              <div>
                <Icon size={18} />
                <strong>{column.title}</strong>
              </div>
              <span>{columnOrders.length}</span>
            </header>
            <p>{column.hint}</p>
            <div className="order-stack">
              {columnOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  canAdvance={order.status !== columns.at(-1)?.id}
                  onAdvance={() => advanceOrder(order)}
                  onDragEnd={() => {
                    setDraggedOrderId(null)
                    setDropTarget(null)
                  }}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'move'
                    event.dataTransfer.setData('text/order-id', order.id)
                    setDraggedOrderId(order.id)
                  }}
                />
              ))}
            </div>
          </article>
        )
      })}
    </section>
  )
}

function OrderCard({
  order,
  canAdvance,
  onAdvance,
  onDragEnd,
  onDragStart,
}: {
  order: Order
  canAdvance: boolean
  onAdvance: () => void
  onDragEnd: () => void
  onDragStart: (event: React.DragEvent<HTMLElement>) => void
}) {
  return (
    <article className="order-card" draggable onDragEnd={onDragEnd} onDragStart={onDragStart}>
      <header>
        <div>
          <strong>{order.id}</strong>
          <span>{order.customer}</span>
        </div>
        <time>{order.elapsed}</time>
      </header>
      <ul>
        {order.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {order.note ? <p className="note">{order.note}</p> : null}
      <footer>
        <span>{order.channel}</span>
        <div>
          <strong>{currency.format(order.total)}</strong>
          {canAdvance ? (
            <button aria-label={`Avançar ${order.id} para a próxima etapa`} className="advance-button" onClick={onAdvance} title="Avançar etapa" type="button">
              <ChevronRight size={17} />
            </button>
          ) : null}
        </div>
      </footer>
    </article>
  )
}

function ModuleView({ view }: { view: View }) {
  if (view === 'board') {
    return null
  }

  if (view === 'products') {
    return (
      <section className="module-grid">
        {products.map((product) => (
          <article className="module-card" key={product.name}>
            <PackagePlus size={20} />
            <div>
              <strong>{product.name}</strong>
              <span>{product.category}</span>
            </div>
            <b>{currency.format(product.price)}</b>
          </article>
        ))}
      </section>
    )
  }

  const copy: Record<Exclude<View, 'board' | 'products'>, { title: string; body: string; icon: typeof Settings }> = {
    orders: {
      title: 'Pedidos',
      body: 'Histórico e criação de pedidos ficam aqui, reaproveitando o fluxo rápido do Quadro.',
      icon: ClipboardList,
    },
    categories: {
      title: 'Categorias',
      body: 'Organize produtos por cores e grupos para acelerar a montagem do pedido.',
      icon: Tags,
    },
    cashier: {
      title: 'Caixa',
      body: 'Recebimentos em dinheiro, PIX, crédito e débito com fechamento simples.',
      icon: Banknote,
    },
    reports: {
      title: 'Relatórios',
      body: 'Resumo diário, vendas por período e itens mais vendidos para decisão rápida.',
      icon: BarChart3,
    },
    settings: {
      title: 'Configurações',
      body: 'Dados da empresa, modos de atendimento e preferências operacionais.',
      icon: Settings,
    },
  }

  const content = copy[view]
  const Icon = content.icon

  return (
    <section className="empty-module">
      <Icon size={28} />
      <h2>{content.title}</h2>
      <p>{content.body}</p>
    </section>
  )
}

export default App
