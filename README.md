# Library Client: Borrowing and Space Booking State Layer

The React front end for the library app. This part of the project covers:

- a reading list (add, remove, clear) that survives page reloads
- login and registration against the API, with JWT storage
- a protected route for actions that need an account
- a space booking form

## Tech

- React 18 with React Router 6
- Vite (the API base URL is read from `import.meta.env`)
- No state library: `useReducer` plus Context

## Getting started

```bash
cd client
npm install
npm run dev
```

Create `client/.env` to point the app at your API:

```
VITE_API_URL=http://localhost:5000/api
```

If `VITE_API_URL` is not set, the app uses `http://localhost:5000/api`.

## Project structure

```
client/src/
├── api.js                          fetch wrapper, adds the Bearer token when auth: true
├── App.jsx                         router and <ReadingListProvider>
├── context/
│   └── ReadingListContext.jsx      reducer, localStorage persistence, guest merge
├── components/
│   ├── Navbar.jsx                  links, reading list count, login/logout
│   └── ProtectedRoute.jsx          redirects to /login when there is no token
└── pages/
    ├── LoginPage.jsx
    ├── RegisterPage.jsx
    └── SpaceBookingPage.jsx
```

## Features

### Reading list context

`ReadingListContext.jsx` exports `ReadingListProvider` and the `useReadingList()` hook.

| Value | Description |
| --- | --- |
| `books` | Array of books currently on the list |
| `count` | `books.length`, used by the Navbar |
| `addBook(book)` | Adds a book. Duplicates (same `id`) are ignored |
| `removeBook(id)` | Removes the book with that `id` |
| `clearList()` | Empties the list |
| `mergeGuestList(userId)` | Merges the guest list into an account's list (see below) |
| `resetToGuest()` | Switches back to the guest list on logout |

The reducer handles these actions: `ADD_BOOK`, `REMOVE_BOOK`, `CLEAR_LIST` and `SET_LIST` (used internally when switching between guest and account lists).

Every book needs a unique `id`. Example:

```jsx
const { addBook, count } = useReadingList();

<button onClick={() => addBook({ id: book.id, title: book.title, author: book.author })}>
  Add to reading list ({count})
</button>
```

**Persistence.** State is loaded from localStorage when the provider mounts and written back after every change. Corrupt or missing data falls back to an empty list.

### Authentication

- `LoginPage` posts `{ email, password }` to `/auth/login`.
- `RegisterPage` posts `{ name, email, password }` to `/auth/register`.
- Both expect the API to respond with `{ token }` and store it in `localStorage` under the key `token`.
- Errors from the API are shown in the form. The submit button is disabled while a request is in flight.
- After login you are sent back to the page that redirected you, or to `/` by default.

### Protected route

Wrap any page that needs an account:

```jsx
<Route
  path="/book-space"
  element={
    <ProtectedRoute>
      <SpaceBookingPage />
    </ProtectedRoute>
  }
/>
```

With no `token` in localStorage, the user is redirected to `/login`. Otherwise the children render.

This check only tests that a token exists. It does not verify it. The server must still validate the JWT on every protected request, and a 401 response should be treated as logged out.

### Space booking

`SpaceBookingPage` is a controlled form with:

- a **space** dropdown (hard-coded list in the file; replace it with a fetch from your API if you have a spaces endpoint)
- **date**, **start time** and **end time** inputs
- validation that the end time is after the start time and the date is not in the past

It posts `{ space, date, startTime, endTime }` to `/bookings` with the Bearer token.

### Stretch: merge a guest's reading list on login

Guests save their list under `readingList:guest`. Logged-in users have their own key, `readingList:<email>`.

On login or registration, `mergeGuestList(email)`:

1. reads the guest list and the account's saved list
2. combines them, dropping duplicates by `id`
3. saves the result under the account key
4. clears the guest key

On logout, `resetToGuest()` switches back to the guest list.

The merge is local to the browser. The list is not stored on the server.

## API contract assumed

| Endpoint | Method | Body | Response |
| --- | --- | --- | --- |
| `/auth/register` | POST | `{ name, email, password }` | `{ token }` |
| `/auth/login` | POST | `{ email, password }` | `{ token }` |
| `/bookings` | POST | `{ space, date, startTime, endTime }` | any 2xx JSON |

Error responses should include `{ message }` (or `{ error }`) so the forms can display it. If your API uses different field names or paths, update `api.js` and the form state in the relevant page.

## Manual test checklist

- [ ] Add a book twice: the count goes up once
- [ ] Remove a book and clear the list: the Navbar count updates
- [ ] Reload the page: the list is still there
- [ ] Open `/book-space` while logged out: you land on `/login`
- [ ] Log in: you return to `/book-space`
- [ ] Add books as a guest, then log in: the books are still on the list
- [ ] Log out: the guest list is shown again
- [ ] Submit a booking with an end time before the start time: an error shows and nothing is sent

## Known limitations

- The token is kept in localStorage, which any script on the page can read. Keep dependencies trusted and avoid injecting unsanitized HTML. For stricter security, use httpOnly cookies instead.
- The Navbar reads the token on render. It updates after login or logout because those actions navigate, but it does not react to the token changing in another tab.
- The home and reading list pages in `App.jsx` are placeholders.
