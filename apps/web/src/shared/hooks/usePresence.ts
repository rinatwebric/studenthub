import { useEffect, useState } from 'react';
import { collection, onSnapshot, Timestamp } from '../demo/store';
import { db } from '../firebase';

export type Presence = {
  online: boolean;
  lastSeen?: Date;
};

export const usePresence = () => {
  const [presence, setPresence] = useState<Record<string, Presence>>({});

  useEffect(() => {
    return onSnapshot(collection(db, 'users'), (snapshot) => {
      const next: Record<string, Presence> = {};
      snapshot.docs.forEach((docSnap) => {
        const data = docSnap.data() as { online?: boolean; lastSeen?: Timestamp | Date };
        next[docSnap.id] = {
          online: Boolean(data.online),
          lastSeen:
            data.lastSeen instanceof Timestamp
              ? data.lastSeen.toDate()
              : data.lastSeen instanceof Date
                ? data.lastSeen
                : undefined
        };
      });
      setPresence(next);
    });
  }, []);

  return presence;
};
