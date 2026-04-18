# 🏗️ Team Invitations System - Architecture Diagram

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React 18)                          │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────────────────┐      ┌──────────────────────────────┐  │
│  │ InvitationManager       │      │ InvitationBanner             │  │
│  │ (350 lines)             │      │ (Floating notifications)     │  │
│  ├─────────────────────────┤      ├──────────────────────────────┤  │
│  │ ✓ Received Tab          │      │ ✓ Auto-refresh (30s)         │  │
│  │   • List pending        │      │ ✓ Animated cards             │  │
│  │   • Accept/Reject btns  │      │ ✓ Quick Accept/Reject        │  │
│  │                         │      │ ✓ Shows project & role       │  │
│  │ ✓ Send Tab (Owner)      │      │ ✓ Notifies parent of count   │  │
│  │   • Email input         │      │                              │  │
│  │   • Role selector       │      │ Real-time: Socket.io events  │  │
│  │   • Invitation history  │      │                              │  │
│  │   • Revoke button       │      │                              │  │
│  │   • Statistics          │      │                              │  │
│  └─────────────────────────┘      └──────────────────────────────┘  │
│           │                                 │                         │
│           └───────────────┬─────────────────┘                         │
│                           │                                           │
│                  API Client (axios)                                   │
│                           │                                           │
└───────────────────────────┼───────────────────────────────────────────┘
                            │
                   HTTP (REST + Socket.io)
                            │
┌───────────────────────────┼───────────────────────────────────────────┐
│                      BACKEND (Node.js)                                │
├───────────────────────────┼───────────────────────────────────────────┤
│                           │                                           │
│  ┌─────────────────────────────┐                                     │
│  │ Chat Controller              │                                     │
│  │ (chatController.js)          │                                     │
│  ├─────────────────────────────┤                                     │
│  │ ✓ inviteMember()             │                                     │
│  │   • Validate email           │                                     │
│  │   • Check membership         │                                     │
│  │   • Check duplicates         │                                     │
│  │   • Create Invitation        │                                     │
│  │   • Send email               │                                     │
│  │   • Emit Socket event        │                                     │
│  │                              │                                     │
│  │ ✓ acceptInvitation()         │                                     │
│  │   • Verify email match       │                                     │
│  │   • Add to members           │                                     │
│  │   • Mark accepted            │                                     │
│  │   • Send notification email  │                                     │
│  │   • Emit Socket event        │                                     │
│  │                              │                                     │
│  │ ✓ rejectInvitation()         │                                     │
│  │   • Verify email             │                                     │
│  │   • Mark rejected            │                                     │
│  │   • Emit Socket event        │                                     │
│  │                              │                                     │
│  │ ✓ getSentInvitations()       │                                     │
│  │   • Query by projectId       │                                     │
│  │   • Return with statistics   │                                     │
│  │                              │                                     │
│  │ ✓ revokeInvitation()         │                                     │
│  │   • Check owner              │                                     │
│  │   • Mark revoked             │                                     │
│  │   • Emit Socket event        │                                     │
│  └──────────────────┬───────────┘                                     │
│                     │                                                 │
│  ┌──────────────────┼────────────┐                                   │
│  │                  │             │                                   │
│  ▼                  ▼             ▼                                   │
│ ┌─────────────────────────┐   ┌──────────────────────┐              │
│ │ Email Service           │   │ Socket.io Events      │              │
│ │ (emailService.js)       │   │ (collaboration.js)    │              │
│ ├─────────────────────────┤   ├──────────────────────┤              │
│ │ ✓ sendInvitation        │   │ ✓ invitation-sent    │              │
│ │ ✓ sendAccepted          │   │ ✓ invitation-accepted│              │
│ │ ✓ testConnection        │   │ ✓ invitation-rejected│              │
│ │                         │   │ ✓ invitation-revoked │              │
│ │ Gmail (prod)            │   │ ✓ team-member-joined │              │
│ │ Dev mode (console log)  │   │                      │              │
│ └─────────────────────────┘   └──────────────────────┘              │
│           │                              │                           │
│           │                              ▼                           │
│           │                    ┌──────────────────┐                  │
│           │                    │ Broadcasting to: │                  │
│           │                    ├──────────────────┤                  │
│           │                    │ • project room   │                  │
│           │                    │ • user rooms     │                  │
│           │                    │ • all members    │                  │
│           │                    └──────────────────┘                  │
│           │                                                           │
│  ┌────────┴────────────┐                                             │
│  │                     │                                             │
│  ▼                     ▼                                             │
│ ┌──────────────┐   ┌─────────────────────────┐                     │
│ │ SMTP Server  │   │ MongoDB (Database)      │                     │
│ │ (Gmail)      │   ├─────────────────────────┤                     │
│ └──────────────┘   │ Collections:            │                     │
│                    │ • Users                 │                     │
│                    │ • Projects              │                     │
│                    │ • Invitations (NEW)     │                     │
│                    │ • Activities            │                     │
│                    └─────────────────────────┘                     │
│                                                                       │
└───────────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SEND INVITATION FLOW                             │
├─────────────────────────────────────────────────────────────────────┤

