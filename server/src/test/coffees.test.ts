import { describe, it, expect } from 'vitest'
import { app } from '../app.ts'

function sendJson(method: string, path: string, body: unknown) {
  return app.request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('/api/coffees', () => {
  it('GET คืนรายชื่อเมนูกาแฟเป็น array', async () => {
    const res = await app.request('/api/coffees')
    expect(res.status).toBe(200)
    expect(Array.isArray(await res.json())).toBe(true)
  })

  it('สร้าง อ่าน แก้ไข และลบเมนูกาแฟได้', async () => {
    const created = await sendJson('POST', '/api/coffees', {
      name: 'คาปูชิโนร้อน',
      price: 55,
      type: 'hot',
    })
    expect(created.status).toBe(201)
    const coffee = await created.json()
    expect(coffee).toMatchObject({
      name: 'คาปูชิโนร้อน',
      price: 55,
      type: 'hot',
      description: '',
      available: true,
    })

    const found = await app.request(`/api/coffees/${coffee.id}`)
    expect(found.status).toBe(200)

    const updated = await sendJson('PATCH', `/api/coffees/${coffee.id}`, {
      price: 60,
      available: false,
    })
    expect(updated.status).toBe(200)
    expect(await updated.json()).toMatchObject({
      price: 60,
      available: false,
    })

    const deleted = await app.request(`/api/coffees/${coffee.id}`, { method: 'DELETE' })
    expect(deleted.status).toBe(204)

    const missing = await app.request(`/api/coffees/${coffee.id}`)
    expect(missing.status).toBe(404)
  })

  it('POST ที่ข้อมูลไม่ครบได้ 400', async () => {
    const res = await sendJson('POST', '/api/coffees', { name: 'มัทฉะลาเต้' })
    expect(res.status).toBe(400)
    expect(await res.json()).toHaveProperty('error')
  })

  it('PATCH และ DELETE เมนูที่ไม่มีอยู่ได้ 404', async () => {
    expect((await sendJson('PATCH', '/api/coffees/999', { price: 90 })).status).toBe(404)
    expect((await app.request('/api/coffees/999', { method: 'DELETE' })).status).toBe(404)
  })
})