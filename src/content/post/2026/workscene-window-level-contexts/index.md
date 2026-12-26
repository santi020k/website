---
title: "Workscene: Context switching at the window level"
description: "Why I built Workscene, a native macOS app that organizes individual windows into project workspaces with public system APIs, adaptive layouts, and privacy-safe automation."
seoDescription: "Why I built Workscene, a native macOS app that organizes windows into project workspaces with public APIs, adaptive layouts, and private automation."
publishDate: "2026-12-23T15:00:00.000Z"
coverImage:
  alt: "A loose pile of window tiles in three tints beside three trays, each holding one tile of every tint, with a cyan outline around the nearest tray"
  src: "./cover.webp"
tags: ["macos", "developer-tools", "security"]
postType: "Deep Dive"
---

Most of my work happens inside a small set of applications.

The context changes constantly.

Safari can have windows for personal browsing, a client, documentation, and a product I am building. The same is true for terminals, editors, Finder, and AI tools. Application-level switching cannot tell those contexts apart.

That is why I built [Workscene](https://workscene.santi020k.com/), a native macOS app that organizes individual windows into project workspaces, then brings back the right windows, apps, and layouts whenever I switch context.

A workspace can be Personal, Work, or a project. Inside it, optional scenes such as Browser, Code, and AI hold focused arrangements of the windows that belong together. The app remembers assignments and layouts, then restores the relevant context from the app, menu bar, keyboard, trackpad, Shortcuts, URL commands, or a CLI.

The unit of organization is the window.

## Public APIs define the product boundary

Workscene does not use private macOS Spaces APIs.

It discovers standard windows through the public Accessibility API, moves and resizes them with supported system capabilities, and uses AppKit to hide applications when none of their windows belong to the active context.

This creates some constraints.

macOS controls Spaces, Desktop ordering, and Stage Manager. A third-party app cannot safely recreate those systems through public APIs. Workscene instead provides its own context model over windows it can discover and control.

The default engine is called **Managed windows**. It keeps project contexts on the current Desktop and restores only windows that macOS confirms are there. An experimental setting can link a workspace to a Mission Control shortcut the user already enabled, but Workscene does not claim to identify, create, or reorder macOS Desktops.

A native productivity tool should explain where the operating system remains in charge.

## Shared applications need window-level rules

Hiding an application is easy when every window belongs to the same context. The interesting problem is an application shared across contexts.

If one Safari window belongs to Work and another belongs to Personal, switching cannot hide Safari as a whole. Workscene raises the target windows and leaves the inactive windows from that shared app behind the selection. Applications with no windows in the active context are hidden instead of minimized, so switching does not leave a growing pile of windows in the Dock.

The app recognizes Safari profiles when Safari exposes the relevant controls and labels. It uses Safari’s public Automation interface for window IDs and names only. Chrome, Edge, Brave, Vivaldi, Chromium, and Firefox profiles are matched on a best-effort basis from window-level metadata.

The product stores the profile name where useful, not the full title or URL.

That privacy boundary still allows a rule to distinguish “Personal browser profile” from “Client browser profile.”

## Layouts need to survive display changes

A saved rectangle is not a complete layout model.

Laptop-only work, an external monitor, and a different desk arrangement can all change the coordinate space. Restoring the same absolute positions can leave windows off-screen or stacked badly.

Workscene saves display-relative layout profiles and transforms them when the connected-display arrangement changes. Strongly overlapping fallback or learned layouts are tiled automatically. Choosing **Save Layout** preserves an intentional overlap.

The app can scope activation to every display or only the display under the pointer. Display-scoped switching never hides a whole application, because that would disturb its windows on another display.

For one-off arrangements, window snapping places individual windows into halves, quarters, thirds, or an adjacent display without assigning them to a workspace, and **Restore** returns the previous frame.

The layout model follows the context while respecting the current hardware.

## Resuming a project is more than showing windows

Switching between active contexts is one problem. Coming back to a project tomorrow is another.

**Save & Close** captures a top-level workspace’s layouts first, asks its dedicated apps to quit, closes only the selected Safari profile windows, and minimizes windows in apps that other contexts still use. Resuming rebuilds the saved app set before restoring matched layouts.

When a resume is partial, the app shows restored versus expected window counts and keeps the operation retryable. Exact documents and browser tabs still depend on each application’s own macOS restoration behavior, and the app says so.

Scenes can also carry launch items, such as applications, files, and links, that open when a scene activates without windows. A workspace can rebuild itself after a restart instead of waiting for me to reopen everything by hand.

## Smart Assist makes suggestions explainable

The first-run **Organize My Mac** action creates a workspace structure immediately after Accessibility approval, with assignments and current layouts already saved and a single undo if the result is wrong. The editable organize plan remains available for later changes.

For windows that appear afterwards, the app suggests a destination based on local evidence.

Each suggestion can explain why it matched. A user can accept it, change the destination, dismiss it, or repair a saved matcher that became stale.

Applied changes can be undone, including after relaunch when the workspace structure still matches the recorded operation.

The app can learn from repeated accepted choices and optionally assign a high-confidence destination after the same choice is accepted three times in a row. The auto-assignment stays visible, has one-click undo, and can be disabled per application.

This is a better model for local intelligence than an unexplained “organize everything” button:

- show the plan
- show the evidence
- let the user edit
- record the change
- support undo

## Context switching needs more than one interface

Different transitions need different controls.

A visual app is useful when defining workspaces, assigning windows, or reviewing a layout. A menu-bar switcher is faster for ordinary changes. Numbered shortcuts work when the scene order is familiar. A context-first MRU switcher on `Control-Shift-Space` returns to a workspace’s last-used scene, and `Control-Shift-Return` toggles back to the previous context. A window finder on `Control-Shift-F` helps when I remember the app or title but not the assigned context.

Workscene also supports:

- configurable directional and sequential window-focus shortcuts
- backward and forward scene navigation
- an optional trackpad gesture
- pinned global shortcuts for a specific scene or workspace
- notch and top-edge switchers
- schedules and display-arrangement triggers
- App Intents and native Shortcuts actions
- a validated `workscene://` URL scheme
- a bundled privacy-safe `workscene` CLI

These are not multiple ways to show the same screen. They support different distances between intent and action.

## Automation should not expose the workspace

The CLI can list configured contexts, read the active context, open a workspace or scene, and stream context-change events.

It does not expose window titles, URLs, or document metadata.

The URL scheme accepts a defined set of validated commands. Native Shortcuts actions use dynamic workspace and scene pickers. Apple’s on-device language model can help interpret supported workspace commands when available, with local matching everywhere else.

Automation receives enough information to act without turning the app into an export of everything visible on the desktop.

## Local-first still needs a sync story

Workspace data stays local by default.

Users can export a versioned JSON document and import it on another Mac with merge or replace. Import creates a safety copy first.

Optional iCloud Drive sync uses a privacy-filtered whole document with last-writer-wins behavior. Smart Assist learning data is not synced.

This is intentionally simpler than a custom synchronization service. The app uses the private storage relationship the user already has with the platform and keeps sensitive learning data on the originating Mac.

## The product includes its delivery system

Workscene is a native app, but the complete product also includes:

- an Astro product and changelog site
- a release workflow that signs and notarizes the app from a version tag
- a complete 14-day local trial and one-time license activation
- Sparkle updates for direct downloads, verified with an EdDSA-signed appcast
- Homebrew cask installation and upgrades
- accessibility and browser testing for the website
- privacy-safe diagnostics

The direct download and Homebrew cask install the same complete app. I designed update ownership to follow the install method: Sparkle for direct installs, Homebrew for cask installs.

That detail was there to prevent two update systems from fighting over the same copy.

I archived Workscene in December 2026 and published the finished app as a [free download](https://workscene.santi020k.com/#download). It has every feature unlocked, and leaves out the trial, license activation, iCloud sync, and Sparkle updates, because no more versions are planned.

## Context is more useful than application identity

The central idea behind Workscene is small:

An application name is not enough information to decide whether a window belongs in the current task.

Once the system recognizes individual windows, it can remember meaningful groups, restore their geometry, switch the context, and automate transitions without treating every Safari or editor window as interchangeable.

The implementation is native, local-first, and constrained to supported APIs. Those constraints make the product more honest and more durable.

You can [visit Workscene](https://workscene.santi020k.com/) or read the condensed [portfolio case study](/portfolio/workscene/).
