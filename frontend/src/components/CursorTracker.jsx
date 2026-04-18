import React, { useEffect, useRef, useState } from 'react';

const CURSOR_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFE66D', // Yellow
  '#95E1D3', // Mint
  '#C7CEEA', // Purple
  '#FF8B94', // Pink
  '#FFCDB2', // Peach
  '#FFB4A2', // Salmon
];

const RemoteCursor = ({ user, position, color }) => {
  if (!position || position.line === undefined) return null;

  return (
    <div
      className="fixed pointer-events-none z-10 transition-all duration-75"
      style={{
        left: `${position.x || 0}px`,
        top: `${position.y || 0}px`,
      }}
    >
      {/* Cursor line */}
      <div
        className="w-0.5 h-6 absolute"
        style={{ backgroundColor: color }}
      />

      {/* User label */}
      <div
        className="px-2 py-1 rounded text-xs font-semibold text-white whitespace-nowrap mt-1"
        style={{ backgroundColor: color }}
      >
        {user.username}
      </div>
    </div>
  );
};

const CursorTracker = ({ socket, projectId, currentUser, editorRef }) => {
  const [remoteCursors, setRemoteCursors] = useState({});
  const lastSentRef = useRef({ x: null, y: null, line: null, ts: 0 });
  const frameRef = useRef(null);

  // Listen for remote cursor updates
  useEffect(() => {
    if (!socket) return;

    socket.on('cursor:update', (data) => {
      setRemoteCursors((prev) => ({
        ...prev,
        [data.userId]: {
          user: data.user,
          position: data.position,
          color: CURSOR_COLORS[data.userIndex % CURSOR_COLORS.length],
        },
      }));
    });

    socket.on('cursor:leave', (userId) => {
      setRemoteCursors((prev) => {
        const newCursors = { ...prev };
        delete newCursors[userId];
        return newCursors;
      });
    });

    return () => {
      socket.off('cursor:update');
      socket.off('cursor:leave');
    };
  }, [socket]);

  // Send local cursor position
  useEffect(() => {
    if (!editorRef?.current) return;

    const handleMouseMove = (e) => {
      const position = {
        x: e.clientX,
        y: e.clientY,
        line: e.target?.dataset?.line || 0,
      };

      const now = Date.now();
      const last = lastSentRef.current;
      const moved =
        last.x !== position.x ||
        last.y !== position.y ||
        last.line !== position.line;

      // Throttle broadcasts to avoid flooding the realtime channel on mousemove
      if (!moved || now - last.ts < 80) return;

      lastSentRef.current = { ...position, ts: now };

      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }

      frameRef.current = requestAnimationFrame(() => {
        if (socket) {
          socket.emit('cursor:move', {
            projectId,
            position,
            user: currentUser,
          });
        }
      });
    };

    const editor = editorRef.current;
    if (editor) {
      editor.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      if (editor) {
        editor.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [socket, projectId, currentUser, editorRef]);

  return (
    <>
      {Object.entries(remoteCursors).map(([userId, cursor]) => (
        <RemoteCursor
          key={userId}
          user={cursor.user}
          position={cursor.position}
          color={cursor.color}
        />
      ))}
    </>
  );
};

export default CursorTracker;
