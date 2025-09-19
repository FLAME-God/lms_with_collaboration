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
import { Send, RecordVoiceOver, CheckCircle } from '@mui/icons-material';
import FileUploadWithOCR from './FileUploadWithOCR';
import ep3 from '../api/ep3';
import global1 from '../pages/global1';

const SeminarChatCreator = () => {
  const [messages, setMessages] = useState([]);
  const [currentInput, setCurrentInput] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [seminarData, setSeminarData] = useState({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [showDocumentOptions, setShowDocumentOptions] = useState(false);
  const [documentChoice, setDocumentChoice] = useState('');
  const [validationResults, setValidationResults] = useState(null);
  const messagesEndRef = useRef(null);

  // Field mappings for OCR validation
  const fieldMappings = {
    title: ['title', 'seminar', 'topic', 'subject', 'theme'],
    duration: ['duration', 'time', 'hours', 'days', 'period'],
    yop: ['year', 'date', '2024', '2023'],
    membership: ['organization', 'association', 'society', 'institution'],
    amount: ['amount', 'fee', 'payment', 'rupees', 'inr', '₹', 'cost'],
    type: ['workshop', 'conference', 'training', 'webinar', 'lecture'],
    role: ['speaker', 'participant', 'organizer', 'moderator', 'panelist'],
    level: ['international', 'national', 'state', 'regional', 'local']
  };

  const seminarQuestions = [
    {
      field: 'title',
      question: 'What is the title of your seminar?',
      type: 'text',
      required: true,
      placeholder: 'Enter seminar title'
    },
    {
      field: 'duration',
      question: 'What was the duration of the seminar?',
      type: 'text',
      required: true,
      placeholder: 'e.g., 2 hours, 1 day, 3 days'
    },
    {
      field: 'yop',
      question: 'In which year did this seminar take place?',
      type: 'text',
      required: true,
      placeholder: 'Enter year (e.g., 2024)'
    },
    {
      field: 'membership',
      question: 'What type of membership/organization was this seminar associated with?',
      type: 'text',
      required: true,
      placeholder: 'e.g., IEEE, ACM, University, Company'
    },
    {
      field: 'amount',
      question: 'What amount did you receive for this seminar?',
      type: 'number',
      required: true,
      placeholder: 'Enter amount in rupees (0 if no payment)'
    },
    {
      field: 'type',
      question: 'What type of seminar was this? (Optional)',
      type: 'select',
      required: false,
      options: ['Workshop', 'Conference', 'Training', 'Webinar', 'Guest Lecture', 'Panel Discussion', 'Other']
    },
    {
      field: 'role',
      question: 'What was your role in this seminar? (Optional)',
      type: 'select',
      required: false,
      options: ['Speaker', 'Keynote Speaker', 'Panelist', 'Moderator', 'Participant', 'Organizer', 'Co-organizer']
    },
    {
      field: 'level',
      question: 'What was the level/scope of this seminar? (Optional)',
      type: 'select',
      required: false,
      options: ['International', 'National', 'State', 'Regional', 'Local', 'Institutional']
    },
    {
      field: 'paper',
      question: 'Did you present a paper? If yes, what was the title? (Optional)',
      type: 'text',
      required: false,
      placeholder: 'Enter paper title or write "No paper presented"'
    },
    {
      field: 'status1',
      question: 'What is the status of this seminar? (Optional)',
      type: 'select',
      required: false,
      options: ['Completed', 'Upcoming', 'Cancelled', 'Postponed']
    },
    {
      field: 'comments',
      question: 'Any additional comments about this seminar? (Optional)',
      type: 'textarea',
      required: false,
      placeholder: 'Enter any additional details, outcomes, or feedback'
    },
    {
      field: 'doclink',
      question: 'Would you like to add supporting documents (certificate, presentation, etc.)? (Optional)',
      type: 'document',
      required: false
    }
  ];

  useEffect(() => {
    setMessages([{
      type: 'bot',
      content: `👋 Hello ${global1.userName}! I'll help you register a new seminar. Let's collect the necessary information.`,
      timestamp: new Date()
    }, {
      type: 'bot',
      content: seminarQuestions[0].question,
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

    const currentQuestion = seminarQuestions[currentStep];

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

      setSeminarData(prev => ({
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
    setSeminarData(prev => ({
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
      setSeminarData(prev => ({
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
    if (currentStep < seminarQuestions.length - 1) {
      setTimeout(() => {
        const nextQuestion = seminarQuestions[currentStep + 1];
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
          content: '✅ Excellent! I have collected all the seminar information. Here\'s a summary:',
          timestamp: new Date()
        }]);
        setIsCompleted(true);
        setCurrentInput('');
      }, 1000);
    }
  };

  const handleSubmitSeminar = async () => {
    setIsSubmitting(true);
    try {
      const response = await ep3.post('/createseminar', {
        name: global1.userName,
        user: global1.userEmail,
        colid: global1.colid,
        ...seminarData
      });

      if (response.data.success) {
        setMessages(prev => [...prev, {
          type: 'bot',
          content: '🎉 Excellent! Your seminar has been successfully registered in the system.',
          timestamp: new Date()
        }, {
          type: 'bot',
          content: 'You can view and manage all your seminars in the "My Seminars" tab.',
          timestamp: new Date()
        }]);

        setTimeout(() => {
          setSeminarData({});
          setCurrentStep(0);
          setIsCompleted(false);
          setDocumentChoice('');
          setValidationResults(null);
          setMessages([{
            type: 'bot',
            content: '🚀 Ready to register another seminar? Let\'s begin!',
            timestamp: new Date()
          }, {
            type: 'bot',
            content: seminarQuestions[0].question,
            timestamp: new Date()
          }]);
        }, 3000);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        content: '❌ Sorry, there was an error saving your seminar. Please try again.',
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
        <Box sx={{ backgroundColor: '#06b6d4', color: 'white', padding: 2, borderRadius: '12px 12px 0 0' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <RecordVoiceOver />
            Seminar Registration Assistant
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
                    backgroundColor: message.type === 'user' ? '#06b6d4' : '#e5e7eb',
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
              <Box sx={{ padding: 3, backgroundColor: '#ecfeff', borderRadius: 2, margin: 2 }}>
                <Typography variant="h6" sx={{ color: '#06b6d4', marginBottom: 2 }}>
                  <CheckCircle sx={{ verticalAlign: 'middle', marginRight: 1 }} />
                  Seminar Summary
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
                  {Object.entries(seminarData).map(([key, value]) => {
                    const question = seminarQuestions.find(q => q.field === key);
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
                           key === 'amount' ? formatCurrency(value) : value}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleSubmitSeminar}
                  disabled={isSubmitting}
                  startIcon={isSubmitting ? <CircularProgress size={20} /> : <CheckCircle />}
                  sx={{ backgroundColor: '#06b6d4', '&:hover': { backgroundColor: '#0891b2' }, marginTop: 2 }}
                >
                  {isSubmitting ? 'Saving...' : 'Save Seminar'}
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
              formData={seminarData}
              fieldMappings={fieldMappings}
              documentType="seminar"
            />
          </Box>
        )}

        {/* Input Section */}
        {!isCompleted && !showFileUpload && !showDocumentOptions && (
          <Box sx={{ padding: 2, borderTop: '1px solid #e5e7eb' }}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
              {seminarQuestions[currentStep]?.type === 'select' ? (
                <TextField
                  select
                  fullWidth
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={seminarQuestions[currentStep]?.placeholder}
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
                  {seminarQuestions[currentStep]?.options?.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </TextField>
              ) : seminarQuestions[currentStep]?.type === 'textarea' ? (
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={seminarQuestions[currentStep]?.placeholder}
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                      backgroundColor: '#f8fafc'
                    }
                  }}
                />
              ) : seminarQuestions[currentStep]?.type === 'number' ? (
                <TextField
                  fullWidth
                  type="number"
                  value={currentInput}
                  onChange={(e) => setCurrentInput(e.target.value)}
                  placeholder={seminarQuestions[currentStep]?.placeholder}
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
                  placeholder={seminarQuestions[currentStep]?.placeholder}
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
                sx={{ backgroundColor: '#06b6d4', color: 'white', '&:hover': { backgroundColor: '#0891b2' } }}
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

export default SeminarChatCreator;
