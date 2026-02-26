'use client';

import { useEffect } from 'react';
import { useScheduleStore } from '@/store/useScheduleStore';
import { subscribeSubjects, subscribeTeachers, subscribeClasses } from '@/lib/firestore';

export default function FirestoreProvider({ children }: { children: React.ReactNode }) {
  const { setSubjects, setTeachers, setClasses } = useScheduleStore();

  useEffect(() => {
    const unsub1 = subscribeSubjects(setSubjects);
    const unsub2 = subscribeTeachers(setTeachers);
    const unsub3 = subscribeClasses(setClasses);
    return () => { unsub1(); unsub2(); unsub3(); };
  }, [setSubjects, setTeachers, setClasses]);

  return <>{children}</>;
}
