"use server";

import { revalidatePath } from "next/cache";
import { deleteAiConversation, sendAiMessage } from "./ai-service";

export async function sendAiMessageAction(input: unknown) {
  const result = await sendAiMessage(input);
  if (result.ok) {
    revalidatePath("/ai/advisor");
    revalidatePath(`/ai/advisor/${result.conversation.id}`);
  }
  return result;
}

export async function deleteAiConversationAction(id: string) {
  const result = await deleteAiConversation(id);
  if (result.ok) revalidatePath("/ai/advisor");
  return result;
}