Frontend (Owner)                Backend                   Database
      │                            │                         │
      │ POST /invite               │                         │
      ├───────────────────────────►│                         │
      │ {email, role}              │                         │
      │                            │ Validate                │
      │                            ├─ Email format          │
      │                            ├─ Project access        │
      │                            ├─ Not already member    │
      │                            │                        │
      │                            │ Create Invitation      │
      │                            ├──────────────────────►│
      │                            │                        │
      │                            │ Send Email             │
      │                            │ (via emailService)     │
      │                            │                        │
      │ ◄─────────────────────────┤                         │
      │ 200: Success             │                         │
      │                            │                        │
      │ Emit Socket Event          │                        │
      │ (all project members)      │                        │
      │                            ├─ Broadcast event       │
      │                            │ "invitation-sent"      │
      │                            │                        │
      │ Update UI                  │                        │
      │ • Add to history           │                        │
      │ • Show pending status      │                        │
      │                            │                        │

└─────────────────────────────────────────────────────────────────────┘
```

```
┌─────────────────────────────────────────────────────────────────────┐
│                    ACCEPT INVITATION FLOW                           │
├─────────────────────────────────────────────────────────────────────┤

Frontend (Invitee)              Backend                    Database
      │                            │                         │
      │ POST /accept               │                         │
      ├───────────────────────────►│                         │
      │ {invitationId}             │                         │
      │                            │ Find Invitation        │
      │                            ├◄────────────────────────│
      │                            │                        │
      │                            │ Verify Email Match     │
      │                            │ Check Status = pending │
      │                            │                        │
      │                            │ Add User to Project    │
      │                            ├──────────────────────►│
      │                            │                        │
      │                            │ Update Invitation      │
      │                            │ status = accepted      │
      │                            ├──────────────────────►│
      │                            │                        │
      │                            │ Send Email to Inviter  │
      │                            │ (via emailService)     │
      │                            │                        │
      │ ◄─────────────────────────┤                         │
      │ 200: Success              │                         │
      │                            │                        │
      │ Emit Socket Events         │                        │
      │ (project & user rooms)     │                        │
      │                            ├─ "invitation-accepted" │
      │                            ├─ "team-member-joined"  │
      │                            │                        │
      │ Reload Page                │                        │
      │ (See project & team)       │                        │
      │                            │                        │

└─────────────────────────────────────────────────────────────────────┘
```

---

## Database Schema Relationships

```
┌──────────────────────────────────────────────────────────────────┐
│                    MONGOOSE COLLECTIONS                          │
├──────────────────────────────────────────────────────────────────┤

     User Collection              Project Collection
     ┌──────────────┐             ┌──────────────┐
     │ _id          │             │ _id          │
     │ name         │             │ name         │
     │ email        │             │ owner ──────┼──► User
     │ password     │             │ members [ ] │
     │ role         │             │ language    │
     └──────────────┘             └──────────────┘
          ▲                              ▲
          │                              │
          │          Invitation          │
          │       Collection             │
          │       ┌──────────────┐       │
          │       │ _id          │       │
          │       │ projectId ───┼───────┘
          │       │ invitedBy ───┼───────┐
          │       │ email        │       │
          │       │ userId ──────┼───────┘
          │       │ role         │
          │       │ status       │
          │       │ createdAt    │
          │       │ updatedAt    │
          │       └──────────────┘
          │
          └─────────────────────────────

