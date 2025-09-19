import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  TextField,
  IconButton,
  List,
  ListItem,
  Button,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Grid,
  Chip,
  FormControlLabel,
  Checkbox,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stepper,
  Step,
  StepLabel,
  LinearProgress,
} from "@mui/material";
import {
  Send,
  SmartToy,
  Person,
  CheckCircle,
  Schedule,
  AutoAwesome,
} from "@mui/icons-material";
import ep3 from "../api/ep3";
import global1 from "../pages/global1";

// ✅ NEW: Schedule Generator Class
class ScheduleGenerator {
  constructor() {
    this.apiBaseUrl = '';
  }

  // Generate class dates and topics (frontend processing)
  generateClassDatesAndTopics(data) {
    const { 
      topics, startDate, totalHours, selectedDays, user, colid, name, 
      course, coursecode, program, programcode, semester, section 
    } = data;
    const classes = [];
    const start = new Date(startDate);
    const sortedDays = [...selectedDays].sort();
    
    let current = new Date(start);
    let classIndex = 0;
    let safetyCounter = 0;
    const maxIterations = totalHours * 10;

    while (classIndex < totalHours && safetyCounter < maxIterations) {
      const currentDay = current.getDay();
      
      if (sortedDays.includes(currentDay)) {
        classes.push({
          name,
          user,
          colid: parseInt(colid),
          year: new Date().getFullYear().toString(),
          course,
          coursecode,
          program: program || '',
          programcode: programcode || '',
          semester: semester.toString(),
          section: section || '',
          topic: topics[classIndex] || `${course} - Class ${classIndex + 1}`,
          classdate: new Date(current),
          classtime: '09:00',
          duration: 1,
          classnumber: classIndex + 1,
          status: 'scheduled',
          classtype: 'Tutorial',
          createdat: new Date()
        });
        classIndex++;
      }
      
      current.setDate(current.getDate() + 1);
      safetyCounter++;
    }

    return classes;
  }

  // Generate assessment requests (frontend processing)
  generateAssessmentRequests(classes, courseData) {
    if (classes.length === 0) return [];
    
    const assessmentCount = Math.min(4, Math.max(2, Math.floor(classes.length / 15)));
    const requests = [];
    
    const startDate = classes[0].classdate;
    const endDate = classes[classes.length - 1].classdate;
    const timeSpan = endDate.getTime() - startDate.getTime();
    const interval = timeSpan / (assessmentCount + 1);

    for (let i = 0; i < assessmentCount; i++) {
      const testDate = new Date(startDate.getTime() + (interval * (i + 1)));
      const classesUpToDate = classes.filter(c => c.classdate <= testDate);
      const topics = [...new Set(classesUpToDate.map(c => c.topic))];
      
      if (topics.length === 0) continue;

      const questionCount = Math.min(20, Math.max(10, 8 + (i * 3)));
      
      requests.push({
        assessmentNumber: i + 1,
        topics,
        questionCount,
        testDate,
        course: courseData.course,
        coursecode: courseData.coursecode,
        user: courseData.user,
        colid: courseData.colid,
        name: courseData.name
      });
    }

    return requests;
  }
}

