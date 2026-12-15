import { Hono } from 'hono'

export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  description: string
  available: boolean
}

const coffees: Coffee[] = [
  {
    id: 1,
    name: 'เอสเพรสโซ',
    price: 45,
    type: 'hot',
    description: 'กาแฟดำเข้มข้นสกัดสดใหม่',
    available: true,
  },
  {
    id: 2,
    name: 'ลาเต้เย็น',
    price: 60,
    type: 'iced',
    description: 'กาแฟเอสเพรสโซผสมนมสดเย็น',
    available: true,
  },
  {
    id: 3,
    name: 'มอคค่าปั่น',
    price: 75,
    type: 'frappe',
    description: 'กาแฟผสมโกโก้ปั่นละเอียดท็อปวิปครีม',
    available: true,
  },
]

let nextId = 4
const validTypes: CoffeeType[] = ['hot', 'iced', 'frappe']

export const app = new Hono()
  .get('/api/coffees', (c) => c.json(coffees))
  .get('/api/coffees/:id', (c) => {
    const id = Number(c.req.param('id'))
    const coffee = coffees.find((item) => item.id === id)
    if (!coffee) return c.json({ error: 'ไม่พบเมนูที่ระบุ' }, 404)
    return c.json(coffee)
  })
  .post('/api/coffees', async (c) => {
    const body = await c.req.json<Partial<Coffee>>()

    if (
      !body.name ||
      typeof body.name !== 'string' ||
      body.name.trim() === '' ||
      typeof body.price !== 'number' ||
      Number.isNaN(body.price) ||
      !body.type ||
      !validTypes.includes(body.type)
    ) {
      return c.json(
        { error: 'กรุณาส่ง name (ข้อความ), price (ตัวเลข) และ type (hot, iced, frappe) ให้ครบถ้วน' },
        400
      )
    }

    const newCoffee: Coffee = {
      id: nextId++,
      name: body.name.trim(),
      price: body.price,
      type: body.type,
      description: body.description ?? '',
      available: body.available ?? true,
    }

    coffees.push(newCoffee)
    return c.json(newCoffee, 201)
  })
  .patch('/api/coffees/:id', async (c) => {
    const id = Number(c.req.param('id'))
    const coffee = coffees.find((item) => item.id === id)
    if (!coffee) return c.json({ error: 'ไม่พบเมนูที่ระบุ' }, 404)

    const body = await c.req.json<Partial<Coffee>>()
    if (body.name !== undefined) coffee.name = body.name
    if (body.price !== undefined) coffee.price = body.price
    if (body.type !== undefined) coffee.type = body.type
    if (body.description !== undefined) coffee.description = body.description
    if (body.available !== undefined) coffee.available = body.available

    return c.json(coffee)
  })
  .delete('/api/coffees/:id', (c) => {
    const id = Number(c.req.param('id'))
    const index = coffees.findIndex((item) => item.id === id)
    if (index === -1) return c.json({ error: 'ไม่พบเมนูที่ระบุ' }, 404)

    coffees.splice(index, 1)
    return c.body(null, 204)
  })

export type AppType = typeof app