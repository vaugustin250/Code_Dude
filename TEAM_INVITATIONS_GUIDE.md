# 🎉 Team Invitations System - Complete Guide

## Overview

CodeDude has a complete team invitation system that allows project owners to:
- ✉️ Send team invitations via email
- 🎯 Accept/Reject invitations in the app (not via email links)
- 👥 Manage pending, accepted, and rejected invitations
- 📊 View invitation history and statistics

## Architecture

### Database Models

#### Invitation Schema
```javascript
{
  projectId: ObjectId,          // Reference to project
  projectName: String,          // Project name (cached)
  invitedBy: ObjectId,          // User who sent invitation
  invitedByName: String,        // Cached inviter name
  email: String,                // Recipient email (lowercase)
  userId: ObjectId,             // User ID (populated when accepted)
  role: String,                 // 'viewer', 'editor', 'admin'
  status: String,               // 'pending', 'accepted', 'rejected', 'revoked'
  invitationToken: String,      // Unique token (for future use)
  createdAt: Date,              // When invitation was sent
  updatedAt: Date               // When status changed
}
```

## API Endpoints

### 1. Send Invitation
**POST** `/api/chat/project/:projectId/members/invite`

**Request Body:**
```json
{
  "email": "teammate@example.com",
  "role": "editor"
}
```

**Response (200):**
```json
{
  "message": "Invitation sent successfully",
  "invitation": {
    "id": "invitation_id",
    "email": "teammate@example.com",
    "role": "editor",
    "projectId": "project_id",
    "status": "pending",
    "invitedBy": "Inviter Name",
    "createdAt": "2026-02-07T..."
  }
}
```

**Features:**
- ✉️ Sends email notification to recipient
- 🚫 Prevents duplicate pending invitations
- 🛡️ Only project owner can send invitations
- 👤 Works with existing and new users

### 2. Get My Invitations
**GET** `/api/chat/invitations`

**Response (200):**
```json
{
  "invitations": [
    {
      "_id": "invitation_id",
      "projectId": {
        "_id": "project_id",
        "name": "My Project"
      },
      "projectName": "My Project",
      "email": "user@example.com",
      "role": "editor",
      "status": "pending",
      "invitedByName": "John Doe",
      "createdAt": "2026-02-07T..."
    }
  ]
}
```

**Features:**
- 📬 Shows only pending invitations for logged-in user
- Filters by user's email automatically
- Shows detailed project information

### 3. Accept Invitation
**POST** `/api/chat/invitation/:invitationId/accept`

**Response (200):**
```json
{
  "message": "Invitation accepted",
  "project": {
    "id": "project_id",
    "name": "My Project",
    "role": "editor"
  }
}
```

**Features:**
- ✅ Adds user to project members
- Updates invitation status to "accepted"
- 📧 Sends notification email to inviter
- Verifies user email matches invitation email

### 4. Reject Invitation
**POST** `/api/chat/invitation/:invitationId/reject`

**Response (200):**
```json
{
  "message": "Invitation rejected"
}
```

**Features:**
- ❌ Marks invitation as rejected
- Does NOT add user to project
- User can still accept later if re-invited

### 5. Get Sent Invitations (Owner Only)
**GET** `/api/chat/project/:projectId/sent-invitations`

**Response (200):**
```json
{
  "invitations": [
    {
      "id": "invitation_id",
      "email": "teammate@example.com",
      "role": "editor",
      "status": "pending",
      "invitedBy": "Your Name",
      "createdAt": "2026-02-07T...",
      "acceptedAt": null
    }
  ],
  "total": 5,
  "pending": 2,
  "accepted": 3,
  "rejected": 0
}
```

**Features:**
- 📊 View all invitations sent from your project
- Statistics: pending, accepted, rejected counts
- Shows acceptance timestamps

### 6. Revoke Invitation (Owner Only)
**DELETE** `/api/chat/invitation/:invitationId/revoke`

