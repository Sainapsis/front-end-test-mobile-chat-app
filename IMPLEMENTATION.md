## Goals accomplished

- Improve and refactor the architecture of the context and hooks to better support scaling and feature growth.
- Split application contexts by responsibility (chats, users, UI) to reduce cross‑coupling and avoid unnecessary re‑renders.
- Establish architecture and clean‑code standards to guide future feature work (folder structure, naming, layering).
- Add pagination to load older messages alongside FlatList virtualization.
- Add message deletion and editing (when long pressing a message bubble).
- Check if a chat is created before triggering a creation.
- Allow theme switching between light and dark modes.
- Save UI configurations (theme, last selected chat, etc) in AsyncStorage.
- Add identification of user messages for groupchats.
- Order the chats list by last message date.

## Global Context Architecture notes.

- Having all chat data in a single global context forces the entire app to re‑render whenever messages change, which does not scale well. A dedicated chat state layer (separate context or external store) keeps updates localized to chat‑related screens.

- Chat applications typically maintain a long‑lived connection to a chat backend (for example via WebSockets), so isolating chat concerns in their own module makes it easier to evolve real‑time logic without impacting the rest of the app.

- Introducing an explicit API layer decouples the UI from the data source, whether that is a local database, a monolith, or multiple microservices; for the exercise this layer is wired directly to the mock database.

## Approaches to the solutions and line of thinking.

Based on the information I was given of the company, and the context in which the team is working right now, I decided to implement the **Feature-Driven modular architecture** with a clear separation of concerns between the different layers of the app. In a real-world project (such as the case of the company) this will allow the team to work more efficiently and reduce the time needed to develop new features or fix bugs, and even testing will take less time.

The original context centralised concerns such as data fetching, database checks, and caching into a single provider, which harms scalability, testability, and performance due to broad re‑render cascades. To address this, the architecture now separates responsibilities into focused layers.​

After some thinking and investigation of the possible options to refactor this context I came to the following separation of responsabilities:

1. **Server Data Layer (TanStack Query)**
  - Encapsulates all data access and caching for chats, users, and other entities, currently backed by the local database.
  - Exposes small, composable hooks per feature (for example useChatsServer, useUsersServer) so components do not know about the underlying storage.

2. **UI State Layer (Zustand)**
  - Manages view‑level state such as selected chat, input values, and UI preferences in a dedicated store.
  - Uses selectors to avoid re‑rendering components when unrelated server data changes, keeping chat interactions responsive.

Each feature (chats, users, settings, etc.) owns its own API hooks and UI state module, which keeps boundaries clear while still allowing controlled communication between layers and components.

![alt text](architecture-diagram.png)

For this proccess of migration, I used AI-assistance to generate the basic functions and types needed for the new architecture, and then I refactored and improved the code to fit the needs of the project.

Once this separation of concerns was done and the new architecture was working properly, I was able to continue with the development of the selected features and bugs fixes.

## DEVELOPMENT NOTES

- A personal preference is to separate each module, or hook, or types/interfaces in their own files to have smaller parts of the code, that way is a easier to follow the Single-Responsability principle.

- The main objective of this exercise was to provide an architecture that is easier to scale and closer to a production‑ready setup, so UI changes were kept intentionally minimal.

- Given the time constraints, UI‑level error handling and comprehensive test coverage were intentionally limited, but the architecture is designed to accommodate them (centralised error handling, more granular hook tests) as next steps.

## Future impromevents

##### **(What I would do with more time)**

- Add loading and skeleton states wired to the existing TanStack Query layer.
- Expand tests around custom hooks and data flows, especially for offline behaviour and edge cases in the local database integration.
- Introduce centralized error reporting and user‑facing error boundaries built on top of the current layering.
