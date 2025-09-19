import React, { useState } from "react";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  useMediaQuery,
  useTheme,
  Avatar,
} from "@mui/material";
import { Menu, ArrowBack } from "@mui/icons-material";

import Sidebar from "../components/Sidebar";
import ChatInterface from "../components/ChatInterface";
import PatentsInterface from "../components/PatentsInterface";
import ProjectsInterface from "../components/ProjectsInterface";
import PublicationsInterface from "../components/PublicationsInterface";
import SeminarsInterface from "../components/SeminarsInterface";
import ConsultancyInterface from "../components/ConsultancyInterface";
import TestsInterface from "../components/TestsInterface";
import FacultyProfile from "../components/FacultyProfile";
import CollaborationInterface from "../components/CollaborationInterface";
import global1 from "./global1";
import ClassesInterface from "../components/ClassesInterface";
import ReportsInterface from "../components/ReportsInterface";
import CollaborationChat from "../components/collaboration/CollaborationChat";
import CourseHub from "../components/CourseHub";
import MessageSection from "../components/MessageSection";
import AIVideoAnalysisInterface from "../components/AIVideoAnalysisInterface";
import AIChatInterface from "../components/AIChatInterface";
import APIKeyManagerInterface from "../components/APIKeyManagerInterface"; // ✅ Added missing import

