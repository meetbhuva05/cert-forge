"use client";

import { create } from "zustand";
import { useEffect } from "react";
import {
  emptyProgress,
  sessionKey,
  STORAGE_KEY,
  type Attempt,
  type ExamSession,
  type Progress,
} from "@/lib/storage/schema";
import { loadProgress, saveProgress, type StorageIssue } from "@/lib/storage/storage";
import { scoreExam } from "@/lib/scoring/score";
import type { Question } from "@/lib/validation/schemas";
import { clampIndex } from "../utils/status";
import { createSeed } from "../utils/order";
import { createDeadline, isExpired } from "../utils/timer";

const MAX_ATTEMPTS = 100;

interface State {
  progress: Progress;
  hydrated: boolean;
  issue: StorageIssue;
  hydrate: () => void;
  startExam: (certId: string, examId: string, questionIds: string[], durationMinutes: number) => void;
  setAnswer: (key: string, questionId: string, answer: string[]) => void;
  toggleFlag: (key: string, questionId: string) => void;
  goTo: (key: string, index: number) => void;
  submitExam: (key: string, questions: Question[], auto?: boolean) => Attempt | null;
  discardSession: (key: string) => void;
  recordPractice: (certId: string, domainId: string, questionId: string, correct: boolean) => void;
  toggleBookmark: (questionId: string) => void;
  replaceProgress: (progress: Progress) => void;
  clear: () => void;
}

export const useProgressStore = create<State>()((set, get) => {
  const commit = (progress: Progress) => set({ progress, issue: saveProgress(progress) });

  const updateSession = (key: string, change: (s: ExamSession) => ExamSession) => {
    const { progress } = get();
    const session = progress.sessions[key];
    if (!session) return;
    // Once the deadline passes, answers are frozen.
    if (isExpired(session.deadline, Date.now())) return;
    commit({ ...progress, sessions: { ...progress.sessions, [key]: change(session) } });
  };

  return {
    progress: emptyProgress(),
    hydrated: false,
    issue: null,
    hydrate: () => {
      const { progress, issue } = loadProgress();
      set({ progress, issue, hydrated: true });
    },
    startExam: (certId, examId, questionIds, durationMinutes) => {
      const { progress } = get();
      const key = sessionKey(certId, examId);
      if (progress.sessions[key]) return; // never reset a running timer
      const now = Date.now();
      const session: ExamSession = {
        certId,
        examId,
        seed: createSeed(),
        startedAt: now,
        deadline: createDeadline(now, durationMinutes),
        currentIndex: 0,
        questionIds,
        answers: {},
        flagged: [],
      };
      commit({ ...progress, sessions: { ...progress.sessions, [key]: session } });
    },
    setAnswer: (key, questionId, answer) =>
      updateSession(key, (s) => {
        const answers = { ...s.answers };
        if (answer.length === 0) delete answers[questionId];
        else answers[questionId] = answer;
        return { ...s, answers };
      }),
    toggleFlag: (key, questionId) =>
      updateSession(key, (s) => ({
        ...s,
        flagged: s.flagged.includes(questionId)
          ? s.flagged.filter((id) => id !== questionId)
          : [...s.flagged, questionId],
      })),
    goTo: (key, index) =>
      updateSession(key, (s) => ({ ...s, currentIndex: clampIndex(index, s.questionIds.length) })),
    submitExam: (key, questions, auto = false) => {
      const { progress } = get();
      const session = progress.sessions[key];
      if (!session) return null;
      const byId = new Map(questions.map((q) => [q.id, q]));
      const asked = session.questionIds.flatMap((id) => byId.get(id) ?? []);
      const submittedAt = Math.min(Date.now(), session.deadline);
      const attempt: Attempt = {
        id: `${session.examId}-${session.startedAt.toString(36)}`,
        certId: session.certId,
        examId: session.examId,
        seed: session.seed,
        startedAt: session.startedAt,
        submittedAt,
        timeTakenMs: submittedAt - session.startedAt,
        autoSubmitted: auto,
        questionIds: asked.map((q) => q.id),
        answers: session.answers,
        flagged: session.flagged,
        summary: scoreExam(asked, session.answers),
      };
      const sessions = { ...progress.sessions };
      delete sessions[key];
      commit({ ...progress, sessions, attempts: [attempt, ...progress.attempts].slice(0, MAX_ATTEMPTS) });
      return attempt;
    },
    discardSession: (key) => {
      const { progress } = get();
      const sessions = { ...progress.sessions };
      delete sessions[key];
      commit({ ...progress, sessions });
    },
    recordPractice: (certId, domainId, questionId, correct) => {
      const { progress } = get();
      const times = (progress.practice[questionId]?.times ?? 0) + 1;
      commit({
        ...progress,
        practice: {
          ...progress.practice,
          [questionId]: { certId, domainId, correct, answeredAt: Date.now(), times },
        },
      });
    },
    toggleBookmark: (questionId) => {
      const { progress } = get();
      const bookmarks = progress.bookmarks.includes(questionId)
        ? progress.bookmarks.filter((id) => id !== questionId)
        : [...progress.bookmarks, questionId];
      commit({ ...progress, bookmarks });
    },
    replaceProgress: (progress) => commit(progress),
    clear: () => commit(emptyProgress()),
  };
});

/** Loads stored progress after mount (server HTML never depends on it) and follows other tabs. */
export function useHydratedProgress() {
  const hydrated = useProgressStore((s) => s.hydrated);
  const hydrate = useProgressStore((s) => s.hydrate);
  useEffect(() => {
    if (!useProgressStore.getState().hydrated) hydrate();
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) hydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [hydrate]);
  return hydrated;
}
