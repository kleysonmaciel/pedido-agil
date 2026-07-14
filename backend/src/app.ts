import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import Fastify from 'fastify'
import { ZodError, z } from 'zod'

type OrderStatus = 'new' | 'preparing' | 'ready' | 'delivering' | 'finished' | 'canceled'
type OrderType = 'counter' | 'table' | 'delivery'
type PaymentMethod = 'cash' | 'pix' | 'credit' | 'debit'

type Category = {
  id: string
  name: string
  color: string
}

type Product = {
  id: string
  name: string
  description: string
  categoryId: string
  price: number
  active: boolean
}

type OrderItem = {
  productId: string
  name: string
  quantity: number
  unitPrice: number
  total: number
}

type Order = {
  id: string
  code: string
  customerName: string
  type: OrderType
  table?: string
  status: OrderStatus
  notes?: string
  items: OrderItem[]
  subtotal: number
  total: number
  createdAt: string
  finishedAt?: string
}

type Payment = {
  id: string
  orderId: string
  method: PaymentMethod
  amount: number
  createdAt: string
}

type User = {
  id: string
  name: string
  email: string
  role: string
}

const categories: Category[] = [
  { id: 'cat-burgers', name: 'Burgers', color: '#DC181A' },
  { id: 'cat-sides', name: 'Acompanhamentos', color: '#EBA21C' },
  { id: 'cat-drinks', name: 'Bebidas', color: '#23B151' },
]

const products: Product[] = [
  {
    id: 'prod-smash',
    name: 'Smash Clássico',
    description: 'Pão brioche, carne 120g, queijo e molho da casa',
    categoryId: 'cat-burgers',
    price: 24.9,
    active: true,
  },
  {
    id: 'prod-fries',
    name: 'Batata Crocante',
    description: 'Porção média com sal de páprica',
    categoryId: 'cat-sides',
    price: 14.9,
    active: true,
  },
  {
    id: 'prod-soda',
    name: 'Refrigerante Lata',
    description: '350ml',
    categoryId: 'cat-drinks',
    price: 6.5,
    active: true,
  },
]

const orders: Order[] = [
  {
    id: 'ord-001',
    code: 'PA-001',
    customerName: 'Mesa 04',
    type: 'table',
    table: '04',
    status: 'new',
    items: [
      { productId: 'prod-smash', name: 'Smash Clássico', quantity: 2, unitPrice: 24.9, total: 49.8 },
      { productId: 'prod-soda', name: 'Refrigerante Lata', quantity: 2, unitPrice: 6.5, total: 13 },
    ],
    subtotal: 62.8,
    total: 62.8,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ord-002',
    code: 'PA-002',
    customerName: 'Ana Delivery',
    type: 'delivery',
    status: 'preparing',
    notes: 'Sem cebola',
    items: [{ productId: 'prod-smash', name: 'Smash Clássico', quantity: 1, unitPrice: 24.9, total: 24.9 }],
    subtotal: 24.9,
    total: 24.9,
    createdAt: new Date().toISOString(),
  },
]

const payments: Payment[] = []
const users: User[] = [{ id: 'usr-admin', name: 'Administrador', email: 'admin@pedidoagil.local', role: 'admin' }]

let companySettings = {
  id: 'company',
  name: 'PedidoAgil',
  phone: '',
  document: '',
  address: '',
  serviceMode: 'counter_table_delivery',
}

