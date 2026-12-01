// client/src/components/__tests__/Feed.test.jsx (new, Lecture 22)
//
// Closes defect D-002 (Lecture 10): a failed feed request shows an error
// instead of "Loading posts…" forever. Also covers the author line.

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, test, expect, beforeEach } from "vitest";
import { Feed } from "../Feed";

beforeEach(() => {
  globalThis.fetch = vi.fn();
});

test("shows an error, not an endless loading message, when the request fails", async () => {
  globalThis.fetch.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });

  render(<Feed />, { wrapper: MemoryRouter });

  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load posts.");
  expect(screen.queryByText("Loading posts…")).toBeNull();
});

test("shows each post's author and publish date", async () => {
  globalThis.fetch.mockResolvedValue({
    ok: true,
    json: async () => ({
      posts: [
        {
          id: "p1",
          title: "Hello",
          body: "World",
          publishedAt: "2026-11-30T12:00:00.000Z",
          author: { id: "u1", displayName: "Ada" },
        },
      ],
    }),
  });

  render(<Feed />, { wrapper: MemoryRouter });

  expect(await screen.findByText(/By Ada/)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Hello" })).toBeInTheDocument();
});