const CreateClassInterface = () => {
  const [messages, setMessages] = useState([]);
  const [currentInput, setCurrentInput] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [classData, setClassData] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [courses, setCourses] = useState([]);
  const [selectedDays, setSelectedDays] = useState([]);
  const [showCourseSelection, setShowCourseSelection] = useState(false);
  const [showDaySelection, setShowDaySelection] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(null);
  const [aiTopics, setAiTopics] = useState([]);
  const [previewData, setPreviewData] = useState(null);

  const messagesEndRef = useRef(null);
  const scheduleGenerator = new ScheduleGenerator();

  const weekDays = [
    { value: 1, label: "Monday" },
    { value: 2, label: "Tuesday" },
    { value: 3, label: "Wednesday" },
    { value: 4, label: "Thursday" },
    { value: 5, label: "Friday" },
    { value: 6, label: "Saturday" },
  ];

  const conversationFlow = [
    {
      field: "program",
      question: "👋 Hello! I'll help you create a comprehensive class schedule with AI-generated topics and assessments.\n\nLet's start: What program is this for?",
      type: "text",
      placeholder: "e.g., Computer Science, Engineering, Business Administration",
    },
    {
      field: "programcode",
      question: "Great! Now what's the program code?",
      type: "text",
      placeholder: "e.g., CSE, ENGG, MBA, ECE",
    },
    {
      field: "course_selection",
      question: "Perfect! Let me fetch your courses...",
      type: "course_selection",
    },
    {
      field: "semester",
      question: "Excellent choice! Which semester is this course for?",
      type: "text",
      placeholder: "e.g., 1, 2, 3, 4, 5, 6, 7, 8",
    },
    {
      field: "section",
      question: "Which section?",
      type: "text",
      placeholder: "e.g., A, B, C1, D2",
    },
    {
      field: "startDate",
      question: "When should the course start?",
      type: "date",
    },
    {
      field: "totalHours",
      question: "🤖 Here's where AI magic happens!\n\nHow many hours do you need to complete the entire course? Each class will be 1 hour long, and AI will generate unique topics for each session.",
      type: "number",
      placeholder: "e.g., 45 (This will create 45 classes with AI-generated topics)",
    },
    {
      field: "classDays",
      question: "Which days of the week will you conduct classes? Select multiple days:",
      type: "day_selection",
    },
    {
      field: "confirmation",
      question: "🚀 Ready to generate your complete class schedule with AI?\n\nI'll create:\n• Individual classes with AI-generated topics\n• Auto-scheduled dates based on your selected days\n• 3-4 AI-generated assessments with questions\n• Complete course structure",
      type: "confirmation",
    },
  ];

  useEffect(() => {
    setMessages([
      {
        type: "bot",
        content: conversationFlow[0].question,
        timestamp: new Date(),
      },
    ]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async () => {
    if (!currentInput.trim() && currentStep !== conversationFlow.length - 1) return;

    const currentQuestion = conversationFlow[currentStep];

    // Add user message
    if (currentInput.trim()) {
      setMessages((prev) => [
        ...prev,
        {
          type: "user",
          content: currentInput,
          timestamp: new Date(),
        },
      ]);

      // Store data
      setClassData((prev) => ({
        ...prev,
        [currentQuestion.field]: currentInput.trim(),
      }));
    }

    // Handle special cases
    if (currentQuestion.field === "programcode") {
      await fetchCourses();
    }

    // Move to next step
    if (currentStep < conversationFlow.length - 1) {
      setTimeout(() => {
        const nextStep = currentStep + 1;
        const nextQuestion = conversationFlow[nextStep];
        if (nextQuestion.type === "course_selection") {
          setShowCourseSelection(true);
        } else if (nextQuestion.type === "day_selection") {
          setShowDaySelection(true);
        }

        setMessages((prev) => [
          ...prev,
          {
            type: "bot",
            content: nextQuestion.question,
            timestamp: new Date(),
          },
        ]);
        setCurrentStep(nextStep);
        setCurrentInput("");
      }, 1000);
    } else {
      // Final submission - start AI generation process
      setTimeout(() => {
        handleAIGeneration();
      }, 1000);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await ep3.get("/getcoursebyfaculty", {
        params: {
          colid: global1.colid,
          user: global1.userEmail,
        },
      });
      if (response.data.success) {
        setCourses(response.data.data || []);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            type: "bot",
            content: "❌ No courses found. Please make sure you have courses assigned.",
            timestamp: new Date(),
          },
        ]);
      }
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: "❌ Failed to fetch courses. Please try again.",
          timestamp: new Date(),
        },
      ]);
    }
  };

  const handleCourseSelection = (course) => {
    setClassData((prev) => ({ ...prev, selectedCourse: course }));
    setShowCourseSelection(false);
    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        content: `📚 Selected: ${course.coursecode} - ${course.coursename}`,
        timestamp: new Date(),
      },
    ]);

    setTimeout(() => {
      const nextStep = currentStep + 1;
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: conversationFlow[nextStep].question,
          timestamp: new Date(),
        },
      ]);
      setCurrentStep(nextStep);
    }, 1000);
  };

  const handleDayToggle = (dayValue) => {
    setSelectedDays((prev) => {
      const newDays = prev.includes(dayValue)
        ? prev.filter((d) => d !== dayValue)
        : [...prev, dayValue];
      return newDays;
    });
  };

  const confirmDaySelection = () => {
    if (selectedDays.length === 0) {
      alert("Please select at least one day");
      return;
    }

    setClassData((prev) => ({ ...prev, selectedDays }));
    setShowDaySelection(false);
    const dayNames = selectedDays
      .map((d) => weekDays.find((w) => w.value === d)?.label)
      .join(", ");

    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        content: `📅 Selected days: ${dayNames}`,
        timestamp: new Date(),
      },
    ]);

    setTimeout(() => {
      const nextStep = currentStep + 1;
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: conversationFlow[nextStep].question,
          timestamp: new Date(),
        },
      ]);
      setCurrentStep(nextStep);
      setIsCompleted(true);
    }, 1000);
  };

  // ✅ NEW: AI Generation Process
  const handleAIGeneration = async () => {
    setIsSubmitting(true);
    setGenerationProgress({ step: "Initializing AI generation...", progress: 10 });

    try {
      // Step 1: Generate AI topics
      setGenerationProgress({ step: "Generating AI topics...", progress: 25 });
      
      const topicsData = await generateAITopics();
      if (!topicsData || topicsData.length === 0) {
        throw new Error("Failed to generate AI topics");
      }

      setAiTopics(topicsData);
      
      // Step 2: Process class dates (frontend)
      setGenerationProgress({ step: "Processing class schedules...", progress: 50 });
      
      const courseData = {
        course: classData.selectedCourse.coursename,
        coursecode: classData.selectedCourse.coursecode,
        topics: topicsData,
        startDate: classData.startDate,
        totalHours: parseInt(classData.totalHours),
        selectedDays: classData.selectedDays,
        user: global1.userEmail,
        colid: global1.colid,
        name: global1.userName,
        program: classData.program,
        programcode: classData.programcode,
        semester: classData.semester,
        section: classData.section
      };

      const classes = scheduleGenerator.generateClassDatesAndTopics(courseData);
      
      // Step 3: Generate assessment requests
      setGenerationProgress({ step: "Planning assessments...", progress: 70 });
      
      const assessmentRequests = scheduleGenerator.generateAssessmentRequests(classes, courseData);
      
      // Step 4: Save everything
      setGenerationProgress({ step: "Saving to database...", progress: 90 });
      
      const saveResponse = await ep3.post("/saveClassesAndAssessments", {
        classes,
        assessmentRequests
      });

      if (!saveResponse.data.success) {
        throw new Error(saveResponse.data.message || "Failed to save schedule");
      }

      setGenerationProgress({ step: "Complete!", progress: 100 });
      
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: `🎉 Success! Created ${saveResponse.data.totalClasses} classes and ${saveResponse.data.totalAssessments} AI assessments!\n\n📊 Summary:\n• Classes: ${saveResponse.data.totalClasses}\n• AI Topics: Generated\n• Assessments: ${saveResponse.data.totalAssessments}\n• Schedule: ${classData.selectedDays.length} days/week`,
          timestamp: new Date(),
        },
      ]);

      setTimeout(() => {
        resetInterface();
      }, 5000);

    } catch (error) {
      console.error("AI generation failed:", error);
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: `❌ AI generation failed: ${error.message}\n\nThis could be due to:\n• AI service overload - please try again\n• Network issues\n• Invalid course data\n\nPlease try again in a few moments.`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsSubmitting(false);
      setGenerationProgress(null);
    }
  };

  // Generate AI topics only
  const generateAITopics = async () => {
    const submissionData = {
      course: classData.selectedCourse.coursename,
      coursecode: classData.selectedCourse.coursecode,
      startDate: classData.startDate,
      totalHours: parseInt(classData.totalHours),
      selectedDays: classData.selectedDays,
      user: global1.userEmail,
      colid: global1.colid,
      name: global1.userName,
      program: classData.program,
      programcode: classData.programcode,
      semester: classData.semester,
      section: classData.section
    };

    const response = await ep3.post("/generateclassschedule", submissionData);
    
    if (!response.data.success) {
      throw new Error(response.data.message || "Failed to generate topics");
    }

    return response.data.data.topics;
  };

  const resetInterface = () => {
    setClassData({});
    setCurrentStep(0);
    setIsCompleted(false);
    setSelectedDays([]);
    setShowCourseSelection(false);
    setShowDaySelection(false);
    setCourses([]);
    setAiTopics([]);
    setPreviewData(null);
    setMessages([
      {
        type: "bot",
        content: "🚀 Ready to create another class schedule?",
        timestamp: new Date(),
      },
      {
        type: "bot",
        content: conversationFlow[0].question,
        timestamp: new Date(),
      },
    ]);
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getCurrentPlaceholder = () => {
    const current = conversationFlow[currentStep];
    return current?.placeholder || "Type your response...";
  };

  return (
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <Paper 
        elevation={2} 
        sx={{ 
          p: 3, 
          borderRadius: 0, 
          borderBottom: "3px solid #7c3aed",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white"
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 1 }}>
          🤖 AI Class Creation Assistant
        </Typography>
        <Typography variant="body1" sx={{ opacity: 0.9 }}>
          Create comprehensive class schedules with AI-generated topics and assessments
        </Typography>
      </Paper>

      {/* Progress Indicator */}
      {currentStep < conversationFlow.length && (
        <Paper elevation={1} sx={{ p: 2 }}>
          <Stepper activeStep={Math.min(currentStep, 5)} alternativeLabel>
            {["Program", "Course", "Details", "Duration", "Schedule", "Generate"].map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>
      )}

      {/* Chat Area */}
      <Box sx={{ 
        flex: 1, 
        overflow: "auto", 
        p: 2, 
        background: "linear-gradient(to bottom, #f8fafc, #e2e8f0)" 
      }}>
        <Box sx={{ maxWidth: 800, margin: "0 auto" }}>
          {messages.map((message, index) => (
            <Box
              key={index}
              sx={{
                display: "flex",
                justifyContent: message.type === "user" ? "flex-end" : "flex-start",
                mb: 2,
              }}
            >
              <Card
                sx={{
                  maxWidth: "70%",
                  bgcolor: message.type === "user" ? "#7c3aed" : "#ffffff",
                  color: message.type === "user" ? "white" : "text.primary",
                  borderRadius: message.type === "user" ? "20px 20px 5px 20px" : "20px 20px 20px 5px",
                }}
              >
                <CardContent sx={{ py: 1.5, px: 2 }}>
                  {message.type === "bot" && (
                    <SmartToy sx={{ color: "#7c3aed", mb: 1 }} />
                  )}
                  <Typography 
                    sx={{ 
                      whiteSpace: "pre-line", 
                      fontSize: "0.95rem",
                      lineHeight: 1.4
                    }}
                  >
                    {message.content}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    sx={{ 
                      opacity: 0.7, 
                      display: "block", 
                      mt: 0.5 
                    }}
                  >
                    {formatDate(message.timestamp)}
                  </Typography>
                </CardContent>
              </Card>
            </Box>
          ))}

          {/* Course Selection */}
          {showCourseSelection && (
            <Card sx={{ maxWidth: "70%", mb: 2, bgcolor: "#f8fafc" }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, color: "#7c3aed" }}>
                  📚 Select a Course:
                </Typography>
                <List>
                  {courses.map((course) => (
                    <ListItem key={course._id} sx={{ p: 0, mb: 1 }}>
                      <Button
                        variant="outlined"
                        fullWidth
                        onClick={() => handleCourseSelection(course)}
                        sx={{
                          justifyContent: "flex-start",
                          textAlign: "left",
                          borderRadius: 2,
                          py: 1.5,
                          "&:hover": { bgcolor: "#7c3aed", color: "white" }
                        }}
                      >
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                            {course.coursecode}
                          </Typography>
                          <Typography variant="body2" sx={{ opacity: 0.8 }}>
                            {course.coursename}
                          </Typography>
                        </Box>
                      </Button>
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}

          {/* Day Selection */}
          {showDaySelection && (
            <Card sx={{ maxWidth: "70%", mb: 2, bgcolor: "#f8fafc" }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, color: "#7c3aed" }}>
                  📅 Select Class Days:
                </Typography>
                <Grid container spacing={1} sx={{ mb: 2 }}>
                  {weekDays.map((day) => (
                    <Grid item xs={6} sm={4} key={day.value}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={selectedDays.includes(day.value)}
                            onChange={() => handleDayToggle(day.value)}
                            color="primary"
                          />
                        }
                        label={day.label}
                      />
                    </Grid>
                  ))}
                </Grid>
                <Button
                  variant="contained"
                  onClick={confirmDaySelection}
                  disabled={selectedDays.length === 0}
                  sx={{
                    bgcolor: "#7c3aed",
                    "&:hover": { bgcolor: "#6d28d9" }
                  }}
                >
                  Confirm Selected Days ({selectedDays.length})
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Generation Progress */}
          {generationProgress && (
            <Card sx={{ maxWidth: "70%", mb: 2, bgcolor: "#f0f9ff" }}>
              <CardContent>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <AutoAwesome sx={{ color: "#7c3aed", mr: 1 }} />
                  <Typography variant="h6" sx={{ color: "#7c3aed" }}>
                    AI Generation in Progress
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ mb: 2 }}>
                  {generationProgress.step}
                </Typography>
                <LinearProgress 
                  variant="determinate" 
                  value={generationProgress.progress} 
                  sx={{ 
                    height: 8, 
                    borderRadius: 4,
                    bgcolor: "#e2e8f0",
                    "& .MuiLinearProgress-bar": {
                      bgcolor: "#7c3aed"
                    }
                  }} 
                />
                <Typography variant="caption" sx={{ display: "block", textAlign: "center", mt: 1 }}>
                  {generationProgress.progress}% Complete
                </Typography>
              </CardContent>
            </Card>
          )}

          <div ref={messagesEndRef} />
        </Box>
      </Box>

      {/* Input Area */}
      {!isCompleted && !showCourseSelection && !showDaySelection && !isSubmitting && (
        <Paper elevation={3} sx={{ p: 2 }}>
          <Box sx={{ maxWidth: 800, margin: "0 auto", display: "flex", gap: 1 }}>
            {conversationFlow[currentStep]?.type === "date" ? (
              <TextField
                type="date"
                fullWidth
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
              />
            ) : conversationFlow[currentStep]?.type === "number" ? (
              <TextField
                type="number"
                fullWidth
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder={getCurrentPlaceholder()}
                inputProps={{ min: 1, max: 200 }}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
              />
            ) : (
              <TextField
                fullWidth
                multiline
                maxRows={3}
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder={getCurrentPlaceholder()}
                sx={{ "& .MuiOutlinedInput-root": { borderRadius: 3 } }}
                onKeyPress={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
              />
            )}
            <IconButton
              onClick={handleSendMessage}
              disabled={!currentInput.trim()}
              sx={{
                bgcolor: "#7c3aed",
                color: "white",
                "&:hover": { bgcolor: "#6d28d9" },
                "&:disabled": { bgcolor: "#e2e8f0" }
              }}
            >
              <Send />
            </IconButton>
          </Box>
        </Paper>
      )}

      {/* Final Confirmation */}
      {isCompleted && !isSubmitting && (
        <Paper elevation={3} sx={{ p: 3, bgcolor: "#f0f9ff" }}>
          <Box sx={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
            <Typography variant="h6" sx={{ mb: 2, color: "#7c3aed" }}>
              🚀 Ready to Generate?
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={handleAIGeneration}
              startIcon={<AutoAwesome />}
              sx={{
                bgcolor: "#7c3aed",
                "&:hover": { bgcolor: "#6d28d9" },
                fontSize: "1rem",
                py: 1.5,
                px: 4
              }}
            >
              Generate AI-Powered Class Schedule
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default CreateClassInterface;
