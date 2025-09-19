// components/MessageSection.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  TextField,
  IconButton,
  List,
  ListItem,
  Typography,
  Paper,
  useMediaQuery,
  useTheme,
  CircularProgress,
  Alert,
  Button,
  Stack,
  Avatar,
  Divider,
} from "@mui/material";
import { Send, ArrowBack } from "@mui/icons-material";
import ep3 from "../api/ep3";
import global1 from "../pages/global1";

const MessageSection = ({ socket, roomId, course, onExit }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef(null);

  // Load existing messages
  useEffect(() => {
    const run = async () => {
      if (!roomId || !course) return;
      setLoading(true);
      setError("");
      try {
        const response = await ep3.get(`/getmessagesbyroom/${roomId}`, {
          params: { colid: global1.colid, coursecode: course.coursecode },
        });
        if (response.data.success) {
          const sorted = (response.data.data || []).sort(
            (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
          );
          setMessages(sorted);
        } else {
          setError("Failed to load messages");
        }
      } catch {
        setError("Error loading messages");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [roomId, course?.coursecode]);

  // Socket room join + listeners
  useEffect(() => {
    if (!socket || !roomId) return;

    const onReceive = (data) => {
      if (data.room !== roomId || data.coursecode !== course?.coursecode)
        return;
      setMessages((prev) => {
        const dup = prev.find(
          (m) =>
            m._id === data._id ||
            (m.sender === data.sender &&
              m.message === data.message &&
              Math.abs(new Date(m.timestamp) - new Date(data.timestamp)) < 2500)
        );
        if (dup) return prev;
        const arr = [...prev, data];
        arr.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        return arr;
      });
    };

    socket.emit("join_room", { room: roomId });
    socket.on("receive_message", onReceive);

    return () => {
      socket.off("receive_message", onReceive);
      socket.emit("leave_room", { room: roomId });
    };
  }, [socket, roomId, course?.coursecode]);

  // Auto scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e) => {
    e?.preventDefault();
    const text = newMessage.trim();
    if (!text || !course) return;

    const messageData = {
      room: roomId,
      sender: global1.userEmail,
      sendername: global1.userName,
      role: global1.userRole,
      message: text,
      msgtype: "text",
      colid: global1.colid,
      course: course.coursename || course.coursecode || course.course,
      coursecode: course.coursecode,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await ep3.post("/savemessage", messageData);
      if (response.data.success) {
        messageData._id = response.data.data._id;
        setMessages((prev) => [...prev, messageData]);
        if (socket?.connected) socket.emit("send_message", messageData);
        setNewMessage("");
        setError("");
      } else {
        setError("Failed to send message");
      }
    } catch {
      setError("Failed to send message");
    }
  };

  const formatTime = (t) =>
    new Date(t).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const isMine = (m) => m.sender === global1.userEmail;

  return (
    <Paper
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 2,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          borderBottom: "1px solid #e5e7eb",
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          bgcolor: "#fff",
          position: "sticky",
          top: 0,
          zIndex: 2,
        }}
      >
        {onExit && (
          <Button
            startIcon={<ArrowBack />}
            onClick={onExit}
            sx={{ textTransform: "none" }}
          >
            Back
          </Button>
        )}
        <Typography sx={{ fontWeight: 800, fontSize: 18 }}>
          Room Discussion • {course?.coursecode}{" "}
          <Typography
            component="span"
            sx={{ color: "text.secondary", fontWeight: 500 }}
          >
            ({messages.length} {messages.length === 1 ? "message" : "messages"})
          </Typography>
        </Typography>
      </Box>

      {/* Message list */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: { xs: 1.5, md: 2.5 },
          py: { xs: 1.25, md: 2 },
          backgroundColor: "#fafafa",
        }}
      >
        {error && (
          <Alert onClose={() => setError("")} severity="error" sx={{ mb: 1.5 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ py: 4, display: "flex", justifyContent: "center" }}>
            <CircularProgress />
          </Box>
        ) : (
          <List disablePadding>
            {/* Optional day divider logic could be added later */}
            {messages.map((m) => {
              const mine = isMine(m);
              return (
                <ListItem
                  key={m._id || `${m.sender}-${m.timestamp}`}
                  disableGutters
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: mine ? "flex-end" : "flex-start",
                    mb: 1.25,
                  }}
                >
                  {/* Sender line (only for others) */}
                  {!mine && (
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ mb: 0.5, pl: 0.5, alignItems: "center" }}
                    >
                      <Avatar
                        sx={{
                          bgcolor: "#e5e7eb",
                          width: 26,
                          height: 26,
                          fontSize: 13,
                          color: "#374151",
                        }}
                      >
                        {m.sendername?.charAt(0)?.toUpperCase() || "?"}
                      </Avatar>
                      <Typography
                        variant="caption"
                        sx={{ color: "text.secondary" }}
                      >
                        {m.sendername} ({m.role})
                      </Typography>
                    </Stack>
                  )}

                  {/* Bubble */}
                  <Box
                    sx={{
                      px: 1.5,
                      py: 1.1,
                      borderRadius: 2,
                      bgcolor: mine ? "#d1fae5" : "#eef2ff",
                      color: "#111827",
                      maxWidth: "78%",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
                    }}
                  >
                    <Typography
                      sx={{ whiteSpace: "pre-wrap", lineHeight: 1.45 }}
                    >
                      {m.message}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: "text.secondary",
                        display: "block",
                        textAlign: mine ? "right" : "left",
                        mt: 0.4,
                      }}
                    >
                      {formatTime(m.timestamp)}
                    </Typography>
                  </Box>
                </ListItem>
              );
            })}
            <div ref={endRef} />
          </List>
        )}
      </Box>

      {/* Composer (sticky on mobile) */}
      <Box
        component="form"
        onSubmit={sendMessage}
        sx={{
          px: { xs: 1.25, md: 2 },
          py: 1.25,
          borderTop: "1px solid #e5e7eb",
          bgcolor: "#fff",
          position: { xs: "sticky", md: "static" },
          bottom: 0,
          zIndex: 1,
        }}
      >
        <Stack direction="row" spacing={1}>
          <TextField
            fullWidth
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            size="small"
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
                backgroundColor: "#f8fafc",
              },
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) sendMessage(e);
            }}
          />
          <IconButton
            type="submit"
            color="primary"
            sx={{
              bgcolor: "#00695C",
              color: "#fff",
              "&:hover": { bgcolor: "#00574B" },
            }}
          >
            <Send />
          </IconButton>
        </Stack>
      </Box>
    </Paper>
  );
};

export default MessageSection;
