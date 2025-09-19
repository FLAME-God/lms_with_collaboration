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
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from "@mui/material";
import { Send, Description, CheckCircle } from "@mui/icons-material";
import FileUploadWithOCR from "./FileUploadWithOCR";
import ep3 from "../api/ep3";
import global1 from "../pages/global1";

const PatentChatCreator = () => {
  const [messages, setMessages] = useState([]);
  const [currentInput, setCurrentInput] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [patentData, setPatentData] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showDocumentOptions, setShowDocumentOptions] = useState(false);
  const [documentChoice, setDocumentChoice] = useState("");
  const [validationResults, setValidationResults] = useState(null);
  const messagesEndRef = useRef(null);

  // Field mappings for OCR validation
  const fieldMappings = {
    title: ["title", "patent", "invention", "name"],
    patentnumber: [
      "patent number",
      "application number",
      "number",
      "patent no",
    ],
    yop: ["year", "date", "published", "granted"],
    agency: ["office", "agency", "authority", "organization"],
    patentstatus: [
      "status",
      "granted",
      "filed",
      "published",
      "rejected",
      "pending",
    ],
  };

  const patentQuestions = [
    {
      field: "title",
      question: "What is the title of your patent?",
      type: "text",
      required: true,
      placeholder: "Enter patent title",
    },
    {
      field: "patentnumber",
      question: "What is the patent number?",
      type: "text",
      required: true,
      placeholder: "Enter patent number",
    },
    {
      field: "yop",
      question: "What is the year of publication?",
      type: "text",
      required: true,
      placeholder: "Enter year (e.g., 2024)",
    },
    {
      field: "doa",
      question: "When was the application date? (Optional)",
      type: "date",
      required: false,
      placeholder: "Select date",
    },
    {
      field: "agency",
      question: "Which agency/office granted this patent? (Optional)",
      type: "text",
      required: false,
      placeholder: "Enter agency name",
    },
    {
      field: "patentstatus",
      question: "What is the current status of the patent? (Optional)",
      type: "select",
      required: false,
      options: ["Filed", "Published", "Granted", "Rejected", "Pending"],
    },
    {
      field: "comments",
      question: "Any additional comments about this patent? (Optional)",
      type: "textarea",
      required: false,
      placeholder: "Enter any additional details",
    },
    {
      field: "doclink",
      question: "Would you like to add supporting documents? (Optional)",
      type: "document",
      required: false,
    },
  ];

  useEffect(() => {
    setMessages([
      {
        type: "bot",
        content: `👋 Hello ${global1.userName}! I'll help you register a new patent. Let's start with some basic information.`,
        timestamp: new Date(),
      },
      {
        type: "bot",
        content: patentQuestions[0].question,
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

  const handleSendMessage = () => {
    if (!currentInput.trim() && !showFileUpload && !showDocumentOptions) return;

    const currentQuestion = patentQuestions[currentStep];

    if (currentQuestion.type === "document") {
      setShowDocumentOptions(true);
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: "How would you like to add your document?",
          timestamp: new Date(),
        },
      ]);
      return;
    }

    if (currentInput.trim()) {
      setMessages((prev) => [
        ...prev,
        {
          type: "user",
          content: currentInput,
          timestamp: new Date(),
        },
      ]);

      setPatentData((prev) => ({
        ...prev,
        [currentQuestion.field]: currentInput.trim(),
      }));
    }

    moveToNextQuestion();
  };

  const handleDocumentChoice = (choice) => {
    setDocumentChoice(choice);
    setMessages((prev) => [
      ...prev,
      {
        type: "user",
        content:
          choice === "upload"
            ? "I want to upload a document"
            : "I want to provide a document link",
        timestamp: new Date(),
      },
    ]);

    if (choice === "upload") {
      setShowFileUpload(true);
      setShowDocumentOptions(false);
    } else if (choice === "link") {
      setShowDocumentOptions(false);
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: "Please provide the document link:",
          timestamp: new Date(),
        },
      ]);
    } else if (choice === "skip") {
      setShowDocumentOptions(false);
      moveToNextQuestion();
    }
  };

  const handleFileUpload = (fileData) => {
    setPatentData((prev) => ({
      ...prev,
      doclink: fileData.url,
    }));

    if (fileData.validationResults) {
      setValidationResults(fileData.validationResults);

      const score = Math.round(fileData.validationResults.overallScore);
      let validationMessage = "";

      if (score >= 80) {
        validationMessage = `✅ Great! Document validation successful (${score}% match).`;
      } else if (score >= 60) {
        validationMessage = `⚠️ Document validation completed (${score}% match). Please review any highlighted discrepancies.`;
      } else {
        validationMessage = `❌ Document validation shows low match (${score}%). Please verify your information.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: validationMessage,
          timestamp: new Date(),
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          type: "user",
          content: "📎 Document uploaded successfully",
          timestamp: new Date(),
        },
      ]);
    }

    setShowFileUpload(false);
    moveToNextQuestion();
  };

  const handleDocumentLink = () => {
    if (currentInput.trim()) {
      setPatentData((prev) => ({
        ...prev,
        doclink: currentInput.trim(),
      }));
      setMessages((prev) => [
        ...prev,
        {
          type: "user",
          content: currentInput.trim(),
          timestamp: new Date(),
        },
      ]);
      setCurrentInput("");
      moveToNextQuestion();
    }
  };

  const moveToNextQuestion = () => {
    if (currentStep < patentQuestions.length - 1) {
      setTimeout(() => {
        const nextQuestion = patentQuestions[currentStep + 1];
        setMessages((prev) => [
          ...prev,
          {
            type: "bot",
            content: nextQuestion.question,
            timestamp: new Date(),
          },
        ]);
        setCurrentStep(currentStep + 1);
        setCurrentInput("");
      }, 1000);
    } else {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            type: "bot",
            content:
              "✅ Great! I have collected all the information. Here's a summary of your patent:",
            timestamp: new Date(),
          },
        ]);
        setIsCompleted(true);
        setCurrentInput("");
      }, 1000);
    }
  };

  const handleSubmitPatent = async () => {
    setIsSubmitting(true);
    try {
      const response = await ep3.post("/createpatent", {
        name: global1.userName,
        user: global1.userEmail,
        colid: global1.colid,
        ...patentData,
      });

      if (response.data.success) {
        setMessages((prev) => [
          ...prev,
          {
            type: "bot",
            content:
              "🎉 Congratulations! Your patent has been successfully registered in the system.",
            timestamp: new Date(),
          },
          {
            type: "bot",
            content:
              'You can view and manage all your patents in the "My Patents" tab.',
            timestamp: new Date(),
          },
        ]);

        setTimeout(() => {
          setPatentData({});
          setCurrentStep(0);
          setIsCompleted(false);
          setDocumentChoice("");
          setValidationResults(null);
          setMessages([
            {
              type: "bot",
              content: "🚀 Ready to register another patent? Let's start!",
              timestamp: new Date(),
            },
            {
              type: "bot",
              content: patentQuestions[0].question,
              timestamp: new Date(),
            },
          ]);
        }, 3000);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content:
            "❌ Sorry, there was an error saving your patent. Please try again.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        backgroundColor: "#f8fafc",
        overflow: "hidden",
      }}
    >
      <Paper
        elevation={2}
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          margin: 2,
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            backgroundColor: "#f59e0b",
            color: "white",
            padding: 2,
            borderRadius: "12px 12px 0 0",
          }}
        >
          <Typography
            variant="h6"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <Description />
            Patent Registration Assistant
          </Typography>
        </Box>

        {/* Messages Container with proper scrolling */}
        <Box
          sx={{
            flex: 1,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <List
            sx={{
              flex: 1,
              overflow: "auto",
              padding: 2,
              maxHeight: "calc(100vh - 300px)",
            }}
          >
            {messages.map((message, index) => (
              <ListItem
                key={index}
                sx={{
                  flexDirection: "column",
                  alignItems:
                    message.type === "user" ? "flex-end" : "flex-start",
                  padding: "4px 0",
                }}
              >
                <Paper
                  elevation={1}
                  sx={{
                    padding: 2,
                    maxWidth: "80%",
                    backgroundColor:
                      message.type === "user" ? "#f59e0b" : "#e5e7eb",
                    color: message.type === "user" ? "white" : "black",
                    borderRadius:
                      message.type === "user"
                        ? "18px 18px 4px 18px"
                        : "18px 18px 18px 4px",
                  }}
                >
                  <Typography sx={{ wordBreak: "break-word" }}>
                    {message.content}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ opacity: 0.7, fontSize: "0.7rem" }}
                  >
                    {formatDate(message.timestamp)}
                  </Typography>
                </Paper>
              </ListItem>
            ))}

            {isCompleted && (
              <Box
                sx={{
                  padding: 3,
                  backgroundColor: "#fef3c7",
                  borderRadius: 2,
                  margin: 2,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ color: "#f59e0b", marginBottom: 2 }}
                >
                  <CheckCircle
                    sx={{ verticalAlign: "middle", marginRight: 1 }}
                  />
                  Patent Summary
                </Typography>

                {validationResults && (
                  <Alert
                    severity={
                      validationResults.overallScore >= 80
                        ? "success"
                        : validationResults.overallScore >= 60
                        ? "warning"
                        : "error"
                    }
                    sx={{ marginBottom: 2 }}
                  >
                    Document Validation Score:{" "}
                    {Math.round(validationResults.overallScore)}%
                  </Alert>
                )}

                <Box sx={{ maxHeight: "200px", overflowY: "auto" }}>
                  {Object.entries(patentData).map(([key, value]) => {
                    const question = patentQuestions.find(
                      (q) => q.field === key
                    );
                    if (!value || !question) return null;

                    const hasValidationIssue =
                      validationResults?.mismatches?.some(
                        (m) => m.field === key
                      ) ||
                      validationResults?.suggestions?.some(
                        (s) => s.field === key
                      );

                    return (
                      <Box
                        key={key}
                        sx={{
                          display: "flex",
                          marginBottom: 1,
                          flexWrap: "wrap",
                        }}
                      >
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: "bold",
                            minWidth: "150px",
                            color: hasValidationIssue ? "orange" : "inherit",
                            marginRight: 1,
                          }}
                        >
                          {question.question
                            .replace("?", "")
                            .replace(" (Optional)", "")}
                          :{hasValidationIssue && " ⚠️"}
                        </Typography>
                        <Typography variant="body2" sx={{ flex: 1 }}>
                          {key === "doclink" ? "📎 Document attached" : value}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSubmitPatent}
                  disabled={isSubmitting}
                  startIcon={
                    isSubmitting ? (
                      <CircularProgress size={20} />
                    ) : (
                      <CheckCircle />
                    )
                  }
                  sx={{
                    backgroundColor: "#f59e0b",
                    "&:hover": { backgroundColor: "#d97706" },
                    marginTop: 2,
                  }}
                >
                  {isSubmitting ? "Saving..." : "Save Patent"}
                </Button>
              </Box>
            )}

            <div ref={messagesEndRef} />
          </List>
        </Box>

        {/* Document Options */}
        {showDocumentOptions && (
          <Box
            sx={{
              padding: 2,
              backgroundColor: "#f8fafc",
              borderTop: "1px solid #e5e7eb",
            }}
          >
            <FormControl component="fieldset">
              <FormLabel component="legend">Choose an option:</FormLabel>
              <RadioGroup
                value={documentChoice}
                onChange={(e) => handleDocumentChoice(e.target.value)}
              >
                <FormControlLabel
                  value="upload"
                  control={<Radio />}
                  label="Upload a document file (with OCR validation)"
                />
                <FormControlLabel
                  value="link"
                  control={<Radio />}
                  label="Provide a document link"
                />
                <FormControlLabel
                  value="skip"
                  control={<Radio />}
                  label="Skip (no document)"
                />
              </RadioGroup>
            </FormControl>
          </Box>
        )}

        {/* File Upload Section */}
        {showFileUpload && (
          <Box
            sx={{
              padding: 2,
              backgroundColor: "#f8fafc",
              borderTop: "1px solid #e5e7eb",
              maxHeight: "60vh",
              overflowY: "auto",
            }}
          >
            <FileUploadWithOCR
              onFileUpload={handleFileUpload}
              onCancel={() => {
                setShowFileUpload(false);
                setShowDocumentOptions(true);
              }}
              formData={patentData}
              fieldMappings={fieldMappings}
              documentType="patent"
            />
          </Box>
        )}

        {/* Input Section */}
        {!isCompleted && !showFileUpload && !showDocumentOptions && (
          <Box sx={{ padding: 2, borderTop: "1px solid #e5e7eb" }}>
            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
              {patentQuestions[currentStep]?.type === "select" ? (
                <TextField
                  select
                  fullWidth
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={patentQuestions[currentStep]?.placeholder}
                  size="small"
                  SelectProps={{ native: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      backgroundColor: "#f8fafc",
                    },
                  }}
                >
                  <option value="">Select status...</option>
                  {patentQuestions[currentStep]?.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </TextField>
              ) : patentQuestions[currentStep]?.type === "textarea" ? (
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={patentQuestions[currentStep]?.placeholder}
                  variant="outlined"
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      backgroundColor: "#f8fafc",
                    },
                  }}
                />
              ) : patentQuestions[currentStep]?.type === "date" ? (
                <TextField
                  fullWidth
                  type="date"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      backgroundColor: "#f8fafc",
                    },
                  }}
                />
              ) : (
                <TextField
                  fullWidth
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={patentQuestions[currentStep]?.placeholder}
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      backgroundColor: "#f8fafc",
                    },
                  }}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      documentChoice === "link"
                        ? handleDocumentLink()
                        : handleSendMessage();
                    }
                  }}
                />
              )}

              <IconButton
                onClick={
                  documentChoice === "link"
                    ? handleDocumentLink
                    : handleSendMessage
                }
                sx={{
                  backgroundColor: "#f59e0b",
                  color: "white",
                  "&:hover": { backgroundColor: "#d97706" },
                }}
                disabled={!currentInput.trim() && documentChoice !== "link"}
              >
                <Send />
              </IconButton>
            </Box>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default PatentChatCreator;
