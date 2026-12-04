import { useState } from "react";
import { createLobby, joinRoom, LobbyApiError } from "../../../server";
import type { EnterLobby } from "../choose.types";

const UNKNOWN_ERROR = "UNKNOWN";

// Creates or joins a lobby, then tells the caller so the session can be read again.
export function useEnterLobby(
  guestToken: string | undefined,
  onEntered: () => Promise<void>,
): EnterLobby {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  async function submit(request: () => Promise<unknown>): Promise<void> {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorCode(null);
    try {
      await request();
      await onEntered();
    } catch (cause) {
      setErrorCode(cause instanceof LobbyApiError ? cause.code : UNKNOWN_ERROR);
    }
    setIsSubmitting(false);
  }

  return {
    isSubmitting,
    errorCode,
    create: input => void submit(() => createLobby(input, guestToken)),
    join: (code, input) => void submit(() => joinRoom(code, input, guestToken)),
  };
}
