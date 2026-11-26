import { PublicMessageViewer } from "@/components/special-messages/public-message-viewer"

export const metadata = {
  title: "Special Message | Legacy Keeper",
  description: "View your special message",
}

interface PageProps {
  params: {
    id: string
  }
}

export default function PublicMessagePage({ params }: PageProps) {
  return <PublicMessageViewer messageId={params.id} />
}
