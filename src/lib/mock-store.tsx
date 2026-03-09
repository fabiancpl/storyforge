'use client';

import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { User, Story, Keyword, Genre, Chapter, Feedback } from './types';
import { MOCK_USER, MOCK_STORIES } from './mock-data';

interface AppState {
  currentUser: User | null;
  stories: Story[];
  _hydrated: boolean;
}

type AppAction =
  | { type: 'LOGIN'; payload?: { isNewUser: boolean } }
  | { type: 'LOGOUT' }
  | { type: 'HYDRATE'; payload: AppState }
  | {
      type: 'START_STORY';
      payload: { genre: Genre; keywords: Keyword[]; title: string; firstChapter: Chapter };
    }
  | { type: 'UNLOCK_CHAPTER'; payload: { storyId: string; chapter: Chapter } }
  | { type: 'SUBMIT_FEEDBACK'; payload: { storyId: string; chapterId: string; feedback: Feedback; nextChapterAvailableAt: string } }
  | { type: 'ABANDON_STORY'; payload: { storyId: string } };

const initialState: AppState = {
  currentUser: null,
  stories: [],
  _hydrated: false,
};

function generateId(): string {
  return Math.random().toString(36).slice(2, 11);
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, _hydrated: true };

    case 'LOGIN': {
      const isNewUser = action.payload?.isNewUser ?? false;
      const user = { ...MOCK_USER, isNewUser };
      // If this is a "new user" flow, start with no stories; otherwise load mock stories
      const stories = isNewUser ? [] : MOCK_STORIES;
      return { ...state, currentUser: user, stories, _hydrated: true };
    }

    case 'LOGOUT':
      return { ...initialState, _hydrated: true };

    case 'START_STORY': {
      const { genre, keywords, title, firstChapter } = action.payload;
      if (!state.currentUser) return state;

      const newStory: Story = {
        id: generateId(),
        userId: state.currentUser.id,
        genre,
        keywords,
        title,
        status: 'active',
        currentChapter: 1,
        nextChapterAvailableAt: undefined,
        startedAt: new Date().toISOString(),
        chapters: [firstChapter],
      };
      return { ...state, stories: [newStory, ...state.stories] };
    }

    case 'UNLOCK_CHAPTER': {
      const { storyId, chapter } = action.payload;
      return {
        ...state,
        stories: state.stories.map((s) => {
          if (s.id !== storyId) return s;
          return {
            ...s,
            currentChapter: chapter.number,
            nextChapterAvailableAt: undefined,
            chapters: [...s.chapters, chapter],
          };
        }),
      };
    }

    case 'SUBMIT_FEEDBACK': {
      const { storyId, chapterId, feedback, nextChapterAvailableAt } = action.payload;
      return {
        ...state,
        stories: state.stories.map((s) => {
          if (s.id !== storyId) return s;
          const isLastChapter = s.currentChapter >= 5;
          return {
            ...s,
            status: isLastChapter ? 'completed' : s.status,
            completedAt: isLastChapter ? new Date().toISOString() : s.completedAt,
            nextChapterAvailableAt: isLastChapter ? undefined : nextChapterAvailableAt,
            chapters: s.chapters.map((ch) => {
              if (ch.id !== chapterId) return ch;
              return { ...ch, feedback };
            }),
          };
        }),
      };
    }

    case 'ABANDON_STORY': {
      const { storyId } = action.payload;
      return {
        ...state,
        stories: state.stories.map((s) => {
          if (s.id !== storyId) return s;
          return { ...s, status: 'abandoned' };
        }),
      };
    }

    default:
      return state;
  }
}

interface AppStoreContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  login: (isNewUser?: boolean) => void;
  logout: () => void;
  startStory: (genre: Genre, keywords: Keyword[], title: string, firstChapter: Chapter) => string;
  submitFeedback: (storyId: string, chapterId: string, feedback: Omit<Feedback, 'id' | 'chapterId' | 'submittedAt'>) => void;
  abandonStory: (storyId: string) => void;
  unlockNextChapter: (storyId: string) => void;
  getActiveStory: () => Story | null;
}

const AppStoreContext = createContext<AppStoreContextValue | null>(null);