**Response (200):**
```json
{
  "message": "Invitation revoked",
  "invitation": {
    "id": "invitation_id",
    "email": "teammate@example.com",
    "status": "revoked"
  }
}
```

**Features:**
- 🔄 Only works for pending invitations
- Prevents user from accepting if revoked
- Marks status as "revoked"

## Frontend Components

### InvitationManager Component
Complete component for managing team invitations.

**Location:** `frontend/src/components/InvitationManager.jsx`

**Props:**
```jsx
<InvitationManager 
  projectId={projectId}
  isProjectOwner={true}
/>
```

**Features:**
- 📬 Received Invitations Tab
  - Shows all pending invitations for current user
  - Accept/Reject buttons
  - Project name, role, and inviter information
  
- 📨 Send Invitations Tab (Owner Only)
  - Email input and role selector
  - Send invitation form
  - Invitation history with status tracking
  - Revoke button for pending invitations
  - Statistics: pending, accepted, rejected

**Styling:**
- Tailwind CSS with dark theme
- Responsive design
- Icons from lucide-react
- Status-based color coding

### InvitationBanner Component
Floating notification banner for new invitations.

**Location:** `frontend/src/components/InvitationBanner.jsx`

**Usage:**
```jsx
<InvitationBanner 
  onInvitationCount={(count) => setNotificationCount(count)}
/>
```

**Features:**
- 🔔 Auto-fetches invitations every 30 seconds
- Animated notification cards
- Quick Accept/Reject buttons
- Shows invitation details
- Notifies parent component of pending count

## Email Service

### Configuration

The email service uses Nodemailer for sending invitations.

**Environment Variables (`.env`):**
```env
# Email Configuration (Optional - for production)
EMAIL_ENABLED=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
FRONTEND_URL=http://localhost:5173
```

**Features:**
- 📧 Sends HTML-formatted invitation emails
- Works in development mode without real email (logs to console)
- Production mode uses Gmail SMTP
- Sends acceptance notifications to inviters
- Email signing with project owner name

### Email Templates

#### Invitation Email
- Professional HTML design with gradient header
- Project name and role information
- Call to action directing to CodeDude dashboard
- Emphasizes in-app acceptance (no email links needed)

#### Acceptance Notification Email
- Confirms that invitee accepted
- Shows invitee name and project
- Encourages immediate collaboration

## Integration Steps

### 1. Add to Project View/Dashboard

```jsx
import InvitationManager from './components/InvitationManager';

function ProjectView({ projectId, userId }) {
  const isOwner = checkIfOwner(userId, projectId);

  return (
    <div>
      {/* Other project components */}
      <InvitationManager 
        projectId={projectId}
        isProjectOwner={isOwner}
      />
    </div>
  );
}
```

### 2. Add Banner to App Layout

```jsx
import InvitationBanner from './components/InvitationBanner';

function App() {
  const [invitationCount, setInvitationCount] = useState(0);

  return (
    <div>
      {/* Nav badge showing invitation count */}
      {invitationCount > 0 && (
        <span className="badge">{invitationCount}</span>
      )}
      
      {/* Main app content */}
      <InvitationBanner onInvitationCount={setInvitationCount} />
    </div>
  );
}
```

## User Flows

### For Project Owner (Send Invitation)

```
1. Navigate to Project Settings/Team tab
2. Click "Send Invitation" button
3. Enter team member's email
4. Select role (Viewer, Editor, Admin)
5. Click "Send Invitation"
   ↓
6. Email sent to recipient
7. Invitation recorded in database
8. Can view pending invitations with status
9. Can revoke pending invitations
10. Receives email when invitation accepted
```

### For Team Member (Receive Invitation)

```
1. Receives invitation email
2. Logs into CodeDude app
3. Sees notification banner:
   - Project name
   - Role offered
   - Inviter name
4. Clicks "Accept" or "Reject"
   ↓
5. If Accept:
   - Added to project members
   - Invitation marked accepted
   - Inviter receives notification
   - Redirects to project
   
6. If Reject:
   - Invitation marked rejected
   - Not added to project
   - Can accept later if re-invited
```

