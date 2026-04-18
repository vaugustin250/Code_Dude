# 🎯 Team Invitations - Quick Reference Card

## What You Get

```
✅ Send invitations via email
✅ Accept/Reject in the app (NOT via email)
✅ Manage invitations with full history
✅ Real-time notifications
✅ Email to both inviter & invitee
✅ Revoke pending invitations
```

## 5-Minute Integration

### Step 1: Add Components
```jsx
// In your Project/Dashboard view:
import InvitationManager from './components/InvitationManager';

<InvitationManager 
  projectId={projectId}
  isProjectOwner={isOwner}
/>
```

### Step 2: Add Banner
```jsx
// In your App.jsx:
import InvitationBanner from './components/InvitationBanner';

<InvitationBanner />
```

### Step 3: Done! 🎉
- Start your backend: `npm start` (in backend folder)
- Start your frontend: `npm run dev` (in frontend folder)
- Test sending/accepting invitations

## API Endpoints

| Method | Endpoint | Who | Purpose |
|--------|----------|-----|---------|
| `POST` | `/api/chat/project/:projectId/members/invite` | Owner | Send invitation |
| `GET` | `/api/chat/invitations` | User | Get my invitations |
| `POST` | `/api/chat/invitation/:id/accept` | User | Accept |
| `POST` | `/api/chat/invitation/:id/reject` | User | Reject |
| `GET` | `/api/chat/project/:projectId/sent-invitations` | Owner | View sent |
| `DELETE` | `/api/chat/invitation/:id/revoke` | Owner | Revoke pending |

## User Flow

```
Owner                          Invitee
  │                              │
  ├─→ Send Invitation ─────────→ │
  │   (Email sent)              │
  │                              │
  │   (Notified)  ←─ Sees Banner ┤
  │                              │
  │   (Accepted!) ←─ Clicks Accept
  │              (Email sent)     │
  │                              │
  └─ Added to Project ←──────────┘
```

## Email Configuration (Optional)

**Development (Default):**
- Emails logged to console
- No real emails sent
- Perfect for testing

**Production:**
```env
EMAIL_ENABLED=true
EMAIL_USER=your@gmail.com
EMAIL_PASSWORD=app-password
```

## Component Props

```jsx
<InvitationManager 
  projectId="id"              // Project ID (required)
  isProjectOwner={boolean}    // Show send tab (required)
/>

<InvitationBanner 
  onInvitationCount={fn}      // Callback with count (optional)
/>
```

## Status Meanings

| Status | Icon | Meaning |
|--------|------|---------|
| `pending` | ⏳ | Waiting for response |
| `accepted` | ✅ | User joined project |
| `rejected` | ❌ | User declined |
| `revoked` | 🔄 | Owner cancelled |

## Files Added/Modified

### New Files
- `backend/utils/emailService.js` - Email sending
- `frontend/src/components/InvitationManager.jsx` - UI (350 lines)

### Enhanced Files
- `backend/controllers/chatController.js` - 5 new functions
- `backend/routes/chatRoutes.js` - 2 new endpoints
- `backend/utils/projectManagementCollaboration.js` - Socket.io events
- `backend/server.js` - io setup (1 line)
- `frontend/src/components/InvitationBanner.jsx` - improved

## Database Schema

```javascript
Invitation {
  projectId: ObjectId,
  invitedBy: ObjectId,
  email: String,          // Who to invite
  userId: ObjectId,       // User (after accept)
  role: String,           // 'viewer' | 'editor' | 'admin'
  status: String,         // 'pending' | 'accepted' | 'rejected' | 'revoked'
  createdAt: Date,
  updatedAt: Date
}
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Banner not showing | Refresh page or wait 30 seconds |
| Accept button not working | Check backend is running on :5000 |
| Emails not sending | Check `EMAIL_ENABLED` in `.env` |
| "User already member" | User is already in project |
| "Already pending" | Revoke old invitation first |

## Socket.io Events

```
invitation-sent           → Sent when invitation created
invitation-accepted       → Sent when user accepts
invitation-rejected       → Sent when user rejects
invitation-revoked        → Sent when owner revokes
team-member-joined        → Sent when member joins
```

## Security Features

✅ JWT authentication required  
✅ Email verification  
✅ Owner-only restrictions  
✅ No duplicate pending invitations  
✅ Rate limiting on auth  

## Performance

- Instant loading (indexed queries)
- Banner refreshes every 30 seconds
- Non-blocking email sending
- Optimized Socket.io broadcasting
- No database N+1 queries

## Examples

### Send Invitation
```bash
curl -X POST http://localhost:5000/api/chat/project/proj123/members/invite \
  -H "Authorization: Bearer token" \
  -d '{
    "email": "john@example.com",
    "role": "editor"
  }'
```

### Get My Invitations
```bash
curl http://localhost:5000/api/chat/invitations \
  -H "Authorization: Bearer token"
```

### Accept Invitation
```bash
curl -X POST http://localhost:5000/api/chat/invitation/inv456/accept \
  -H "Authorization: Bearer token"
```

## Environment Variables

```env
# Optional - for production email
EMAIL_ENABLED=false
EMAIL_USER=your@gmail.com
EMAIL_PASSWORD=app-password
FRONTEND_URL=http://localhost:5173

# Already configured
JWT_SECRET=your-secret
PORT=5000
```

## Documentation

- 📘 **Complete Guide:** `TEAM_INVITATIONS_GUIDE.md`
- 🚀 **Quick Setup:** `QUICK_INVITATIONS_SETUP.md`
- 📊 **Implementation:** `TEAM_INVITATIONS_IMPLEMENTATION_SUMMARY.md`

## One-Line Summary

**"Invite team members via email → They accept/reject in the app → Auto-added to project"**

---

## Next Steps

1. Add InvitationManager to your project view
2. Add InvitationBanner to App.jsx
3. Test sending an invitation
4. Test accepting it
5. See team member appear in project! ✨

**That's it! You now have a complete invitation system.** 🎉

---

**Ready to integrate?**

📘 Start with: `QUICK_INVITATIONS_SETUP.md`

**Questions?**

❓ See: `TEAM_INVITATIONS_GUIDE.md`
