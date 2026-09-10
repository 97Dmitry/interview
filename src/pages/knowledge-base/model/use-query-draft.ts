import { useEffect, useRef, useState } from 'react';

export const queryCommitDelay = 300;

/**
 * The search field filters the list instantly but writes to the URL on a delay:
 * a write per keystroke runs into `history.replaceState` rate limits.
 *
 * The delay lets the draft and the URL diverge for a moment, so an external URL
 * change (the back button, an incoming link) overwrites the draft while the
 * hook's own pending write does not - otherwise it would swallow the characters
 * typed while it was in flight.
 */
export const useQueryDraft = (
  urlQuery: string,
  commit: (value: string) => void,
): readonly [string, (value: string) => void] => {
  const [draft, setDraft] = useState(urlQuery);
  const [syncedQuery, setSyncedQuery] = useState(urlQuery);
  const [committedQuery, setCommittedQuery] = useState(urlQuery);
  const commitTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(commitTimer.current), []);

  if (urlQuery !== syncedQuery) {
    setSyncedQuery(urlQuery);

    if (urlQuery !== committedQuery) {
      setCommittedQuery(urlQuery);
      setDraft(urlQuery);
    }
  }

  const changeDraft = (value: string) => {
    setDraft(value);
    clearTimeout(commitTimer.current);

    commitTimer.current = setTimeout(() => {
      setCommittedQuery(value);
      commit(value);
    }, queryCommitDelay);
  };

  return [draft, changeDraft];
};
