// Speaking results back and the 10-second Undo toast, shared by every saved change.

import { useCallback } from 'react';
import { useShop, useStrings } from '../../store/ShopContext.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { useSpeechSynthesis } from '../voice/hooks/useSpeechSynthesis.js';

const UNDO_MS = 10000;

/**
 * @returns {{ say: (sentence: string) => void, cancelSpeech: () => void,
 *   undoable: (sentence: string, options: { message?: string, undo: () => void,
 *   undoneMessage: string }) => void }}
 */
export function useSpeakBack() {
  const { language, muted, quiet } = useShop((s) => s.settings);
  const t = useStrings();
  const { showToast } = useToast();
  const { speak, cancel: cancelSpeech } = useSpeechSynthesis();

  // Quiet mode: at a busy counter, say only "Ho gaya" — no names or amounts out loud.
  const say = useCallback(
    (sentence) => {
      if (!muted) speak(quiet ? t.quietSpeech : sentence, language);
    },
    [muted, quiet, t, speak, language],
  );

  /** Speak and show a saved change, with Undo for 10 s. `undo` reverts it in the store. */
  const undoable = useCallback(
    (sentence, { message = sentence, undo, undoneMessage }) => {
      say(sentence);
      showToast({
        type: 'success',
        message,
        duration: UNDO_MS,
        action: {
          label: t.toast.undo,
          onClick: () => {
            undo();
            cancelSpeech();
            setTimeout(() => showToast({ type: 'warning', message: undoneMessage }), 0);
          },
        },
      });
    },
    [say, showToast, cancelSpeech, t],
  );

  return { say, undoable, cancelSpeech };
}