const idParamSchema = z.object({ id: z.string().min(1) })
const authSchema = z.object({ email: z.string().email(), password: z.string().min(4) })
const userSchema = z.object({ name: z.string().min(2), email: z.string().email(), role: z.string().default('operator') })
const categorySchema = z.object({ name: z.string().min(2), color: z.string().min(4).default('#30516E') })
const productSchema = z.object({
  name: z.string().min(2),
  description: z.string().default(''),
  categoryId: z.string().min(1),
  price: z.coerce.number().positive(),
  active: z.boolean().default(true),
})
const orderSchema = z.object({
  customerName: z.string().min(2),
  type: z.enum(['counter', 'table', 'delivery']),
  table: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.coerce.number().int().positive() })).min(1),
})
const statusSchema = z.object({ status: z.enum(['new', 'preparing', 'ready', 'delivering', 'finished', 'canceled']) })
const paymentSchema = z.object({
  orderId: z.string().min(1),
  method: z.enum(['cash', 'pix', 'credit', 'debit']),
  amount: z.coerce.number().positive(),
})
const settingsSchema = z.object({
  name: z.string().min(2),
  phone: z.string().default(''),
  document: z.string().default(''),
  address: z.string().default(''),
  serviceMode: z.string().default('counter_table_delivery'),
})

const makeId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
const money = (value: number) => Math.round(value * 100) / 100
const paramsId = (params: unknown) => idParamSchema.parse(params).id

