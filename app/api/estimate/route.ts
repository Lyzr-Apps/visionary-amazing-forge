import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { agent_id, message, session_id, user_id } = body

    if (!agent_id || !message) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: agent_id and message' },
        { status: 400 }
      )
    }

    // Call the agent API endpoint
    const agentResponse = await fetch('/api/agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        agent_id,
        message,
        session_id: session_id || `estimate-${Date.now()}`,
        user_id: user_id || 'calculator-user',
      }),
    })

    if (!agentResponse.ok) {
      const errorText = await agentResponse.text()
      return NextResponse.json(
        { success: false, error: `Agent API error: ${agentResponse.statusText}`, details: errorText },
        { status: agentResponse.status }
      )
    }

    const agentData = await agentResponse.json()

    // Return the agent response
    return NextResponse.json({
      success: true,
      response: agentData.response,
      raw_response: agentData.raw_response,
      agent_id: agentData.agent_id,
      user_id: agentData.user_id,
      session_id: agentData.session_id,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return NextResponse.json(
      { success: false, error: 'Failed to process estimate request', details: errorMessage },
      { status: 500 }
    )
  }
}
