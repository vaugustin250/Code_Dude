// Real-time event handlers for new features
// Add this to your Socket.io setup in the backend

const setupProjectManagementCollaboration = (io) => {
  io.on('connection', (socket) => {
    // Join project management room
    socket.on('join-management', (projectId) => {
      socket.join(`project-management-${projectId}`);
    });

    // Branch events
    socket.on('branch-created', (data) => {
      io.to(`project-management-${data.projectId}`).emit('branch-created', data);
    });

    socket.on('branch-deleted', (data) => {
      io.to(`project-management-${data.projectId}`).emit('branch-deleted', data);
    });

    socket.on('branch-merged', (data) => {
      io.to(`project-management-${data.projectId}`).emit('branch-merged', data);
    });

    socket.on('branch-updated', (data) => {
      io.to(`project-management-${data.projectId}`).emit('branch-updated', data);
    });

    socket.on('default-branch-changed', (data) => {
      io.to(`project-management-${data.projectId}`).emit('default-branch-changed', data);
    });

    // Issue events
    socket.on('issue-created', (data) => {
      io.to(`project-management-${data.projectId}`).emit('issue-created', data);
    });

    socket.on('issue-updated', (data) => {
      io.to(`project-management-${data.projectId}`).emit('issue-updated', data);
    });

    socket.on('issue-deleted', (data) => {
      io.to(`project-management-${data.projectId}`).emit('issue-deleted', data);
    });

    socket.on('issue-comment-added', (data) => {
      io.to(`project-management-${data.projectId}`).emit('issue-comment-added', data);
    });

    // Release events
    socket.on('release-created', (data) => {
      io.to(`project-management-${data.projectId}`).emit('release-created', data);
    });

    socket.on('release-published', (data) => {
      io.to(`project-management-${data.projectId}`).emit('release-published', data);
    });

    socket.on('release-deprecated', (data) => {
      io.to(`project-management-${data.projectId}`).emit('release-deprecated', data);
    });

    socket.on('release-updated', (data) => {
      io.to(`project-management-${data.projectId}`).emit('release-updated', data);
    });

    socket.on('release-artifact-added', (data) => {
      io.to(`project-management-${data.projectId}`).emit('release-artifact-added', data);
    });

    // Webhook events
    socket.on('webhook-created', (data) => {
      io.to(`project-management-${data.projectId}`).emit('webhook-created', data);
    });

    socket.on('webhook-tested', (data) => {
      io.to(`project-management-${data.projectId}`).emit('webhook-tested', data);
    });

    // ===== TEAM INVITATION EVENTS =====
    
    // When user joins the app, listen for their invitations
    socket.on('join-user-room', (userId) => {
      socket.join(`user-${userId}`);
      console.log(`📨 User ${userId} joined personal notification room`);
    });

    // When project owner sends invitation
    socket.on('invitation-sent', (data) => {
      // Notify all members of the project
      io.to(`project-management-${data.projectId}`).emit('invitation-sent', {
        email: data.email,
        role: data.role,
        projectName: data.projectName,
        invitedBy: data.invitedBy,
        timestamp: new Date(),
      });
      console.log(`📧 Invitation sent to ${data.email} for ${data.projectName}`);
    });

    // When someone accepts an invitation
    socket.on('invitation-accepted', (data) => {
      // Notify all project members
      io.to(`project-management-${data.projectId}`).emit('invitation-accepted', {
        userName: data.userName,
        userEmail: data.userEmail,
        role: data.role,
        projectName: data.projectName,
        timestamp: new Date(),
      });

      // Notify the inviter specifically
      if (data.inviterId) {
        io.to(`user-${data.inviterId}`).emit('invitation-accepted-notification', {
          userName: data.userName,
          projectName: data.projectName,
          message: `${data.userName} accepted your invitation to ${data.projectName}`,
        });
      }

      console.log(`✅ ${data.userEmail} accepted invitation to ${data.projectName}`);
    });

    // When someone rejects an invitation
    socket.on('invitation-rejected', (data) => {
      // Notify the inviter
      if (data.inviterId) {
        io.to(`user-${data.inviterId}`).emit('invitation-rejected-notification', {
          userEmail: data.userEmail,
          projectName: data.projectName,
          message: `${data.userEmail} declined your invitation to ${data.projectName}`,
        });
      }

      console.log(`❌ ${data.userEmail} rejected invitation to ${data.projectName}`);
    });

    // When project owner revokes an invitation
    socket.on('invitation-revoked', (data) => {
      // Notify all project members that invitation was revoked
      io.to(`project-management-${data.projectId}`).emit('invitation-revoked', {
        email: data.email,
        projectName: data.projectName,
        revokedBy: data.revokedBy,
        timestamp: new Date(),
      });

      console.log(`🔄 Revoked invitation to ${data.email} for ${data.projectName}`);
    });

    // New team member joined
    socket.on('team-member-joined', (data) => {
      io.to(`project-management-${data.projectId}`).emit('team-member-joined', {
        userId: data.userId,
        userName: data.userName,
        email: data.email,
        role: data.role,
        projectName: data.projectName,
        timestamp: new Date(),
      });

      console.log(`👥 ${data.userName} joined ${data.projectName}`);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected from project management');
    });
  });
};

module.exports = { setupProjectManagementCollaboration };