## Socket.io Events (Future Enhancement)

Ready for real-time updates:

```javascript
// Server broadcasts to project members
io.to(`project-${projectId}`).emit('invitation-sent', {
  email: 'user@example.com',
  role: 'editor',
  invitedBy: 'John Doe'
});

// Notify inviter when accepted
io.to(`user-${inviterId}`).emit('invitation-accepted', {
  user: 'Jane Doe',
  project: 'My Project'
});
```

## Status Definitions

| Status | Meaning | Actions | Color |
|--------|---------|---------|-------|
| **pending** | Waiting for response | Accept/Reject | Yellow ⏳ |
| **accepted** | User joined project | View | Green ✅ |
| **rejected** | User declined | Re-invite | Red ❌ |
| **revoked** | Owner cancelled | None | Gray 🔄 |

## Security Considerations

✅ **Implemented:**
- JWT authentication required for all endpoints
- Email verification (user's email must match invitation)
- Owner-only restrictions for sending/revoking
- Duplicate invitation prevention
- Role-based permissions

✅ **Future Enhancements:**
- Email verification tokens
- Invitation expiration (7 days?)
- Rate limiting on invitations
- Bulk invite from CSV
- Domain-based auto-invitations

## Error Handling

**Common Error Scenarios:**

1. **Invalid Email**
   ```
   400: Invalid email address
   ```

2. **User Already Member**
   ```
   400: User is already a member
   ```

3. **Duplicate Pending Invitation**
   ```
   400: Invitation already sent to this email
   ```

4. **Not Project Owner**
   ```
   403: Only project owner can invite members
   ```

5. **Email Mismatch on Accept**
   ```
   403: This invitation is not for you
   ```

## Testing Checklist

- [ ] Send invitation as project owner
- [ ] Receive email notification (check terminal if EMAIL_ENABLED=false)
- [ ] See invitation in received invitations list
- [ ] Accept invitation
  - [ ] Added to project members
  - [ ] Invitation marked accepted
  - [ ] Inviter receives notification
  - [ ] Redirected to project dashboard
- [ ] Reject invitation
  - [ ] Not added to members
  - [ ] Invitation marked rejected
  - [ ] Can still accept later
- [ ] Revoke pending invitation as owner
  - [ ] Can't accept after revoke
  - [ ] Status shows "revoked"
- [ ] View sent invitations as owner
  - [ ] Statistics accurate
  - [ ] Filter by status works
  - [ ] Acceptance dates show correctly

## Troubleshooting

### Invitations not appearing
1. Clear browser cache
2. Check if email matches user account
3. Verify project ownership

### Emails not sending
1. Check `EMAIL_ENABLED` in `.env`
2. Verify Gmail credentials
3. Check app-specific password (Gmail requires this)
4. Look at terminal logs for errors

### Accept button not working
1. Verify backend running on port 5000
2. Check API endpoint paths
3. Look at browser console for errors
4. Verify JWT token is valid

## Configuration Reference

### Default Roles
- **Viewer**: Read-only access
- **Editor**: Can create/modify code
- **Admin**: Full project control

### Email Service
- **Development**: Logs to console (no real emails)
- **Production**: Uses Gmail SMTP
- **Retry Logic**: Built-in for failed sends

## Performance Notes

- Invitations cached per project
- Email addresses lowercased for consistency
- Unique constraint on invitation token
- Indexes on projectId and email for fast lookup
- Auto-refresh every 30 seconds in banner

## Future Enhancements

🚀 **Planned Features:**
- [ ] Invitation templates
- [ ] Bulk invitations via CSV
- [ ] Invitation expiration
- [ ] OAuth-based auto-joining for same domain
- [ ] Role customization
- [ ] Invite analytics
- [ ] Email verification workflow
- [ ] Invitation scheduling

---

**Last Updated:** February 7, 2026  
**Status:** ✅ Production Ready  
**Version:** 1.0.0
