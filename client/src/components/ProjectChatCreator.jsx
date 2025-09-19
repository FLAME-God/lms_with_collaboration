import React, { useState, useRef, useEffect } from 'react';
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
  Radio
} from '@mui/material';
import { Send, Science, CheckCircle } from '@mui/icons-material';
import FileUploadWithOCR from './FileUploadWithOCR';
import ep3 from '../api/ep3';
import global1 from '../pages/global1';

const ProjectChatCreator = () => {
  const [messages, setMessages] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [projectData, setProjectData] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showDocumentOptions, setShowDocumentOptions] = useState(false);
  const [documentChoice, setDocumentChoice] = useState('');
  const [validationResults, setValidationResults] = useState(null);
  const messagesEndRef = useRef(null);

  // Field mappings for OCR validation
  const fieldMappings = {
    project: ['project', 'title', 'research', 'study'],
    agency: ['agency', 'organization', 'funding', 'sponsor'],
    type: ['type', 'research', 'development', 'consultancy', 'training'],
    department: ['department', 'division', 'faculty', 'school'],
    funds: ['funds', 'amount', 'funding', 'grant', 'rupees', 'inr', '₹'],
    duration: ['duration', 'period', 'time', 'years', 'months'],
    yop: ['year', 'awarded', 'started', 'date', '2024', '2023'],
    level: ['national', 'international', 'state', 'regional', 'local']
  };

  const projectQuestions = [
    {
      field: 'project',
      question: 'What is the title of your project?',
      type: 'text',
      required: true,
      placeholder: 'Enter project title'
    },
    {
      field: 'agency',
      question: 'Which agency/organization is funding this project?',
      type: 'text',
      required: true,
      placeholder: 'Enter funding agency name'
    },
    {
      field: 'type',
      question: 'What type of project is this?',
      type: 'select',
      required: true,
      options: ['Research', 'Development', 'Consultancy', 'Training', 'Innovation', 'Other']
    },
    {
      field: 'department',
      question: 'Which department is this project associated with?',
      type: 'text',
      required: true,
      placeholder: 'Enter department name'
    },
    {
      field: 'funds',
      question: 'What is the total funding amount for this project?',
      type: 'number',
      required: true,
      placeholder: 'Enter amount in rupees'
    },
    {
      field: 'duration',
      question: 'What is the duration of this project?',
      type: 'text',
      required: true,
      placeholder: 'e.g., 2 years, 18 months'
    },
    {
      field: 'yop',
      question: 'In which year was this project awarded/started?',
      type: 'text',
      required: true,
      placeholder: 'Enter year (e.g., 2024)'
    },
    {
      field: 'level',
      question: 'What is the level of this project? (Optional)',
      type: 'select',
      required: false,
      options: ['National', 'International', 'State', 'Regional', 'Local', 'Institutional']
    },
    {
      field: 'status1',
      question: 'What is the current status of this project? (Optional)',
      type: 'select',
      required: false,
      options: ['Ongoing', 'Completed', 'Suspended', 'Terminated', 'Pending']
    },
    {
      field: 'comments',
      question: 'Any additional comments about this project? (Optional)',
      type: 'textarea',
      required: false,
      placeholder: 'Enter any additional details, objectives, or outcomes'
    },
    {
      field: 'doclink',
      question: 'Would you like to add supporting documents? (Optional)',
      type: 'document',
      required: false
    }
  ];

  useEffect(() => {
    setMessages([{
      type: 'bot',
      content: `👋 Hello ${global1.userName}! I'll help you register a new research project. Let's gather the necessary information.`,
      timestamp: new Date()
    }, {
      type: 'bot',
      content: projectQuestions[0].question,
      timestamp: new Date()
    }]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = () => {
    if (!currentInput.trim() && !showFileUpload && !showDocumentOptions) return;

    const currentQuestion = projectQuestions[currentStep];

    if (currentQuestion.type === 'document') {
      setShowDocumentOptions(true);
      setMessages(prev => [...prev, {
        type: 'bot',
        content: 'How would you like to add your document?',
        timestamp: new Date()
      }]);
      return;
    }

    if (currentInput.trim()) {
      setMessages(prev => [...prev, {
        type: 'user',
        content: currentInput,
        timestamp: new Date()
      }]);

      setProjectData(prev => ({
        ...prev,
        [currentQuestion.field]: currentQuestion.type === 'number' ? parseFloat(currentInput) : currentInput.trim()
      }));
    }

    moveToNextQuestion();
  };

  const handleDocumentChoice = (choice) => {
    setDocumentChoice(choice);
    setMessages(prev => [...prev, {
      type: 'user',
      content: choice === 'upload' ? 'I want to upload a document' : 'I want to provide a document link',
      timestamp: new Date()
    }]);

    if (choice === 'upload') {
      setShowFileUpload(true);
      setShowDocumentOptions(false);
    } else if (choice === 'link') {
      setShowDocumentOptions(false);
      setMessages(prev => [...prev, {
        type: 'bot',
        content: 'Please provide the document link:',
        timestamp: new Date()
      }]);
    } else if (choice === 'skip') {
      setShowDocumentOptions(false);
      moveToNextQuestion();
    }
  };

  const handleFileUpload = (fileData) => {
    setProjectData(prev => ({
      ...prev,
      doclink: fileData.url
    }));

    if (fileData.validationResults) {
      setValidationResults(fileData.validationResults);
      
      const score = Math.round(fileData.validationResults.overallScore);
      let validationMessage = '';
      
      if (score >= 80) {
        validationMessage = `✅ Great! Document validation successful (${score}% match).`;
      } else if (score >= 60) {
        validationMessage = `⚠️ Document validation completed (${score}% match). Please review any highlighted discrepancies.`;
      } else {
        validationMessage = `❌ Document validation shows low match (${score}%). Please verify your information.`;
      }

      setMessages(prev => [...prev, {
        type: 'bot',
        content: validationMessage,
        timestamp: new Date()
      }]);
    } else {
      setMessages(prev => [...prev, {
        type: 'user',
        content: '📎 Document uploaded successfully',
        timestamp: new Date()
      }]);
    }

    setShowFileUpload(false);
    moveToNextQuestion();
  };

  const handleDocumentLink = () => {
    if (currentInput.trim()) {
      setProjectData(prev => ({
        ...prev,
        doclink: currentInput.trim()
      }));
      setMessages(prev => [...prev, {
        type: 'user',
        content: currentInput.trim(),
        timestamp: new Date()
      }]);
      setCurrentInput('');
      moveToNextQuestion();
    }
  };

  const moveToNextQuestion = () => {
    if (currentStep < projectQuestions.length - 1) {
      setTimeout(() => {
        const nextQuestion = projectQuestions[currentStep + 1];
        setMessages(prev => [...prev, {
          type: 'bot',
          content: nextQuestion.question,
          timestamp: new Date()
        }]);
        setCurrentStep(currentStep + 1);
        setCurrentInput('');
      }, 1000);
    } else {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          type: 'bot',
          content: '✅ Excellent! I have collected all the project information. Here\'s a summary:',
          timestamp: new Date()
        }]);
        setIsCompleted(true);
        setCurrentInput('');
      }, 1000);
    }
  };

  const handleSubmitProject = async () => {
    setIsSubmitting(true);
    try {
      const response = await ep3.post('/createproject', {
        name: global1.userName,
        user: global1.userEmail,
        colid: global1.colid,
        ...projectData
      });

      if (response.data.success) {
        setMessages(prev => [...prev, {
          type: 'bot',
          content: '🎉 Fantastic! Your project has been successfully registered in the system.',
          timestamp: new Date()
        }, {
          type: 'bot',
          content: 'You can view and manage all your projects in the "My Projects" tab.',
          timestamp: new Date()
        }]);

        setTimeout(() => {
          setProjectData({});
          setCurrentStep(0);
          setIsCompleted(false);
          setDocumentChoice('');
          setValidationResults(null);
          setMessages([{
            type: 'bot',
            content: '🚀 Ready to register another project? Let\'s begin!',
            timestamp: new Date()
          }, {
            type: 'bot',
            content: projectQuestions[0].question,
            timestamp: new Date()
          }]);
        }, 3000);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        content: '❌ Sorry, there was an error saving your project. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh', 
      backgroundColor: '#f8fafc',
      overflow: 'hidden'
    }}>
      <Paper elevation={2} sx={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        margin: 2, 
        borderRadius: 3,
        overflow: 'hidden'
      }}>
        <Box sx={{ backgroundColor: '#8b5cf6', color: 'white', padding: 2, borderRadius: '12px 12px 0 0' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Science />
            Project Registration Assistant
          </Typography>
        </Box>

        {/* Messages Container with proper scrolling */}
        <Box sx={{ 
          flex: 1, 
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <List sx={{ 
            flex: 1, 
            overflow: 'auto', 
            padding: 2,
            maxHeight: 'calc(100vh - 300px)'
          }}>
            {messages.map((message, index) => (
              <ListItem key={index} sx={{ 
                flexDirection: 'column', 
                alignItems: message.type === 'user' ? 'flex-end' : 'flex-start',
                padding: '4px 0'
              }}>
                <Paper
                  elevation={1}
                  sx={{
                    padding: 2,
                    maxWidth: '80%',
                    backgroundColor: message.type === 'user' ? '#8b5cf6' : '#e5e7eb',
                    color: message.type === 'user' ? 'white' : 'black',
                    borderRadius: message.type === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px'
                  }}
                >
                  <Typography sx={{ wordBreak: 'break-word' }}>{message.content}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.7rem' }}>
                    {formatDate(message.timestamp)}
                  </Typography>
                </Paper>
              </ListItem>
            ))}

            {isCompleted && (
              <Box sx={{ padding: 3, backgroundColor: '#f3f4f6', borderRadius: 2, margin: 2 }}>
                <Typography variant="h6" sx={{ color: '#8b5cf6', marginBottom: 2 }}>
                  <CheckCircle sx={{ verticalAlign: 'middle', marginRight: 1 }} />
                  Project Summary
                </Typography>
                
                {validationResults && (
                  <Alert 
                    severity={validationResults.overallScore >= 80 ? 'success' : validationResults.overallScore >= 60 ? 'warning' : 'error'}
                    sx={{ marginBottom: 2 }}
                  >
                    Document Validation Score: {Math.round(validationResults.overallScore)}%
                  </Alert>
                )}

                <Box sx={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {Object.entries(projectData).map(([key, value]) => {
                    const question = projectQuestions.find(q => q.field === key);
                    if (!value || !question) return null;

                    const hasValidationIssue = validationResults?.mismatches?.some(m => m.field === key) ||
                                              validationResults?.suggestions?.some(s => s.field === key);

                    return (
                      <Box key={key} sx={{ display: 'flex', marginBottom: 1, flexWrap: 'wrap' }}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontWeight: 'bold', 
                            minWidth: '150px',
                            color: hasValidationIssue ? 'orange' : 'inherit',
                            marginRight: 1
                          }}
                        >
                          {question.question.replace('?', '').replace(' (Optional)', '')}:
                          {hasValidationIssue && ' ⚠️'}
                        </Typography>
                        <Typography variant="body2" sx={{ flex: 1 }}>
                          {key === 'doclink' ? '📎 Document attached' :
                           key === 'funds' ? formatCurrency(value) : value}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSubmitProject}
                  disabled={isSubmitting}
                  startIcon={isSubmitting ? <CircularProgress size={20} /> : <CheckCircle />}
                  sx={{ backgroundColor: '#8b5cf6', '&:hover': { backgroundColor: '#7c3aed' }, marginTop: 2 }}
                >
                  {isSubmitting ? 'Saving...' : 'Save Project'}
                </Button>
              </Box>
            )}

            <div ref={messagesEndRef} />
          </List>
        </Box>

        {/* Document Options */}
        {showDocumentOptions && (
          <Box sx={{ padding: 2, backgroundColor: '#f8fafc', borderTop: '1px solid #e5e7eb' }}>
            <FormControl component="fieldset">
              <FormLabel component="legend">Choose an option:</FormLabel>
              <RadioGroup
                value={documentChoice}
                onChange={(e) => handleDocumentChoice(e.target.value)}
              >
                <FormControlLabel value="upload" control={<Radio />} label="Upload a document file (with OCR validation)" />
                <FormControlLabel value="link" control={<Radio />} label="Provide a document link" />
                <FormControlLabel value="skip" control={<Radio />} label="Skip (no document)" />
              </RadioGroup>
            </FormControl>
          </Box>
        )}

        {/* File Upload Section */}
        {showFileUpload && (
          <Box sx={{ 
            padding: 2, 
            backgroundColor: '#f8fafc',
            borderTop: '1px solid #e5e7eb',
            maxHeight: '60vh',
            overflowY: 'auto'
          }}>
            <FileUploadWithOCR
              onFileUpload={handleFileUpload}
              onCancel={() => {
                setShowFileUpload(false);
                setShowDocumentOptions(true);
              }}
              formData={projectData}
              fieldMappings={fieldMappings}
              documentType="project"
            />
          </Box>
        )}

        {/* Input Section */}
        {!isCompleted && !showFileUpload && !showDocumentOptions && (
          <Box sx={{ padding: 2, borderTop: '1px solid #e5e7eb' }}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
              {projectQuestions[currentStep]?.type === 'select' ? (
                <TextField
                  select
                  fullWidth
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={projectQuestions[currentStep]?.placeholder}
                  size="small"
                  SelectProps={{ native: true }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      backgroundColor: '#f8fafc'
                    }
                  }}
                >
                  <option value="">Select option...</option>
                  {projectQuestions[currentStep]?.options?.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </TextField>
              ) : projectQuestions[currentStep]?.type === 'textarea' ? (
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={projectQuestions[currentStep]?.placeholder}
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      backgroundColor: '#f8fafc'
                    }
                  }}
                />
              ) : projectQuestions[currentStep]?.type === 'number' ? (
                <TextField
                  fullWidth
                  type="number"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={projectQuestions[currentStep]?.placeholder}
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      backgroundColor: '#f8fafc'
                    }
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      documentChoice === 'link' ? handleDocumentLink() : handleSendMessage();
                    }
                  }}
                />
              ) : (
                <TextField
                  fullWidth
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={projectQuestions[currentStep]?.placeholder}
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      backgroundColor: '#f8fafc'
                    }
                  }}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      documentChoice === 'link' ? handleDocumentLink() : handleSendMessage();
                    }
                  }}
                />
              )}

              <IconButton 
                onClick={documentChoice === 'link' ? handleDocumentLink : handleSendMessage}
                sx={{ backgroundColor: '#8b5cf6', color: 'white', '&:hover': { backgroundColor: '#7c3aed' } }}
                disabled={!currentInput.trim() && documentChoice !== 'link'}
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

export default ProjectChatCreator;
