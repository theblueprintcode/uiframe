import { Chat } from "@/components/blocks/chat";
import { conversations } from "@/components/blocks/chat-data";

export default function Page() {
  return <Chat conversations={conversations} />;
}