export async function buildApp() {
  const app = Fastify({ logger: true })

  await app.register(cors, { origin: true })
  await app.register(jwt, { secret: process.env.JWT_SECRET ?? 'pedido-agil-dev-secret' })

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      return reply.code(400).send({ message: 'Dados inválidos', issues: error.issues })
    }

    const message = error instanceof Error ? error.message : 'Erro interno do servidor'
    return reply.code(500).send({ message })
  })

  app.get('/health', async () => ({
    status: 'ok',
    service: 'pedido-agil-backend',
    database: process.env.DATABASE_URL ? 'configured' : 'missing',
    timestamp: new Date().toISOString(),
  }))

  app.post('/auth/login', async (request, reply) => {
    const credentials = authSchema.parse(request.body)
    const user = users.find((item) => item.email === credentials.email) ?? users[0]
    const token = app.jwt.sign({ sub: user.id, email: user.email, role: user.role })
    return reply.send({ token, user })
  })

  app.post('/auth/register-admin', async (request, reply) => {
    const credentials = authSchema.extend({ name: z.string().min(2) }).parse(request.body)
    const user: User = { id: makeId('usr'), name: credentials.name, email: credentials.email, role: 'admin' }
    users.push(user)
    const token = app.jwt.sign({ sub: user.id, email: user.email, role: user.role })
    return reply.code(201).send({ token, user })
  })

  app.get('/users', async () => users)

  app.post('/users', async (request, reply) => {
    const data = userSchema.parse(request.body)
    const user: User = { id: makeId('usr'), ...data }
    users.push(user)
    return reply.code(201).send(user)
  })

  app.put('/users/:id', async (request) => {
    const id = paramsId(request.params)
    const data = userSchema.parse(request.body)
    const index = users.findIndex((item) => item.id === id)
    if (index >= 0) users[index] = { id, ...data }
    return users[index]
  })

  app.delete('/users/:id', async (request, reply) => {
    const id = paramsId(request.params)
    const index = users.findIndex((item) => item.id === id)
    if (index >= 0) users.splice(index, 1)
    return reply.code(204).send()
  })

  app.get('/categories', async () => categories)

  app.post('/categories', async (request, reply) => {
    const data = categorySchema.parse(request.body)
    const category: Category = { id: makeId('cat'), ...data }
    categories.push(category)
    return reply.code(201).send(category)
  })

  app.put('/categories/:id', async (request) => {
    const id = paramsId(request.params)
    const data = categorySchema.parse(request.body)
    const index = categories.findIndex((item) => item.id === id)
    if (index >= 0) categories[index] = { id, ...data }
    return categories[index]
  })

  app.delete('/categories/:id', async (request, reply) => {
    const id = paramsId(request.params)
    const index = categories.findIndex((item) => item.id === id)
    if (index >= 0) categories.splice(index, 1)
    return reply.code(204).send()
  })

  app.get('/products', async () => products)

  app.post('/products', async (request, reply) => {
    const data = productSchema.parse(request.body)
    const product: Product = { id: makeId('prod'), ...data }
    products.push(product)
    return reply.code(201).send(product)
  })

  app.put('/products/:id', async (request) => {
    const id = paramsId(request.params)
    const data = productSchema.parse(request.body)
    const index = products.findIndex((item) => item.id === id)
    if (index >= 0) products[index] = { id, ...data }
    return products[index]
  })

  app.delete('/products/:id', async (request, reply) => {
    const id = paramsId(request.params)
    const index = products.findIndex((item) => item.id === id)
    if (index >= 0) products.splice(index, 1)
    return reply.code(204).send()
  })

  app.get('/orders/active', async () => orders.filter((order) => !['finished', 'canceled'].includes(order.status)))
  app.get('/orders', async () => orders)

  app.post('/orders', async (request, reply) => {
    const data = orderSchema.parse(request.body)
    const items = data.items.map((item) => {
      const product = products.find((entry) => entry.id === item.productId)
      if (!product) throw new Error(`Produto não encontrado: ${item.productId}`)
      return {
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        total: money(product.price * item.quantity),
      }
    })
    const subtotal = money(items.reduce((sum, item) => sum + item.total, 0))
    const order: Order = {
      id: makeId('ord'),
      code: `PA-${String(orders.length + 1).padStart(3, '0')}`,
      customerName: data.customerName,
      type: data.type,
      status: 'new',
      items,
      subtotal,
      total: subtotal,
      createdAt: new Date().toISOString(),
      ...(data.table ? { table: data.table } : {}),
      ...(data.notes ? { notes: data.notes } : {}),
    }
    orders.unshift(order)
    return reply.code(201).send(order)
  })

  app.get('/orders/:id', async (request, reply) => {
    const order = orders.find((item) => item.id === paramsId(request.params))
    return order ?? reply.code(404).send({ message: 'Pedido não encontrado' })
  })

  app.patch('/orders/:id/status', async (request, reply) => {
    const id = paramsId(request.params)
    const data = statusSchema.parse(request.body)
    const order = orders.find((item) => item.id === id)
    if (!order) return reply.code(404).send({ message: 'Pedido não encontrado' })
    order.status = data.status
    if (data.status === 'finished') order.finishedAt = new Date().toISOString()
    return order
  })

  app.post('/orders/:id/cancel', async (request, reply) => {
    const order = orders.find((item) => item.id === paramsId(request.params))
    if (!order) return reply.code(404).send({ message: 'Pedido não encontrado' })
    order.status = 'canceled'
    return order
  })

  app.post('/orders/:id/finish', async (request, reply) => {
    const order = orders.find((item) => item.id === paramsId(request.params))
    if (!order) return reply.code(404).send({ message: 'Pedido não encontrado' })
    order.status = 'finished'
    order.finishedAt = new Date().toISOString()
    return order
  })

  app.post('/payments', async (request, reply) => {
    const data = paymentSchema.parse(request.body)
    const payment: Payment = { id: makeId('pay'), ...data, createdAt: new Date().toISOString() }
    payments.push(payment)
    return reply.code(201).send(payment)
  })

  app.get('/reports/dashboard', async () => {
    const activeOrders = orders.filter((order) => !['finished', 'canceled'].includes(order.status))
    const revenue = money(payments.reduce((sum, payment) => sum + payment.amount, 0))
    return {
      activeOrders: activeOrders.length,
      ticketsToday: orders.length,
      revenue,
      averageTicket: orders.length ? money(orders.reduce((sum, order) => sum + order.total, 0) / orders.length) : 0,
    }
  })

  app.get('/reports/sales', async () => ({
    orders,
    payments,
    totalSold: money(orders.filter((order) => order.status !== 'canceled').reduce((sum, order) => sum + order.total, 0)),
  }))

  app.get('/settings/company', async () => companySettings)

  app.put('/settings/company', async (request) => {
    companySettings = { id: 'company', ...settingsSchema.parse(request.body) }
    return companySettings
  })

  return app
}
