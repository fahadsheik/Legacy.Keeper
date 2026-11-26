"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function DebugSpecialMessagesPage() {
  const [messageId, setMessageId] = useState("")
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const checkMessage = async () => {
    if (!messageId) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/debug/message/${messageId}`)
      const data = await response.json()
      setResult(data)
    } catch (e: any) {
      setResult({ error: e.message })
    }
    setLoading(false)
  }

  const testEmailSend = async () => {
    if (!messageId) return
    
    setLoading(true)
    try {
      const response = await fetch("/api/special-messages/send-immediate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId }),
      })
      const data = await response.json()
      setResult({ ...result, emailTest: data })
    } catch (e: any) {
      setResult({ ...result, emailTest: { error: e.message } })
    }
    setLoading(false)
  }

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Special Messages Debug Tool</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Check Message Data</CardTitle>
          <CardDescription>
            Enter a message ID to see what's stored in the database
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Message ID"
              value={messageId}
              onChange={(e) => setMessageId(e.target.value)}
            />
            <Button onClick={checkMessage} disabled={loading || !messageId}>
              Check
            </Button>
            <Button onClick={testEmailSend} disabled={loading || !messageId} variant="outline">
              Test Email
            </Button>
          </div>

          {result && (
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Result:</h3>
              <pre className="bg-gray-100 p-4 rounded-lg overflow-auto text-xs">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>How to Use</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <ol className="list-decimal list-inside space-y-2">
            <li>Create a special message with an external email</li>
            <li>Copy the message ID from the URL or database</li>
            <li>Paste it above and click "Check"</li>
            <li>Verify the data shows your email in the correct field</li>
            <li>Click "Test Email" to trigger email sending</li>
            <li>Check server console for detailed logs</li>
          </ol>

          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded">
            <p className="font-semibold">Expected Fields:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li><code>recipient_type</code>: "custom_emails" or "nominees"</li>
              <li><code>custom_emails</code>: JSON array like ["email@example.com"]</li>
              <li><code>external_emails</code>: JSON array for external recipients with nominees</li>
              <li><code>nominee_ids</code>: JSON array of nominee IDs</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
