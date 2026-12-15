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
  it('(ก) GET /api/coffees ได้ 200 และคืนรายชื่อเมนูเป็น array', async () => {
    const res = await app.request('/api/coffees')
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(Array.isArray(data)).toBe(true)
    expect(data.length).toBeGreaterThanOrEqual(3)
  })

  it('(ข) POST ข้อมูลครบได้ 201 แล้วนำ id ไป GET, PATCH และ DELETE ได้ครบวงจร', async () => {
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
    expect(await found.json()).toEqual(coffee)

    const updated = await sendJson('PATCH', `/api/coffees/${coffee.id}`, {
      available: false,
      price: 60,
    })
    expect(updated.status).toBe(200)
    expect(await updated.json()).toMatchObject({
      id: coffee.id,
      price: 60,
      available: false,
    })

    const deleted = await app.request(`/api/coffees/${coffee.id}`, {
      method: 'DELETE',
    })
    expect(deleted.status).toBe(204)

    const missing = await app.request(`/api/coffees/${coffee.id}`)
    expect(missing.status).toBe(404)
  })

  it('(ค) POST ข้อมูลไม่ครบได้ 400 และ DELETE id ที่ไม่มีได้ 404', async () => {
    const missingFields = await sendJson('POST', '/api/coffees', {
      name: 'มัทฉะลาเต้',
    })
    expect(missingFields.status).toBe(400)
    expect(await missingFields.json()).toHaveProperty('error')

    const deleteRes = await app.request('/api/coffees/999', { method: 'DELETE' })
    expect(deleteRes.status).toBe(404)
    expect(await deleteRes.json()).toHaveProperty('error')
  })
})