const STORAGE_KEY = 'cya_state';

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        dispatch({ type: 'HYDRATE', payload: { ...parsed, _hydrated: true } });
      } else {
        dispatch({ type: 'HYDRATE', payload: { ...initialState, _hydrated: true } });
      }
    } catch {
      dispatch({ type: 'HYDRATE', payload: { ...initialState, _hydrated: true } });
    }
  }, []);

  // Persist to localStorage on state changes
  useEffect(() => {
    if (!state._hydrated) return;
    try {
      const { _hydrated: _, ...toSave } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const login = (isNewUser = false) => {
    dispatch({ type: 'LOGIN', payload: { isNewUser } });
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  const startStory = (genre: Genre, keywords: Keyword[], title: string, firstChapter: Chapter): string => {
    const storyId = generateId();
    dispatch({ type: 'START_STORY', payload: { genre, keywords, title, firstChapter } });
    // Return a placeholder — the actual ID is generated in the reducer
    // We re-derive by finding the newest story after dispatch via side effects
    return storyId;
  };

  const submitFeedback = (
    storyId: string,
    chapterId: string,
    feedbackData: Omit<Feedback, 'id' | 'chapterId' | 'submittedAt'>
  ) => {
    const feedback: Feedback = {
      id: generateId(),
      chapterId,
      submittedAt: new Date().toISOString(),
      ...feedbackData,
    };
    // Next chapter available 20 hours from now
    const nextAvailable = new Date();
    nextAvailable.setHours(nextAvailable.getHours() + 20);
    dispatch({
      type: 'SUBMIT_FEEDBACK',
      payload: { storyId, chapterId, feedback, nextChapterAvailableAt: nextAvailable.toISOString() },
    });
  };

  const abandonStory = (storyId: string) => {
    dispatch({ type: 'ABANDON_STORY', payload: { storyId } });
  };

  const unlockNextChapter = (storyId: string) => {
    const story = state.stories.find((s) => s.id === storyId);
    if (!story) return;

    const nextNum = story.currentChapter + 1;
    if (nextNum > 5) return;

    const mockChapterContents: Record<number, { title: string; content: string }> = {
      3: {
        title: 'Into the Deep',
        content: `The road narrowed as they pressed deeper into the unknown, each step carrying them further from everything familiar. The weight of what lay ahead settled across their shoulders like a mantle—heavy, unavoidable, and somehow also right.

What had begun as reluctant necessity was becoming something else. Purpose, perhaps. Or at least the shape of it.

The world around them shifted with every mile: the light changed, the sounds changed, the very quality of the air seemed to thicken with significance. They were entering a part of the story where the rules were different. Where the things they thought they knew would be tested.

Neither of them spoke much. There was an understanding between them now that didn't require words—the understanding of two people who have seen enough of each other's reactions to know what the other is thinking. It was not comfort, exactly. But it was something.

By nightfall, they had reached the threshold. It stood before them like a question, like an ending that was also a beginning, and they stood at its edge and looked at each other and made the decision that all the chapters before had been leading toward.

They stepped through. Whatever waited on the other side, they would face it together. That much, at least, was certain.`,
      },
      4: {
        title: 'The Reckoning',
        content: `Everything they had carried to this point—every choice, every compromise, every moment of doubt—converged in the chamber at the heart of it all.

The antagonist was not what they had expected. These things rarely were. The enemy you imagine is always cleaner, simpler, more satisfying to oppose than the reality you find. What waited for them was complicated and old and had reasons that were, if not justified, at least comprehensible in the way that tragedies are comprehensible: as the product of choices made under impossible conditions, compounding over time.

This did not make it easier. If anything, it made it harder.

The confrontation lasted longer than a fight and shorter than a conversation. Truths were spoken that could not be unsaid. Ground was conceded on both sides. In the end, the resolution was not victory or defeat but something more difficult to name—an arrangement, a transformation, a recognition that the world was not going to return to what it had been before, and that the people standing in it were not either.

They emerged changed. The story would require more of them still—one more chapter, one more crossing. But the character of what lay ahead had shifted.

They knew now what they were doing and why. That knowledge was hard-won and would not be wasted.`,
      },
      5: {
        title: 'What Remains',
        content: `In the end, it was smaller than they had imagined and larger than they could have prepared for. The ending of a story never looks, from the inside, the way it looks from the outside. There is no swell of music. There is no clean resolution. There is only the thing that happens, and then the moment after it, and then the slow realization that the arc has completed.

They survived. They changed. The world they returned to was the same world they had left—mostly—but they moved through it differently now. You do not walk through a story like this one and come out the same shape you went in. The pressures are too specific, the transformations too thorough.

What they had found, in the end, was not treasure or power or the answer to the question that had started everything. What they had found was harder to name and more durable: a clearer understanding of what they were capable of, and what they were willing to do, and who they would choose to be when the choice was live and costly.

The prophecy, the mission, the threat—these were the container. The contents were something else entirely. The contents were them.

They sat together in the ordinary light of a day that had no business being as peaceful as it was, given everything, and said very little to each other.

After a while, they went on.

There was still more world out there. There always was.`,
      },
    };

    const chapterData = mockChapterContents[nextNum] ?? {
      title: `Chapter ${nextNum}`,
      content: 'The story continues...',
    };

    const newChapter: Chapter = {
      id: generateId(),
      storyId,
      number: nextNum,
      title: chapterData.title,
      content: chapterData.content,
      unlockedAt: new Date().toISOString(),
    };

    dispatch({ type: 'UNLOCK_CHAPTER', payload: { storyId, chapter: newChapter } });
  };

  const getActiveStory = (): Story | null => {
    return state.stories.find((s) => s.status === 'active') ?? null;
  };

  const ctxValue: AppStoreContextValue = {
    state,
    dispatch,
    login,
    logout,
    startStory,
    submitFeedback,
    abandonStory,
    unlockNextChapter,
    getActiveStory,
  };

  return (
    <AppStoreContext.Provider value={ctxValue}>
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreContextValue {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used within AppStoreProvider');
  return ctx;
}