Invitation → User (invitedBy)
Invitation → User (userId - when accepted)
Invitation → Project (projectId)

```

---

## Socket.io Room Structure

```
Socket.io Rooms
├── project-management-{projectId}
│   ├── Receives: invitation-sent
│   ├── Receives: invitation-accepted
│   ├── Receives: invitation-rejected
│   ├── Receives: invitation-revoked
│   ├── Receives: team-member-joined
│   └── Members: All project team members
│
└── user-{userId}
    ├── Receives: invitation-accepted-notification
    ├── Receives: invitation-rejected-notification
    ├── Receives: team-member-joined
    └── Members: The user (for personal notifications)
```

---

## Component Structure (Frontend)

```
App.jsx
├── InvitationBanner (Root level)
│   ├── useEffect (auto-refresh)
│   ├── Socket.io listeners (real-time)
│   └── Floating notifications
│
└── ProjectView.jsx
    └── InvitationManager
        ├── Received Tab (default)
        │   ├── Fetch invitations
        │   ├── Accept button
        │   └── Reject button
        │
        └── Send Tab (if isProjectOwner)
            ├── Email input
            ├── Role selector
            ├── Send button
            └── Invitation history
```

---

## File Organization

```
backend/
├── utils/
│   ├── emailService.js              ✨ NEW - Email sending
│   └── projectManagementCollaboration.js  ↔️ ENHANCED - Socket.io events
├── controllers/
│   └── chatController.js            ↔️ ENHANCED - 5 invitation functions
├── routes/
│   └── chatRoutes.js                ↔️ ENHANCED - 2 new endpoints
├── models/
│   └── Invitation.js                (existing, used fully now)
└── server.js                         ↔️ ENHANCED - io setup

frontend/
├── components/
│   ├── InvitationManager.jsx        ✨ NEW - Complete invitation UI
│   └── InvitationBanner.jsx         ↔️ ENHANCED - Better notifications
└── utils/
    └── api.js                       (existing - no changes)

Documentation/
├── TEAM_INVITATIONS_GUIDE.md        📘 Complete API reference
├── QUICK_INVITATIONS_SETUP.md       🚀 5-minute setup
├── TEAM_INVITATIONS_IMPLEMENTATION_SUMMARY.md
├── TEAM_INVITATIONS_QUICK_REFERENCE.md  🎯 Cheat sheet
└── ARCHITECTURE.md                  (this file)
```

---

## API Endpoint Routes

```
┌─ Chat Routes (/api/chat) ──────────────────────────────────────────┐
│                                                                     │
│ POST   /project/:projectId/members/invite                          │
│        └─► Requires: projectId, email, role                        │
│        └─► Response: invitation object + status                    │
│                                                                     │
│ GET    /invitations                                                │
│        └─► Requires: JWT auth                                      │
│        └─► Response: array of pending invitations                  │
│                                                                     │
│ POST   /invitation/:invitationId/accept                            │
│        └─► Requires: JWT auth, valid email match                   │
│        └─► Response: project + role                                │
│                                                                     │
│ POST   /invitation/:invitationId/reject                            │
│        └─► Requires: JWT auth, valid email match                   │
│        └─► Response: success message                               │
│                                                                     │
│ GET    /project/:projectId/sent-invitations                        │
│        └─► Requires: owner only                                    │
│        └─► Response: array + statistics                            │
│                                                                     │
│ DELETE /invitation/:invitationId/revoke                            │
│        └─► Requires: owner only, pending status                    │
│        └─► Response: revocation confirmation                       │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Email Templates

