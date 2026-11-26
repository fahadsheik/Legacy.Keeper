import { SpecialMessageViewer } from "@/components/special-messages/special-message-viewer"

export const metadata = {
  title: "View Special Message | Legacy Keeper",
  description: "View a special message sent to you",
}

interface PageProps {
  params: {
    id: string
  }
}

export default function ViewSpecialMessagePage({ params }: PageProps) {
  return <SpecialMessageViewer messageId={params.id} />
}
