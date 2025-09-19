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

const PublicationChatCreator = () => {
  const [messages, setMessages] = useState([]);
  const [currentInput, setCurrentInput] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [publicationData, setPublicationData] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showDocumentOptions, setShowDocumentOptions] = useState(false);
  const [documentChoice, setDocumentChoice] = useState("");
  const [validationResults, setValidationResults] = useState(null);
  const messagesEndRef = useRef(null);

  // Field mappings for OCR validation
  const fieldMappings = {
    department: ["department", "division", "section", "faculty"],
    title: ["title", "paper", "article", "research"],
    journal: ["journal", "publication", "magazine", "proceedings"],
    yop: ["year", "published", "date", "2024", "2023"],
    issn: ["issn", "isbn", "identifier", "number"],
    hindex: ["h-index", "hindex", "impact", "factor"],
    citation: ["citation", "cited", "references", "times"],
    ugclisted: ["ugc", "listed", "approved", "recognized"],
  };

  const publicationQuestions = [
    {
      field: "department",
      question: "Which department is this publication associated with?",
      type: "text",
      required: true,
      placeholder: "Enter department name",
    },
    {
      field: "title",
      question: "What is the title of your research paper/publication?",
      type: "text",
      required: true,
      placeholder: "Enter publication title",
    },
    {
      field: "journal",
      question: "In which journal was this paper published?",
      type: "text",
      required: true,
      placeholder: "Enter journal name",
    },
    {
      field: "yop",
      question: "In which year was this paper published?",
      type: "text",
      required: true,
      placeholder: "Enter year (e.g., 2024)",
    },
    {
      field: "issn",
      question: "What is the ISSN number of the journal?",
      type: "text",
      required: true,
      placeholder: "Enter ISSN (e.g., 1234-5678)",
    },
    {
      field: "articlelink",
      question: "How would you like to provide your article link?",
      type: "document",
      required: true,
      linkField: "articlelink",
    },
    {
      field: "journallink",
      question: "Please provide the journal website link:",
      type: "url",
      required: true,
      placeholder: "https://journal-website.com",
    },
    {
      field: "ugclisted",
      question: "Is this journal UGC listed?",
      type: "select",
      required: true,
      options: ["Yes", "No", "Not Sure"],
    },
    {
      field: "level",
      question: "What is the level/scope of this publication? (Optional)",
      type: "select",
      required: false,
      options: ["International", "National", "Regional", "Local"],
    },
    {
      field: "hindex",
      question: "What is the H-index of the journal? (Optional)",
      type: "text",
      required: false,
      placeholder: "Enter H-index value",
    },
    {
      field: "citation",
      question: "How many citations does this paper have? (Optional)",
      type: "text",
      required: false,
      placeholder: "Enter citation count",
    },
    {
      field: "citationindex",
      question: "What citation index is this journal part of? (Optional)",
      type: "select",
      required: false,
      options: [
        "SCI",
        "SCIE",
        "SSCI",
        "ESCI",
        "Scopus",
        "WoS",
        "Other",
        "None",
      ],
    },
    {
      field: "status1",
      question: "What is the current status of this publication? (Optional)",
      type: "select",
      required: false,
      options: ["Published", "Accepted", "Under Review", "Submitted", "Draft"],
    },
    {
      field: "comments",
      question: "Any additional comments about this publication? (Optional)",
      type: "textarea",
      required: false,
      placeholder: "Enter any additional details, abstract, or notes",
    },
    {
      field: "doclink",
      question:
        "Would you like to add a PDF copy of your publication? (Optional)",
      type: "document",
      required: false,
      linkField: "doclink",
    },
  ];

  useEffect(() => {
    setMessages([
      {
        type: "bot",
        content: `👋 Hello ${global1.userName}! I'll help you register a new publication/research paper. Let's collect the necessary information.`,
        timestamp: new Date(),
      },
      {
        type: "bot",
        content: publicationQuestions[0].question,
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

    const currentQuestion = publicationQuestions[currentStep];

    if (currentQuestion.type === "document") {
      setShowDocumentOptions(true);
      const linkType =
        currentQuestion.linkField === "articlelink"
          ? "article"
          : currentQuestion.linkField === "doclink"
          ? "PDF document"
          : "document";
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: `How would you like to provide your ${linkType}?`,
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

      setPublicationData((prev) => ({
        ...prev,
        [currentQuestion.field]: currentInput.trim(),
      }));
    }

    moveToNextQuestion();
  };

  const handleDocumentChoice = (choice) => {
    setDocumentChoice(choice);
    const currentQuestion = publicationQuestions[currentStep];
    const linkType =
      currentQuestion.linkField === "articlelink"
        ? "article"
        : currentQuestion.linkField === "doclink"
        ? "PDF document"
        : "document";

    if (choice === "upload") {
      setMessages((prev) => [
        ...prev,
        {
          type: "user",
          content: `I want to upload the ${linkType}`,
          timestamp: new Date(),
        },
      ]);
      setShowFileUpload(true);
      setShowDocumentOptions(false);
    } else if (choice === "link") {
      setMessages((prev) => [
        ...prev,
        {
          type: "user",
          content: `I want to provide a ${linkType} link`,
          timestamp: new Date(),
        },
      ]);
      setShowDocumentOptions(false);
      setMessages((prev) => [
        ...prev,
        {
          type: "bot",
          content: `Please provide the ${linkType} link:`,
          timestamp: new Date(),
        },
      ]);
    } else if (choice === "skip") {
      setMessages((prev) => [
        ...prev,
        {
          type: "user",
          content: `Skip (no ${linkType})`,
          timestamp: new Date(),
        },
      ]);
      setShowDocumentOptions(false);
      moveToNextQuestion();
    }
  };

  const handleFileUpload = (fileData) => {
    const currentQuestion = publicationQuestions[currentStep];
    setPublicationData((prev) => ({
      ...prev,
      [currentQuestion.linkField || currentQuestion.field]: fileData.url,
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
          content: "📎 File uploaded successfully",
          timestamp: new Date(),
        },
      ]);
    }

    setShowFileUpload(false);
    moveToNextQuestion();
  };

  const handleDocumentLink = () => {
    if (currentInput.trim()) {
      const currentQuestion = publicationQuestions[currentStep];
      setPublicationData((prev) => ({
        ...prev,
        [currentQuestion.linkField || currentQuestion.field]:
          currentInput.trim(),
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
    if (currentStep < publicationQuestions.length - 1) {
      setTimeout(() => {
        const nextQuestion = publicationQuestions[currentStep + 1];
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
              "✅ Excellent! I have collected all the publication information. Here's a summary:",
            timestamp: new Date(),
          },
        ]);
        setIsCompleted(true);
        setCurrentInput("");
      }, 1000);
    }
  };

  const handleSubmitPublication = async () => {
    setIsSubmitting(true);
    try {
      const response = await ep3.post("/createpublication", {
        name: global1.userName,
        user: global1.userEmail,
        colid: global1.colid,
        ...publicationData,
      });

      if (response.data.success) {
        setMessages((prev) => [
          ...prev,
          {
            type: "bot",
            content:
              "🎉 Congratulations! Your publication has been successfully registered in the system.",
            timestamp: new Date(),
          },
          {
            type: "bot",
            content:
              'You can view and manage all your publications in the "My Publications" tab.',
            timestamp: new Date(),
          },
        ]);

        setTimeout(() => {
          setPublicationData({});
          setCurrentStep(0);
          setIsCompleted(false);
          setDocumentChoice("");
          setValidationResults(null);
          setMessages([
            {
              type: "bot",
              content: "🚀 Ready to register another publication? Let's start!",
              timestamp: new Date(),
            },
            {
              type: "bot",
              content: publicationQuestions[0].question,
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
            "❌ Sorry, there was an error saving your publication. Please try again.",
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
            backgroundColor: "#ef4444",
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
            Publication Registration Assistant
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
                      message.type === "user" ? "#ef4444" : "#e5e7eb",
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
                  backgroundColor: "#fef2f2",
                  borderRadius: 2,
                  margin: 2,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ color: "#ef4444", marginBottom: 2 }}
                >
                  <CheckCircle
                    sx={{ verticalAlign: "middle", marginRight: 1 }}
                  />
                  Publication Summary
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
                  {Object.entries(publicationData).map(([key, value]) => {
                    const question = publicationQuestions.find(
                      (q) => q.field === key || q.linkField === key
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
                          {key === "doclink"
                            ? "📎 PDF document attached"
                            : key === "articlelink"
                            ? "🔗 Article link provided"
                            : key === "journallink"
                            ? "🔗 Journal link provided"
                            : value}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSubmitPublication}
                  disabled={isSubmitting}
                  startIcon={
                    isSubmitting ? (
                      <CircularProgress size={20} />
                    ) : (
                      <CheckCircle />
                    )
                  }
                  sx={{
                    backgroundColor: "#ef4444",
                    "&:hover": { backgroundColor: "#dc2626" },
                    marginTop: 2,
                  }}
                >
                  {isSubmitting ? "Saving..." : "Save Publication"}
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
                  label="Upload file"
                />
                <FormControlLabel
                  value="link"
                  control={<Radio />}
                  label="Provide a link"
                />
                {!publicationQuestions[currentStep]?.required && (
                  <FormControlLabel
                    value="skip"
                    control={<Radio />}
                    label="Skip"
                  />
                )}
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
              formData={publicationData}
              fieldMappings={fieldMappings}
              documentType="publication"
            />
          </Box>
        )}

        {/* Input Section */}
        {!isCompleted && !showFileUpload && !showDocumentOptions && (
          <Box sx={{ padding: 2, borderTop: "1px solid #e5e7eb" }}>
            <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
              {publicationQuestions[currentStep]?.type === "select" ? (
                <TextField
                  select
                  fullWidth
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={publicationQuestions[currentStep]?.placeholder}
                  size="small"
                  SelectProps={{ native: true }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      backgroundColor: "#f8fafc",
                    },
                  }}
                >
                  <option value="">Select option...</option>
                  {publicationQuestions[currentStep]?.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </TextField>
              ) : publicationQuestions[currentStep]?.type === "textarea" ? (
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={publicationQuestions[currentStep]?.placeholder}
                  size="small"
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 3,
                      backgroundColor: "#f8fafc",
                    },
                  }}
                />
              ) : publicationQuestions[currentStep]?.type === "url" ? (
                <TextField
                  fullWidth
                  type="url"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={publicationQuestions[currentStep]?.placeholder}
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
              ) : (
                <TextField
                  fullWidth
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={publicationQuestions[currentStep]?.placeholder}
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
                  backgroundColor: "#ef4444",
                  color: "white",
                  "&:hover": { backgroundColor: "#dc2626" },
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

export default PublicationChatCreator;