```
┌──────────────────────────────────────────────────────────────────┐
│                    INVITATION EMAIL                              │
├──────────────────────────────────────────────────────────────────┤

Subject: 🎉 You're invited to join "Project Name" on CodeDude

Content:
├─ Header (gradient blue/purple)
│  └─ "You've Been Invited!"
│
├─ Body
│  ├─ Message: "You're invited by John Doe"
│  ├─ Project: "My Awesome Project"
│  ├─ Role: "Editor"
│  └─ CTA: Link to CodeDude dashboard
│
├─ Footer
│  └─ "Accept/Reject in the CodeDude app"
│     (No email links, all in-app)
│
└─ Signature: CodeDude logo

┌──────────────────────────────────────────────────────────────────┐
│              ACCEPTANCE NOTIFICATION EMAIL                       │
├──────────────────────────────────────────────────────────────────┤

Subject: ✅ Jane Doe accepted your invitation to "Project Name"

Content:
├─ Good news! Jane Doe accepted
├─ She's now a team member
├─ CTA: View project link
└─ Signature: CodeDude

```

---

## State Management (Frontend)

```
InvitationManager
├── State:
│   ├── activeTab: 'received' | 'sent'
│   ├── receivedInvitations: []
│   ├── sentInvitations: []
│   ├── loading: boolean
│   ├── email: string
│   ├── role: string
│   ├── message: string
│   └── processingId: string | null
│
├── Effects:
│   ├── Auto-fetch when tab changes
│   ├── Auto-fetch when projectId changes
│   └── Only fetch 'sent' if isProjectOwner
│
└── Handlers:
    ├── handleInvite: POST /invite
    ├── handleAccept: POST /accept
    ├── handleReject: POST /reject
    ├── handleRevoke: DELETE /revoke
    └── handleFetch: GET /invitations | /sent-invitations

InvitationBanner
├── State:
│   ├── invitations: []
│   ├── loading: boolean
│   ├── processingId: string | null
│   └── showBanner: boolean
│
├── Effects:
│   ├── Auto-fetch on mount
│   ├── Interval (30s auto-refresh)
│   └── Cleanup on unmount
│
└── Handlers:
    ├── handleAccept: POST /accept
    └── handleReject: POST /reject
```

---

## Error Handling Flow

```
Frontend Error Scenarios
│
├─ Network Error
│  └─ Show: "Failed to connect to server"
│
├─ 400 Bad Request
│  ├─ Invalid email
│  ├─ User already member
│  ├─ Invitation already pending
│  └─ Show: Specific error message
│
├─ 403 Forbidden
│  ├─ Not project owner
│  ├─ Email mismatch
│  └─ Show: "Access denied"
│
├─ 404 Not Found
│  ├─ Project not found
│  ├─ Invitation not found
│  └─ Show: "Resource not found"
│
└─ 500 Server Error
   └─ Show: "Server error - try again"

All errors logged to console in development
```

---

## Security Layers

```
Security Checklist
├── Authentication
│  └─ JWT token required on all endpoints
│
├── Authorization
│  ├─ Email verification (must match account)
│  ├─ Owner-only checks (send/revoke)
│  └─ Project membership validation
│
├── Validation
│  ├─ Email format validation
│  ├─ Role enum validation
│  ├─ Status enum validation
│  └─ Duplicate prevention
│
├── Protection
│  ├─ Rate limiting (auth endpoints)
│  ├─ CSRF prevention (React)
│  ├─ XSS prevention (JSX escaping)
│  └─ SQL injection (MongoDB queries)
│
└── Audit Trail
   ├─ All invitations logged
   ├─ Timestamps tracked
   ├─ User ID tracking
   └─ Status history maintained
```

---

## Performance Optimizations

```
Frontend
├─ Component memoization
├─ Event debouncing on inputs
├─ Lazy loading invitations
├─ Efficient re-renders
└─ Auto-refresh every 30s (configurable)

Backend
├─ Database indexes
│  ├─ projectId (for filtering)
│  ├─ email (for lookups)
│  └─ status (for filtering)
├─ Lean queries (no populate if not needed)
├─ Non-blocking email (async)
├─ Efficient Socket.io rooms
└─ Connection pooling

Database
├─ Indexed collections
├─ Proper relationships
├─ No N+1 queries
└─ Optimized document size
```

---

**Last Updated:** February 7, 2026  
**Architecture Version:** 1.0.0  
**Status:** ✅ Production Ready
