// components/Sidebar.js
import React, { useState, useEffect } from "react";
import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  Divider,
  Collapse,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Badge,
  Menu,
  MenuItem,
  Paper,
  Chip,
} from "@mui/material";
import {
  School,
  ExpandLess,
  ExpandMore,
  Assignment,
  Science,
  Description,
  Lightbulb,
  Add,
  Groups,
  Assessment,
  RecordVoiceOver,
  BusinessCenter,
  Quiz,
  AccountCircle,
  Handshake,
  Chat,
  SmartToy,
  VideoLibrary,
   Logout, // Add Logout icon
  ExitToApp, // Alternative logout icon
} from "@mui/icons-material";

import SidebarNotificationCenter from "./SidebarNotificationCenter";
import ep3 from "../api/ep3";
import global1 from "../pages/global1";

const Sidebar = ({
  onCourseSelect,
  onSectionSelect,
  selectedCourse,
  selectedSection,
}) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openSections, setOpenSections] = useState({
    courses: false,
    projects: false,
    collaboration: false,
    notifications: false,
  });
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [courseForm, setCourseForm] = useState({
    coursename: "",
    coursecode: "",
    year: "",
    type: "",
  });
  const [formError, setFormError] = useState("");
    const [logoutDialog, setLogoutDialog] = useState(false);

  // Permissions
  const getUserPermissions = (role) => {
    const roleUpper = role?.toUpperCase();
    return {
      isFaculty: roleUpper === "FACULTY",
      isStudent: roleUpper === "STUDENT",
      canViewCourses: ["FACULTY", "STUDENT"].includes(roleUpper),
      canCreateCourse: roleUpper === "FACULTY",
      canViewFacultyFeatures: roleUpper === "FACULTY",
    };
  };
  const permissions = getUserPermissions(global1.userRole);

  useEffect(() => {
    if (permissions.canViewCourses) fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      let response;
      if (permissions.isFaculty) {
        response = await ep3.get("/getcoursebyfaculty", {
          params: { user: global1.userEmail, colid: global1.colid },
        });
      } else {
        response = await ep3.get("/getcoursesbystudent", {
          params: { regno: global1.userRegno, colid: global1.colid },
        });
      }
      if (response.data.success) setCourses(response.data.data || []);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSectionToggle = (section) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Handle logout function
  const handleLogout = () => {
    // Clear all data from global1
    Object.keys(global1).forEach(key => {
      delete global1[key];
    });
    
    // Clear localStorage/sessionStorage if used
    localStorage.clear();
    sessionStorage.clear();
    
    // Close dialog
    setLogoutDialog(false);
    
    // Redirect to login page
    window.location.href = '/login'; // Force page reload to ensure clean state
  };

  // NEW: Ensure Dashboard always receives a course object with coursename
  const selectCourse = async (c) => {
    // If a name-like field is already present, forward immediately
    if (c.coursename || c.course || c.title) {
      onCourseSelect({
        coursename: c.coursename || c.course || c.title,
        coursecode: c.coursecode,
        year: c.year,
        program: c.program || "",
        programcode: c.programcode || "",
      });
      onSectionSelect("course");
      return;
    }

    // If name missing (common for student payloads), fetch metadata by coursecode
    try {
      const r = await ep3.get("/getcoursebyfaculty", {
        params: { colid: global1.colid, coursecode: c.coursecode },
      });
      const full = Array.isArray(r.data?.data) ? r.data.data[0] : null;
      onCourseSelect({
        coursename: full?.coursename || full?.course || c.coursecode,
        coursecode: c.coursecode,
        year: c.year,
        program: full?.program || "",
        programcode: full?.programcode || "",
      });
    } catch (e) {
      // Fallback: still select using code so UI has a title
      onCourseSelect({
        coursename: c.coursecode,
        coursecode: c.coursecode,
        year: c.year,
        program: "",
        programcode: "",
      });
    }
    onSectionSelect("course");
  };

  const handleSectionClick = (sectionType) => onSectionSelect(sectionType);

  const handleCreateCourse = async () => {
    if (!courseForm.coursename || !courseForm.coursecode || !courseForm.year) {
      setFormError("Please fill in all required fields");
      return;
    }
    try {
      const response = await ep3.post("/createcourse", {
        name: global1.userName,
        user: global1.userEmail,
        colid: global1.colid,
        ...courseForm,
      });
      if (response.data.success) {
        setOpenCreateDialog(false);
        setCourseForm({ coursename: "", coursecode: "", year: "", type: "" });
        setFormError("");
        fetchCourses();
        alert("Course created successfully!");
      }
    } catch (error) {
      setFormError("Failed to create course. Please try again.");
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#ffffff",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 3,
          backgroundColor: "#075e54",
          color: "white",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Avatar sx={{ bgcolor: "#16a34a", width: 48, height: 48 }}>
            {global1.userName?.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              {global1.userName}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              {global1.userRole} • {global1.userDepartment}
            </Typography>
          </Box>
          <IconButton 
            onClick={() => setLogoutDialog(true)}
            sx={{ 
              color: '#d32f2f',
              '&:hover': { backgroundColor: '#ffebee' }
            }}
            title="Logout"
          >
            <Logout />
          </IconButton>
        </Box>
      </Box>

      {/* Menu */}
      <Box sx={{ flex: 1, overflowY: "auto" }}>
        <List sx={{ py: 1 }}>
          <SidebarNotificationCenter />
          <Divider sx={{ my: 1 }} />

          {/* Profile (Faculty only) */}
          {permissions.canViewFacultyFeatures && (
            <>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("profile")}
                  sx={{
                    backgroundColor:
                      selectedSection === "profile" ? "#e8f5e8" : "transparent",
                    borderLeft:
                      selectedSection === "profile"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <AccountCircle sx={{ color: "#075e54" }} />
                  </ListItemIcon>
                  <ListItemText primary="My Profile" />
                </ListItemButton>
              </ListItem>
              <Divider sx={{ my: 1 }} />
            </>
          )}

          {/* Courses (Both roles) */}
          {permissions.canViewCourses && (
            <>
              <ListItem disablePadding>
                <ListItemButton onClick={() => handleSectionToggle("courses")}>
                  <ListItemIcon>
                    <School sx={{ color: "#075e54" }} />
                  </ListItemIcon>
                  <ListItemText primary="Courses" />
                  {openSections.courses ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
              </ListItem>

              <Collapse in={openSections.courses} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {/* Create (Faculty only) */}
                  {permissions.canCreateCourse && (
                    <ListItem sx={{ pl: 4, pb: 1 }}>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Add />}
                        fullWidth
                        onClick={() => setOpenCreateDialog(true)}
                        sx={{
                          backgroundColor: "#16a34a",
                          "&:hover": { backgroundColor: "#15803d" },
                          textTransform: "none",
                        }}
                      >
                        Create Course
                      </Button>
                    </ListItem>
                  )}

                  {/* Courses list */}
                  {courses.map((course) => (
                    <ListItem
                      key={course._id || course.coursecode}
                      disablePadding
                    >
                      <ListItemButton
                        sx={{ pl: 4 }}
                        onClick={() => selectCourse(course)}
                      >
                        <ListItemIcon>
                          <Assignment sx={{ color: "#6b7280" }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            course.coursename || course.course || course.title
                          }
                          secondary={course.coursecode}
                        />
                      </ListItemButton>
                    </ListItem>
                  ))}

                  {courses.length === 0 && !loading && (
                    <ListItem sx={{ pl: 4 }}>
                      <ListItemText
                        primary="No courses found"
                        secondary="Create or enroll in courses"
                      />
                    </ListItem>
                  )}
                </List>
              </Collapse>

              <Divider />
            </>
          )}

          {/* Faculty-only sections */}
          {permissions.canViewFacultyFeatures && (
            <>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("tests")}
                  sx={{
                    backgroundColor:
                      selectedSection === "tests" ? "#e8f5e8" : "transparent",
                    borderLeft:
                      selectedSection === "tests"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <Quiz sx={{ color: "#075e54" }} />
                  </ListItemIcon>
                  <ListItemText primary="Tests & Assessments" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("classes")}
                  sx={{
                    backgroundColor:
                      selectedSection === "classes" ? "#e8f5e8" : "transparent",
                    borderLeft:
                      selectedSection === "classes"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <Groups sx={{ color: "#075e54" }} />
                  </ListItemIcon>
                  <ListItemText primary="Classes & Attendance" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("reports")}
                  sx={{
                    backgroundColor:
                      selectedSection === "reports" ? "#e8f5e8" : "transparent",
                    borderLeft:
                      selectedSection === "reports"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <Assessment sx={{ color: "#075e54" }} />
                  </ListItemIcon>
                  <ListItemText primary="Reports" />
                </ListItemButton>
              </ListItem>

              <Divider />

              <ListItem disablePadding>
                <ListItemButton onClick={() => handleSectionToggle("projects")}>
                  <ListItemIcon>
                    <Science sx={{ color: "#8b5cf6" }} />
                  </ListItemIcon>
                  <ListItemText primary="Projects" />
                  {openSections.projects ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
              </ListItem>

              <Collapse in={openSections.projects} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  <ListItem disablePadding>
                    <ListItemButton
                      sx={{ pl: 4 }}
                      onClick={() => handleSectionClick("projects")}
                    >
                      <ListItemIcon>
                        <Science sx={{ color: "#6b7280" }} />
                      </ListItemIcon>
                      <ListItemText primary="My Projects" />
                    </ListItemButton>
                  </ListItem>
                </List>
              </Collapse>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionToggle("collaboration")}
                >
                  <ListItemIcon>
                    <Handshake sx={{ color: "#f59e0b" }} />
                  </ListItemIcon>
                  <ListItemText primary="Collaboration" />
                  {openSections.collaboration ? <ExpandLess /> : <ExpandMore />}
                </ListItemButton>
              </ListItem>

              <Collapse
                in={openSections.collaboration}
                timeout="auto"
                unmountOnExit
              >
                <List component="div" disablePadding>
                  <ListItem disablePadding>
                    <ListItemButton
                      sx={{ pl: 4 }}
                      onClick={() => handleSectionClick("collaboration-posts")}
                    >
                      <ListItemIcon>
                        <Handshake sx={{ color: "#6b7280" }} />
                      </ListItemIcon>
                      <ListItemText primary="Collaboration" />
                    </ListItemButton>
                  </ListItem>
                  <ListItem disablePadding>
                    <ListItemButton
                      sx={{ pl: 4 }}
                      onClick={() => handleSectionClick("chat-rooms")}
                    >
                      <ListItemIcon>
                        <Chat sx={{ color: "#6b7280" }} />
                      </ListItemIcon>
                      <ListItemText primary="Chat Rooms" />
                    </ListItemButton>
                  </ListItem>
                </List>
              </Collapse>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("patents")}
                  sx={{
                    backgroundColor:
                      selectedSection === "patents" ? "#e8f5e8" : "transparent",
                    borderLeft:
                      selectedSection === "patents"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <Lightbulb sx={{ color: "#f59e0b" }} />
                  </ListItemIcon>
                  <ListItemText primary="Patents" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("publications")}
                  sx={{
                    backgroundColor:
                      selectedSection === "publications"
                        ? "#e8f5e8"
                        : "transparent",
                    borderLeft:
                      selectedSection === "publications"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <Description sx={{ color: "#ef4444" }} />
                  </ListItemIcon>
                  <ListItemText primary="Publications" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("seminars")}
                  sx={{
                    backgroundColor:
                      selectedSection === "seminars"
                        ? "#e8f5e8"
                        : "transparent",
                    borderLeft:
                      selectedSection === "seminars"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <RecordVoiceOver sx={{ color: "#06b6d4" }} />
                  </ListItemIcon>
                  <ListItemText primary="Seminars" />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("consultancy")}
                  sx={{
                    backgroundColor:
                      selectedSection === "consultancy"
                        ? "#e8f5e8"
                        : "transparent",
                    borderLeft:
                      selectedSection === "consultancy"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <BusinessCenter sx={{ color: "#059669" }} />
                  </ListItemIcon>
                  <ListItemText primary="Consultancy" />
                </ListItemButton>
              </ListItem>
            </>
          )}

          {permissions.canViewFacultyFeatures && (
            <>
              <Divider sx={{ my: 1 }} />
              <ListItem>
                <ListItemText
                  primary="🤖 AI Features"
                  primaryTypographyProps={{
                    fontWeight: "bold",
                    fontSize: "0.9rem",
                    color: "#7c3aed",
                  }}
                />
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("ai-analysis")}
                  sx={{
                    pl: 2,
                    backgroundColor:
                      selectedSection === "ai-analysis"
                        ? "#e8f5e8"
                        : "transparent",
                    borderLeft:
                      selectedSection === "ai-analysis"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <VideoLibrary sx={{ color: "#7c3aed" }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="AI Video Analysis"
                    primaryTypographyProps={{ fontSize: "0.875rem" }}
                  />
                </ListItemButton>
              </ListItem>

              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleSectionClick("ai-keys")}
                  sx={{
                    pl: 2,
                    backgroundColor:
                      selectedSection === "ai-keys" ? "#e8f5e8" : "transparent",
                    borderLeft:
                      selectedSection === "ai-keys"
                        ? "3px solid #075e54"
                        : "none",
                  }}
                >
                  <ListItemIcon>
                    <SmartToy sx={{ color: "#7c3aed" }} />
                  </ListItemIcon>
                  <ListItemText
                    primary="AI API Keys"
                    primaryTypographyProps={{ fontSize: "0.875rem" }}
                  />
                </ListItemButton>
              </ListItem>
            </>
          )}

          {/* Student-only tests */}
          {permissions.isStudent && (
            <>
            <ListItem disablePadding>
              <ListItemButton
                onClick={() => handleSectionClick("tests")}
                sx={{
                  backgroundColor:
                    selectedSection === "tests" ? "#e8f5e8" : "transparent",
                  borderLeft:
                    selectedSection === "tests" ? "3px solid #075e54" : "none",
                }}
              >
                <ListItemIcon>
                  <Quiz sx={{ color: "#075e54" }} />
                </ListItemIcon>
                <ListItemText primary="Tests & Assessments" />
              </ListItemButton>
            </ListItem>
            </>
          )}
        </List>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          p: 2,
          borderTop: "1px solid #e5e7eb",
          backgroundColor: "#f8fafc",
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: "#6b7280", textAlign: "center", display: "block" }}
        >
          Campus Technology LMS v2.0
        </Typography>
        {permissions.isStudent && (
          <Typography
            variant="caption"
            sx={{ color: "#9ca3af", textAlign: "center", display: "block" }}
          >
            Student Portal
          </Typography>
        )}
      </Box>

      <Dialog 
        open={logoutDialog} 
        onClose={() => setLogoutDialog(false)}
        maxWidth="sm"
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ExitToApp color="warning" />
          Confirm Logout
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to logout? You will be redirected to the login page.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setLogoutDialog(false)}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleLogout}
            variant="contained"
            color="error"
            startIcon={<Logout />}
          >
            Logout
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Course Dialog (Faculty only) */}
      {permissions.canCreateCourse && (
        <Dialog
          open={openCreateDialog}
          onClose={() => setOpenCreateDialog(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Create New Course</DialogTitle>
          <DialogContent>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {formError}
              </Alert>
            )}
            <TextField
              autoFocus
              margin="dense"
              label="Course Name"
              fullWidth
              variant="outlined"
              value={courseForm.coursename}
              onChange={(e) =>
                setCourseForm({ ...courseForm, coursename: e.target.value })
              }
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Course Code"
              fullWidth
              variant="outlined"
              value={courseForm.coursecode}
              onChange={(e) =>
                setCourseForm({ ...courseForm, coursecode: e.target.value })
              }
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Academic Year"
              fullWidth
              variant="outlined"
              placeholder="e.g., 2024-25"
              value={courseForm.year}
              onChange={(e) =>
                setCourseForm({ ...courseForm, year: e.target.value })
              }
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Course Type"
              fullWidth
              variant="outlined"
              placeholder="e.g., Core, Elective, Lab"
              value={courseForm.type}
              onChange={(e) =>
                setCourseForm({ ...courseForm, type: e.target.value })
              }
            />
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                setOpenCreateDialog(false);
                setFormError("");
                setCourseForm({
                  coursename: "",
                  coursecode: "",
                  year: "",
                  type: "",
                });
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateCourse} variant="contained">
              Create Course
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
};

export default Sidebar;
