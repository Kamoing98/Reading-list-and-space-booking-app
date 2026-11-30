import { createContext, useContext, useEffect, useReducer, useCallback, useRef } from "react";

const GUEST_KEY = "readingList:guest";
const ReadingListContext = createContext(null);

function load(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK":
      // ignore duplicates
      return state.some((b) => b.id === action.payload.id) ? state : [...state, action.payload];
    case "REMOVE_BOOK":
      return state.filter((b) => b.id !== action.payload);
    case "CLEAR_LIST":
      return [];
    case "SET_LIST": // used when switching between guest and account lists
      return action.payload;
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const storageKey = useRef(GUEST_KEY);
  const [books, dispatch] = useReducer(readingListReducer, GUEST_KEY, load);

  // Persist on every change
  useEffect(() => {
    try {
      localStorage.setItem(storageKey.current, JSON.stringify(books));
    } catch {
      /* storage full or unavailable */
    }
  }, [books]);

  const addBook = useCallback((book) => dispatch({ type: "ADD_BOOK", payload: book }), []);
  const removeBook = useCallback((id) => dispatch({ type: "REMOVE_BOOK", payload: id }), []);
  const clearList = useCallback(() => dispatch({ type: "CLEAR_LIST" }), []);

  // Stretch: on login, merge the guest list into the account's saved list.
  const mergeGuestList = useCallback((userId) => {
    const guest = load(GUEST_KEY);
    const userKey = `readingList:${userId}`;
    const saved = load(userKey);
    const merged = [...saved, ...guest.filter((g) => !saved.some((s) => s.id === g.id))];

    localStorage.removeItem(GUEST_KEY);
    storageKey.current = userKey;
    localStorage.setItem(userKey, JSON.stringify(merged));
    dispatch({ type: "SET_LIST", payload: merged });
  }, []);

  // On logout, go back to the guest list
  const resetToGuest = useCallback(() => {
    storageKey.current = GUEST_KEY;
    dispatch({ type: "SET_LIST", payload: load(GUEST_KEY) });
  }, []);

  return (
    <ReadingListContext.Provider
      value={{ books, count: books.length, addBook, removeBook, clearList, mergeGuestList, resetToGuest }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error("useReadingList must be used inside <ReadingListProvider>");
  return ctx;
}