const Dashboard = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedSection, setSelectedSection] = useState("course");
  const [selectedRoom, setSelectedRoom] = useState("syllabus");
  const [selectedChatRoom, setSelectedChatRoom] = useState(null);

  // NEW: per-tab messaging
  const [activeCourseTab, setActiveCourseTab] = useState("syllabus");
  const [showCourseMessages, setShowCourseMessages] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState("");

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const handleOpenChat = (collaboration) => {
    setSelectedChatRoom(collaboration);
    setSelectedSection("chat-rooms");
    if (isMobile) setMobileOpen(false);
  };

  const handleCourseSelect = (course) => {
    setSelectedCourse(course);
    setSelectedSection("course");
    setSelectedRoom("syllabus");
    setActiveCourseTab("syllabus"); // reset to syllabus tab
    setShowCourseMessages(false);
    if (isMobile) setMobileOpen(false);
  };

  const handleSectionSelect = (section) => {
    setSelectedSection(section);
    if (section !== "course") {
      setSelectedCourse(null);
      setShowCourseMessages(false);
    }
    if (isMobile) setMobileOpen(false);
  };

  const handleBackToSidebar = () => {
    if (isMobile) {
      setSelectedCourse(null);
      setSelectedSection("course");
      setShowCourseMessages(false);
    }
  };

  const drawerWidth = isMobile ? 280 : 320;

  // inside Dashboard.jsx
  const getSectionTitle = () => {
    if (selectedSection === "course" && selectedCourse) {
      return (
        selectedCourse.coursename ||
        selectedCourse.course ||
        selectedCourse.coursecode
      );
    } else if (selectedSection === "profile") {
      return "My Profile";
    } else if (selectedSection === "ai-analysis") {
      return "AI Video Analysis"; // ✅ Fixed: return string, not component
    } else if (selectedSection === "ai-keys") {
      return "AI API Keys"; // ✅ Fixed: return string, not component
    } else if (selectedSection === "collaboration") {
      return "Project Collaboration";
    } else if (selectedSection === "collaboration-posts") {
      return "Collaboration Posts";
    } else if (selectedSection === "chat-rooms") {
      return "Chat Rooms";
    } else if (selectedSection === "patents") {
      return "Patents";
    } else if (selectedSection === "projects") {
      return "Projects";
    } else if (selectedSection === "publications") {
      return "Publications";
    } else if (selectedSection === "tests") {
      return "Tests & Assessments";
    } else if (selectedSection === "classes") {
      return "Classes & Attendance";
    } else if (selectedSection === "reports") {
      return "Reports";
    } else if (selectedSection === "seminars") {
      return "Seminars";
    } else if (selectedSection === "consultancy") {
      return "Consultancy";
    }

    return "Course Hub";
  };

  const getSectionIcon = () => {
    if (selectedSection === "course" && selectedCourse)
      return selectedCourse.coursename?.charAt(0);
    if (selectedSection === "profile") return "👨🎓";
    if (selectedSection === "ai-analysis") return "🤖"; // ✅ Added AI analysis icon
    if (selectedSection === "ai-keys") return "🔑"; // ✅ Added AI keys icon
    if (selectedSection === "collaboration") return "🤝";
    if (selectedSection === "collaboration-posts") return "🤝";
    if (selectedSection === "chat-rooms") return "💬";
    if (selectedSection === "patents") return "💡";
    if (selectedSection === "projects") return "🔬";
    if (selectedSection === "publications") return "📄";
    if (selectedSection === "tests") return "📝";
    if (selectedSection === "classes") return "🏫";
    if (selectedSection === "reports") return "📊";
    if (selectedSection === "seminars") return "🎤";
    if (selectedSection === "consultancy") return "💼";
    return null;
  };

  const shouldShowProfile = () => {
    return (
      global1.userRole?.toUpperCase() === "FACULTY" &&
      selectedSection === "course" &&
      !selectedCourse
    );
  };

  const renderCourse = () => {
    if (!selectedCourse) return null;

    const computeRoomId = () => {
      const base = `course_${selectedCourse.coursecode}_${selectedCourse.year}`;
      if (activeCourseTab === "syllabus") return `${base}_syllabus`;
      if (activeCourseTab === "materials") return `${base}_materials`;
      if (activeCourseTab === "assignments") return `${base}_assignments`;
      return base;
    };

    const roomId = computeRoomId();

    if (showCourseMessages) {
      return (
        <Box sx={{ p: { xs: 1, md: 2 }, height: "calc(100vh - 64px)" }}>
          <MessageSection
            course={selectedCourse}
            socket={null}
            roomId={currentRoomId || roomId}
            onExit={() => setShowCourseMessages(false)}
          />
        </Box>
      );
    }

    return (
      <CourseHub
        course={selectedCourse}
        socket={null}
        activeTab={activeCourseTab}
        onChangeTab={setActiveCourseTab}
        onEnterMessages={({ roomId }) => {
          setCurrentRoomId(roomId);
          setShowCourseMessages(true);
        }}
      />
    );
  };

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {isMobile && (
        <AppBar position="fixed" sx={{ bgcolor: "#00695C" }}>
          <Toolbar>
            {selectedSection !== "course" || selectedCourse ? (
              <>
                <IconButton
                  color="inherit"
                  edge="start"
                  onClick={() => {
                    if (selectedSection === "course" && selectedCourse) {
                      setSelectedCourse(null);
                      setShowCourseMessages(false);
                    } else {
                      setSelectedSection("course");
                      setSelectedCourse(null);
                      setShowCourseMessages(false);
                    }
                  }}
                >
                  <ArrowBack />
                </IconButton>
                {getSectionIcon() && (
                  <Box component="span" sx={{ ml: 1, mr: 1.5, fontSize: 20 }}>
                    {getSectionIcon()}
                  </Box>
                )}
                <Typography variant="h6" noWrap component="div">
                  {getSectionTitle()}
                </Typography>
              </>
            ) : (
              <>
                <IconButton
                  color="inherit"
                  edge="start"
                  onClick={handleDrawerToggle}
                >
                  <Menu />
                </IconButton>
                <Typography variant="h6" sx={{ flexGrow: 1, ml: 1 }}>
                  Course Hub
                </Typography>
                <Avatar sx={{ bgcolor: "#004D40" }}>
                  {global1.userName?.charAt(0)}
                </Avatar>
              </>
            )}
          </Toolbar>
        </AppBar>
      )}

      {isMobile && <Toolbar />}

      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
            },
          }}
        >
          <Sidebar
            onCourseSelect={handleCourseSelect}
            onSectionSelect={handleSectionSelect}
            selectedSection={selectedSection}
          />
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
            },
          }}
          open
        >
          <Sidebar
            onCourseSelect={handleCourseSelect}
            onSectionSelect={handleSectionSelect}
            selectedSection={selectedSection}
          />
        </Drawer>
      )}

      <Box
        component="main"
        sx={{ flexGrow: 1, overflow: "auto", bgcolor: "#f7f9fb" }}
      >
        {selectedSection === "course" && selectedCourse ? (
          renderCourse()
        ) : selectedSection === "profile" ? (
          <FacultyProfile />
        ) : selectedSection === "ai-analysis" ? ( // ✅ Added AI analysis component
          <AIVideoAnalysisInterface />
        ) : selectedSection === "ai-keys" ? ( // ✅ Added AI keys component
          <APIKeyManagerInterface />
        ) : selectedSection === "collaboration" ? (
          <CollaborationInterface onOpenChat={handleOpenChat} />
        ) : selectedSection === "collaboration-posts" ? (
          <CollaborationInterface onOpenChat={handleOpenChat} />
        ) : selectedSection === "chat-rooms" ? (
          <CollaborationChat selectedChatRoom={selectedChatRoom} />
        ) : selectedSection === "chat" ? (
          <ChatInterface />
        ) : selectedSection === "classes" ? (
          <ClassesInterface />
        ) : selectedSection === "reports" ? (
          <ReportsInterface />
        ) : selectedSection === "tests" ? (
          <TestsInterface />
        ) : selectedSection === "consultancy" ? (
          <ConsultancyInterface />
        ) : selectedSection === "seminars" ? (
          <SeminarsInterface />
        ) : selectedSection === "patents" ? (
          <PatentsInterface />
        ) : selectedSection === "projects" ? (
          <ProjectsInterface />
        ) : selectedSection === "publications" ? (
          <PublicationsInterface />
        ) : global1.userRole?.toUpperCase() === "FACULTY" &&
          selectedSection === "course" ? (
          <FacultyProfile />
        ) : (
          <Box sx={{ p: { xs: 2, md: 3 } }}>
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
              Welcome to Course Hub
            </Typography>
            <Typography sx={{ mb: 2 }}>
              Hello, {global1.userName}! 👋
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              Your comprehensive platform for academic collaboration and
              research management
            </Typography>
            <Box sx={{ color: "#00695C" }}>
              <Typography sx={{ fontWeight: 600 }}>📚 Courses</Typography>
              <Typography color="text.secondary" sx={{ mb: 1 }}>
                Access your enrolled courses, assignments, and materials
              </Typography>
              <Typography sx={{ fontWeight: 600 }}>📝 Tests</Typography>
              <Typography color="text.secondary" sx={{ mb: 1 }}>
                Take assessments from your instructors
              </Typography>
              <Typography sx={{ fontWeight: 600 }}>🤝 Collaboration</Typography>
              <Typography color="text.secondary">
                Collaborate with faculty on research projects
              </Typography>
            </Box>
            <Typography color="text.secondary" sx={{ mt: 2 }}>
              Select an option from the sidebar to get started
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default Dashboard;
