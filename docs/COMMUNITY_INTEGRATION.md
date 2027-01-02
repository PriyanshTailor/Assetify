# Community, Mentors and Webinars

## Routes implemented

- `/community` and `/community/[threadId]` — community feed and thread entry states.
- `/community/case-studies` — anonymised case-study library entry state.
- `/mentors`, `/mentors/[mentorId]`, and `/mentors/bookings` — directory, profile and private booking-history entry states.
- `/webinars` and `/webinars/[webinarId]` — webinar catalogue and detail entry states.

The current repository contains no community API routes, service adapters, or seed records for these modules. The pages clearly show unavailable states and do not substitute Stitch's display-only examples for published discussion, case-study, mentor or webinar data. Consequently the UI does not claim that a post, reply, vote, report, booking or registration succeeded.

## MongoDB v2 mapping

| Collection | Product use | Server requirements |
|---|---|---|
| `forum_threads` | Published discussion feed and owned thread records | Learners may read only `published`; create is authenticated, rate limited and moderation-controlled. |
| `forum_replies` | Thread replies, expert answers and upvote totals | Read visible replies only; enforce thread visibility, abuse limits and idempotent vote updates. |
| `content_reports` | Reports about threads, replies and webinar questions | Create for authenticated reporter; staff-only review fields and moderation actions. |
| `peer_case_studies` | Anonymised educational case studies | Publish only reviewed, anonymised records; omit or aggregate identifying asset details and personal information. |
| `mentors` | Mentor directory and profiles | Learner-visible records must be active and verified; never infer verification from UI state. |
| `mentor_availability_slots` | Live bookable mentor slots | Read from the server and re-check atomically while reserving. |
| `mentor_bookings` | Learner and mentor booking records | Verify learner/mentor ownership per operation; unique `slotId` reservation must prevent double booking. Keep `sessionNotes` private to authorised participants. |
| `webinars` | Upcoming, live and replay sessions | Publish only authorised records; validate safe stream and replay URLs and status/time transitions. |
| `webinar_registrations` | User registration and reminders | Enforce unique `(webinarId, userId)` and ownership; handle capacity and cancellation on the server. |
| `webinar_questions` | Moderated webinar Q&A | Enforce attendee access, question moderation, safe rendering and server-side upvote de-duplication. |

## Security and backend dependencies

No endpoint paths are asserted because none are verified in the repository. First-party contracts are required for feed/search/detail, discussion/reply/upvote/report, case-study publishing, mentor directory/availability/booking/history/cancellation, and webinar read/register/reminder/question operations.

All user content must be escaped at render time and validated on the server. Moderation permissions, mentor verification, booking ownership, slot reservation, registration uniqueness, and private notes access must be enforced server-side. Add spam controls, abuse reporting, audit events for moderator actions, safe URL validation and appropriate rate limiting before enabling these actions in production.
