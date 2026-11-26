import { SpecialMessagesClient } from "@/components/special-messages/special-messages-client"
import { getSpecialMessages } from "@/app/actions/special-messages"

export const metadata = {
  title: "Special Message | Legacy Keeper",
  description: "Manage and share special messages with others",
}

export const dynamic = 'force-dynamic'

export default async function SpecialMessagePage() {
  // Fetch messages on the server for better performance
  const messagesResult = await getSpecialMessages()
  const initialMessages = Array.isArray(messagesResult) ? messagesResult : []
  
  return <SpecialMessagesClient initialMessages={initialMessages} />
}
