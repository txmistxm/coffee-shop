import { describe, it, expect } from 'vitest'
import { CoffeeService } from '../services/CoffeeService.ts'

describe('CoffeeService (in-memory)', () => {
  it('รับข้อมูลเริ่มต้นผ่าน constructor และกำหนด id ให้อัตโนมัติเริ่มที่ 1', async () => {
    const service = new CoffeeService([
      {
        name: 'เอสเพรสโซ',
        price: 50,
        type: 'hot',
        description: 'ช็อตเข้มข้น',
        available: true,
      },
    ])
    expect(await service.findAll()).toEqual([
      {
        id: 1,
        name: 'เอสเพรสโซ',
        price: 50,
        type: 'hot',
        description: 'ช็อตเข้มข้น',
        available: true,
      },
    ])
  })

  it('create แล้ว findById เจอ', async () => {
    const service = new CoffeeService()
    const created = await service.create({
      name: 'คาปูชิโน่',
      price: 65,
      type: 'iced',
      description: 'ฟองนมนุ่ม',
      available: true,
    })
    expect(await service.findById(created.id)).toEqual(created)
  })

  it('update เปลี่ยนเฉพาะฟิลด์ที่ส่งมา รวมถึงแก้ available เป็น false และ price เป็น 0 ได้', async () => {
    const service = new CoffeeService([
      {
        name: 'มัทฉะ',
        price: 80,
        type: 'frappe',
        description: 'ชาเขียวปั่น',
        available: true,
      },
    ])
    const updated = await service.update(1, { available: false, price: 0 })
    expect(updated).toMatchObject({
      name: 'มัทฉะ',
      price: 0,
      type: 'frappe',
      description: 'ชาเขียวปั่น',
      available: false,
    })
  })

  it('findById และ update id ที่ไม่มีได้ undefined', async () => {
    const service = new CoffeeService()
    expect(await service.findById(99)).toBeUndefined()
    expect(await service.update(99, { name: 'ไม่พบ' })).toBeUndefined()
  })

  it('remove คืน true เมื่อลบได้ และลบซ้ำคืน false', async () => {
    const service = new CoffeeService([
      {
        name: 'อเมริกาโน่',
        price: 55,
        type: 'iced',
        description: 'ไม่หวาน',
        available: true,
      },
    ])
    expect(await service.remove(1)).toBe(true)
    expect(await service.remove(1)).toBe(false)
  })
})