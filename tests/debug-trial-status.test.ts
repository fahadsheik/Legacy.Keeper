import { describe, it, expect } from 'vitest'

describe('Debug Trial Status', () => {
  it('should test trial status endpoint directly', async () => {
    const email = `debug_${Date.now()}@example.com`
    const password = 'testpassword123'
    const name = 'Debug User'

    // Register user
    const registerResponse = await fetch('http://localhost:3000/api/auth/register-user', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
        name,
        phone: '1234567890',
        dob: '1990-01-01',
        gender: 'other',
      }),
    })

    const registerData = await registerResponse.json()
    console.log('Register response:', registerData)
    expect(registerData.success).toBe(true)

    // Get trial status
    const trialResponse = await fetch('http://localhost:3000/api/auth/trial-status', {
      method: 'GET',
      headers: {
        'Cookie': `pb_auth=${JSON.stringify({ token: 'dummy' })}`,
      },
    })

    const trialData = await trialResponse.json()
    console.log('Trial status response:', trialData)
    console.log('daysLeft:', trialData.daysLeft)
    console.log('expired:', trialData.expired)
  }, 30000)
})
