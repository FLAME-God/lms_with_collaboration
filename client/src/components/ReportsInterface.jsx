import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Grid,
  List,
  ListItem,
  TextField
} from '@mui/material';
import { Download, Class, DateRange, Refresh, PictureAsPdf, School } from '@mui/icons-material';
import ep3 from '../api/ep3';
import global1 from '../pages/global1';
import { generatePDF } from '../utils/pdfExport';

const ReportsInterface = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [reportType, setReportType] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const messagesEndRef = useRef(null);

  // Single Student Form Component
  const SingleStudentForm = ({ onSubmit }) => {
    const [formData, setFormData] = useState({
      regno: '',
      coursecode: ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      if (formData.regno && formData.coursecode) {
        onSubmit(formData);
      }
    };

    return (
      <Card sx={{ mt: 2, p: 2 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Student Details</Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Student Registration Number"
                value={formData.regno}
                onChange={(e) => setFormData({...formData, regno: e.target.value})}
                required
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Course Code"
                value={formData.coursecode}
                onChange={(e) => setFormData({...formData, coursecode: e.target.value})}
                required
                size="small"
              />
            </Grid>
            <Grid item xs={12}>
              <Button
                type="submit"
                variant="contained"
                sx={{ backgroundColor: '#059669', '&:hover': { backgroundColor: '#047857' } }}
              >
                Generate Report
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Card>
    );
  };

  useEffect(() => {
    setMessages([{
      type: 'bot',
      content: `👋 Hello ${global1.userName}! I'm your attendance report assistant. I can help you generate comprehensive reports:`,
      timestamp: new Date()
    }, {
      type: 'bot',
      content: `📊 **Class Report** - Detailed attendance analysis for a specific class
🎓 **Single Student Report** - Detailed report for one specific student
📅 **Date Range Report** - Attendance summary for a specific time period

What type of report would you like to generate?`,
      timestamp: new Date(),
      showOptions: true
    }]);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // PDF export function
  const exportReportAsPDF = async () => {
    if (!reportData) return;
    setIsGeneratingPDF(true);
    try {
      let filename = `attendance_report_${Date.now()}.pdf`;
      if (reportData.type === 'class')
        filename = `class_report_${reportData.classInfo?.coursecode || 'unknown'}_${Date.now()}.pdf`;
      else if (reportData.type === 'single')
        filename = `single_student_report_${reportData.student?.regno || 'unknown'}_${Date.now()}.pdf`;
      else if (reportData.type === 'daterange')
        filename = `date_range_report_${Date.now()}.pdf`;
      await generatePDF('report-content', filename);
      setMessages(prev => [...prev, {
        type: 'bot',
        content: `📄 PDF report generated successfully! Check your downloads folder for ${filename}`,
        timestamp: new Date()
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        content: '❌ Failed to generate PDF. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // CSV export function
  const exportReport = () => {
    if (!reportData) return;
    let csvContent = '';
    let filename = `attendance_report_${Date.now()}.csv`;
    
    if (reportData.type === 'single') {
      csvContent = 'Date,Attendance\n';
      reportData.student.dailyAttendance.forEach(day => {
        csvContent += `${day.date},${day.attendance}\n`;
      });
      filename = `single_student_report_${reportData.student.regno}_${Date.now()}.csv`;
    } else if (reportData.type === 'class') {
      csvContent = 'Student Name,Registration No,Total Classes,Present,Absent,Attendance %\n';
      reportData.students.forEach(student => {
        csvContent += `${student.student},${student.regno},${student.totalClasses},${student.presentCount},${student.absentCount},${student.attendancePercentage}\n`;
      });
      filename = `class_report_${reportData.classInfo?.coursecode || 'unknown'}_${Date.now()}.csv`;
    } else if (reportData.type === 'daterange') {
      csvContent = 'Date,Total Students,Total Classes,Present,Absent,Attendance Rate\n';
      reportData.dateRange.forEach(day => {
        csvContent += `${day.date},${day.totalStudents},${day.totalClasses},${day.totalPresent},${day.totalAbsent},${day.attendanceRate}\n`;
      });
      filename = `date_range_report_${Date.now()}.csv`;
    }

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
    setMessages(prev => [...prev, {
      type: 'bot',
      content: `📥 Report exported as ${filename}. Check your downloads folder!`,
      timestamp: new Date()
    }]);
  };

  const handleReportTypeSelection = async (type) => {
    setMessages(prev => [...prev, {
      type: 'user',
      content: type === 'class' ? '📊 Class Report'
        : type === 'single' ? '🎓 Single Student Report'
        : '📅 Date Range Report',
      timestamp: new Date()
    }]);
    setReportType(type);
    setTimeout(() => {
      if (type === 'class') handleClassReportFlow();
      else if (type === 'single') handleSingleStudentReportFlow();
      else handleDateRangeReportFlow();
    }, 500);
  };

  const handleSingleStudentReportFlow = () => {
    setMessages(prev => [...prev, {
      type: 'bot',
      content: '🎓 I\'ll generate a detailed report for a single student. Please provide the student details:',
      timestamp: new Date(),
      showSingleStudentForm: true
    }]);
  };

  const generateSingleStudentReport = async (formData) => {
    setMessages(prev => [...prev, {
      type: 'user',
      content: `📊 Generate report for student: ${formData.regno} in course: ${formData.coursecode}`,
      timestamp: new Date()
    }]);

    setMessages(prev => [...prev, {
      type: 'bot',
      content: '⏳ Analyzing student attendance data for the last month...',
      timestamp: new Date()
    }]);

    setIsLoading(true);
    
    try {
      const response = await ep3.get('/getsinglestudentreport', {
        params: {
          user: global1.userEmail,
          colid: global1.colid,
          coursecode: formData.coursecode,
          regno: formData.regno
        }
      });

      if (response.data.success) {
        const data = response.data.data;
        setReportData({
          type: 'single',
          student: data.student,
          period: data.period
        });

        setMessages(prev => [...prev, {
          type: 'bot',
          content: `✅ Single student report generated successfully!
          
📊 **Summary:**
• Student: ${data.student.student}
• Registration No: ${data.student.regno}
• Course: ${data.student.course} (${data.student.coursecode})
• Days Present in Last Month: ${data.student.daysPresent} days
• Total Classes: ${data.student.totalClasses}
• Attendance Rate: ${data.student.attendancePercentage}%`,
          timestamp: new Date(),
          showReport: true
        }]);
      } else {
        setMessages(prev => [...prev, {
          type: 'bot',
          content: '❌ No attendance data found for this student. Please check the details and try again.',
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        content: '❌ Failed to generate single student report. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClassReportFlow = async () => {
    setMessages(prev => [...prev, {
      type: 'bot',
      content: '📚 Great! I\'ll generate a detailed class attendance report. Let me fetch your classes...',
      timestamp: new Date()
    }]);
    setIsLoading(true);
    try {
      const response = await ep3.get('/getclassesbyuser', {
        params: { user: global1.userEmail, colid: global1.colid }
      });
      if (response.data.success && response.data.data.length > 0) {
        setMessages(prev => [...prev, {
          type: 'bot',
          content: `Found ${response.data.data.length} classes! Select a class to generate its detailed attendance report:`,
          timestamp: new Date(),
          showClasses: true,
          classData: response.data.data
        }]);
      } else {
        setMessages(prev => [...prev, {
          type: 'bot',
          content: '❌ No classes found. Please create classes first.',
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        content: '❌ Failed to fetch classes. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateClassReport = async (selectedClass) => {
    setMessages(prev => [...prev, {
      type: 'user',
      content: `📊 Generate report for: ${selectedClass.course} (${selectedClass.coursecode})`,
      timestamp: new Date()
    }]);
    setMessages(prev => [...prev, {
      type: 'bot',
      content: '⏳ Analyzing attendance data using advanced aggregation...',
      timestamp: new Date()
    }]);
    setIsLoading(true);
    try {
      const response = await ep3.get('/getclassreportaggregate', {
        params: {
          user: global1.userEmail,
          coursecode: selectedClass.coursecode,
          colid: global1.colid,
          semester: selectedClass.semester,
          section: selectedClass.section
        }
      });
      if (response.data.success) {
        const data = response.data.data;
        setReportData({
          type: 'class',
          classInfo: selectedClass,
          students: data.students || [],
          summary: data.summary || {}
        });
        setMessages(prev => [...prev, {
          type: 'bot',
          content: `✅ Class attendance report generated successfully!`,
          timestamp: new Date(),
          showReport: true
        }]);
      } else {
        setMessages(prev => [...prev, {
          type: 'bot',
          content: '❌ No attendance data found for this class. Make sure attendance has been marked.',
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        content: '❌ Failed to generate class report. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateRangeReportFlow = () => {
    setMessages(prev => [...prev, {
      type: 'bot',
      content: '📅 I\'ll generate an attendance summary report for the last 30 days.',
      timestamp: new Date()
    }]);
    generateDateRangeReport();
  };

  const generateDateRangeReport = async () => {
    setIsLoading(true);
    try {
      const endDate = new Date();
      const startDate = new Date(); 
      startDate.setDate(endDate.getDate() - 30);
      
      const response = await ep3.get('/getattendancesummarybydate', {
        params: {
          user: global1.userEmail,
          colid: global1.colid,
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')
        }
      });
      if (response.data.success) {
        setReportData({
          type: 'daterange',
          dateRange: response.data.data,
          startDate: startDate.toLocaleDateString(),
          endDate: endDate.toLocaleDateString()
        });
        setMessages(prev => [...prev, {
          type: 'bot',
          content: `✅ Date range attendance report generated successfully!`,
          timestamp: new Date(),
          showReport: true
        }]);
      } else {
        setMessages(prev => [...prev, {
          type: 'bot',
          content: '❌ No attendance data found for the specified date range.',
          timestamp: new Date()
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        content: '❌ Failed to generate date range report. Please try again.',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([{
      type: 'bot',
      content: `👋 Hello ${global1.userName}! I'm your attendance report assistant. I can help you generate comprehensive reports:`,
      timestamp: new Date()
    }, {
      type: 'bot',
      content: `📊 **Class Report** - Detailed attendance analysis for a specific class
🎓 **Single Student Report** - Detailed report for one specific student
📅 **Date Range Report** - Attendance summary for a specific time period

What type of report would you like to generate?`,
      timestamp: new Date(),
      showOptions: true
    }]);
    setReportData(null);
    setReportType(null);
  };

  const formatDate = (timestamp) => new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#f5f5f5' }}>
      <Box sx={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Chat Section */}
        <Box sx={{
          flex: reportData ? 1 : 2,
          display: 'flex', flexDirection: 'column',
          borderRight: reportData ? '1px solid #e5e7eb' : 'none',
          minWidth: 400
        }}>
          <Box sx={{ flex: 1, overflow: 'auto', p: { xs: 1, sm: 2 } }}>
            <List sx={{ p: 0 }}>
              {messages.map((message, idx) => (
                <ListItem key={idx} sx={{ p: 0.5, display: 'block' }}>
                  <Box sx={{
                    display: 'flex',
                    justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                    mb: 1
                  }}>
                    <Paper
                      elevation={1}
                      sx={{
                        maxWidth: { xs: '85%', sm: '80%' },
                        p: { xs: 1.5, sm: 2 },
                        borderRadius: 2,
                        backgroundColor: message.type === 'user' ? '#e11d48' : 'white',
                        color: message.type === 'user' ? 'white' : 'black'
                      }}
                    >
                      <Typography variant="body2" sx={{
                        wordBreak: 'break-word',
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                        whiteSpace: 'pre-line'
                      }}>
                        {message.content}
                      </Typography>

                      {/* Report Type Options - REMOVED Student Report Button */}
                      {message.showOptions && (
                        <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          <Button variant="contained" startIcon={<Class />}
                            onClick={() => handleReportTypeSelection('class')}
                            size="small"
                            sx={{ backgroundColor: '#059669', '&:hover': { backgroundColor: '#047857' } }}>
                            Class Report
                          </Button>
                          <Button variant="contained" startIcon={<School />}
                            onClick={() => handleReportTypeSelection('single')}
                            size="small"
                            sx={{ backgroundColor: '#f59e0b', '&:hover': { backgroundColor: '#d97706' } }}>
                            Single Student
                          </Button>
                          <Button variant="contained" startIcon={<DateRange />}
                            onClick={() => handleReportTypeSelection('daterange')}
                            size="small"
                            sx={{ backgroundColor: '#dc2626', '&:hover': { backgroundColor: '#b91c1c' } }}>
                            Date Range
                          </Button>
                        </Box>
                      )}

                      {/* Single Student Form */}
                      {message.showSingleStudentForm && (
                        <SingleStudentForm onSubmit={generateSingleStudentReport} />
                      )}

                      {/* Class Selection */}
                      {message.showClasses && message.classData && (
                        <Box sx={{ mt: 2, maxHeight: 180, overflow: 'auto' }}>
                          {message.classData.map((classItem) => (
                            <Button
                              key={classItem._id}
                              variant="outlined"
                              onClick={() => generateClassReport(classItem)}
                              size="small"
                              sx={{
                                display: 'block',
                                mb: 1,
                                textAlign: 'left',
                                width: '100%',
                                justifyContent: 'flex-start'
                              }}>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {classItem.course} ({classItem.coursecode})
                                </Typography>
                                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                                  {classItem.semester} Sem • Section {classItem.section} • {classItem.program}
                                </Typography>
                              </Box>
                            </Button>
                          ))}
                        </Box>
                      )}

                      <Typography variant="caption" sx={{
                        display: 'block',
                        textAlign: 'right',
                        mt: 0.5,
                        opacity: 0.7,
                        fontSize: '0.7rem'
                      }}>
                        {formatDate(message.timestamp)}
                      </Typography>
                    </Paper>
                  </Box>
                </ListItem>
              ))}
              {isLoading && (
                <ListItem sx={{ p: 0.5, display: 'block' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <Paper elevation={1} sx={{
                      p: 2,
                      borderRadius: 2,
                      backgroundColor: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      <CircularProgress size={20} />
                      <Typography variant="body2">Generating report...</Typography>
                    </Paper>
                  </Box>
                </ListItem>
              )}
              <div ref={messagesEndRef} />
            </List>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ p: 2, borderTop: '1px solid #e5e7eb', backgroundColor: 'white' }}>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button variant="outlined" startIcon={<Refresh />} onClick={resetChat} size="small">
                New Report
              </Button>
              {reportData && (
                <>
                  <Button variant="contained" startIcon={<Download />}
                    onClick={exportReport}
                    size="small"
                    sx={{ backgroundColor: '#059669', '&:hover': { backgroundColor: '#047857' } }}>
                    Export CSV
                  </Button>
                  <Button variant="contained" startIcon={<PictureAsPdf />}
                    onClick={exportReportAsPDF}
                    disabled={isGeneratingPDF}
                    size="small"
                    sx={{ backgroundColor: '#dc2626', '&:hover': { backgroundColor: '#b91c1c' } }}>
                    {isGeneratingPDF ? <CircularProgress size={20} color="inherit" /> : 'Export PDF'}
                  </Button>
                </>
              )}
            </Box>
          </Box>
        </Box>

        {/* Report Display Section */}
        {reportData && (
          <Box sx={{ flex: 2, overflow: 'auto', backgroundColor: 'white' }}>
            <Box id="report-content" sx={{
              width: '794px',
              maxWidth: '794px',
              background: '#fff',
              padding: '15px',
              margin: '0 auto',
              fontSize: '12px'
            }}>
              {/* Header */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, color: '#374151', fontSize: '18px' }}>
                  📊 {reportData.type === 'class' ? 'Class Attendance Report' :
                    reportData.type === 'single' ? 'Single Student Report' : 'Date Range Report'}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button variant="contained" startIcon={<Download />}
                    onClick={exportReport}
                    size="small"
                    sx={{ backgroundColor: '#059669', '&:hover': { backgroundColor: '#047857' } }}>
                    Export CSV
                  </Button>
                  <Button variant="contained" startIcon={<PictureAsPdf />}
                    onClick={exportReportAsPDF}
                    disabled={isGeneratingPDF}
                    size="small"
                    sx={{ backgroundColor: '#dc2626', '&:hover': { backgroundColor: '#b91c1c' } }}>
                    {isGeneratingPDF ? <CircularProgress size={20} color="inherit" /> : 'Export PDF'}
                  </Button>
                </Box>
              </Box>

              {/* Single Student Report */}
              {reportData.type === 'single' && (
                <Card elevation={2}>
                  <CardContent>
                    {/* Student Info */}
                    <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8fafc', borderRadius: 1 }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" sx={{ fontSize: '11px' }}>
                            <strong>Student:</strong> {reportData.student.student}
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '11px' }}>
                            <strong>Registration No:</strong> {reportData.student.regno}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" sx={{ fontSize: '11px' }}>
                            <strong>Course:</strong> {reportData.student.course}
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '11px' }}>
                            <strong>Course Code:</strong> {reportData.student.coursecode}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>

                    {/* Summary Cards */}
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={6} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center', p: 1 }}>
                            <Typography variant="h6" color="primary" sx={{ fontSize: '14px' }}>
                              {reportData.student.daysPresent}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '10px' }}>Days Present</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center', p: 1 }}>
                            <Typography variant="h6" color="success.main" sx={{ fontSize: '14px' }}>
                              {reportData.student.totalClasses}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '10px' }}>Total Classes</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center', p: 1 }}>
                            <Typography variant="h6" color="info.main" sx={{ fontSize: '14px' }}>
                              {reportData.student.totalPresent}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '10px' }}>Present</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center', p: 1 }}>
                            <Typography variant="h6" color="secondary.main" sx={{ fontSize: '14px' }}>
                              {reportData.student.attendancePercentage}%
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '10px' }}>Attendance Rate</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>

                    {/* Daily Attendance Table */}
                    <Typography variant="h6" sx={{ mb: 2, fontSize: '14px' }}>
                      Daily Attendance ({reportData.period.startDate} to {reportData.period.endDate})
                    </Typography>
                    <TableContainer sx={{ width: '100%' }}>
                      <Table size="small" sx={{
                        width: '100%',
                        '& .MuiTableCell-root': {
                          padding: '4px 6px',
                          fontSize: '11px',
                        }
                      }}>
                        <TableHead>
                          <TableRow sx={{ backgroundColor: '#f9fafb' }}>
                            <TableCell sx={{ width: '50%' }}><strong>Date</strong></TableCell>
                            <TableCell align="center" sx={{ width: '50%' }}><strong>Attendance</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {reportData.student.dailyAttendance.map((day, index) => (
                            <TableRow key={index} hover>
                              <TableCell sx={{ fontSize: '11px' }}>
                                {new Date(day.date).toLocaleDateString()}
                              </TableCell>
                              <TableCell align="center">
                                <Chip
                                  label={day.attendance}
                                  color={day.attendance === 'Present' ? 'success' : 'error'}
                                  size="small"
                                  sx={{ 
                                    minWidth: '70px',
                                    fontSize: '10px',
                                    height: '22px'
                                  }}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              )}

              {/* Class Report */}
              {reportData.type === 'class' && (
                <Card elevation={2}>
                  <CardContent>
                    <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8fafc', borderRadius: 1 }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" sx={{ fontSize: '11px' }}>
                            <strong>Course:</strong> {reportData.classInfo.course}
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '11px' }}>
                            <strong>Code:</strong> {reportData.classInfo.coursecode}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" sx={{ fontSize: '11px' }}>
                            <strong>Semester:</strong> {reportData.classInfo.semester}
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '11px' }}>
                            <strong>Section:</strong> {reportData.classInfo.section}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>

                    <Grid container spacing={2} sx={{ mb: 3 }}>
                      <Grid item xs={6} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center', p: 1 }}>
                            <Typography variant="h6" color="primary" sx={{ fontSize: '14px' }}>
                              {reportData.summary.totalStudents || 0}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '10px' }}>Total Students</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center', p: 1 }}>
                            <Typography variant="h6" color="success.main" sx={{ fontSize: '14px' }}>
                              {reportData.summary.totalClasses || 0}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '10px' }}>Total Classes</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center', p: 1 }}>
                            <Typography variant="h6" color="info.main" sx={{ fontSize: '14px' }}>
                              {reportData.summary.totalPresent || 0}
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '10px' }}>Present</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                      <Grid item xs={6} sm={3}>
                        <Card variant="outlined">
                          <CardContent sx={{ textAlign: 'center', p: 1 }}>
                            <Typography variant="h6" color="secondary.main" sx={{ fontSize: '14px' }}>
                              {reportData.summary.overallAttendanceRate || 0}%
                            </Typography>
                            <Typography variant="caption" sx={{ fontSize: '10px' }}>Attendance Rate</Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>

                    <TableContainer sx={{ width: '100%' }}>
                      <Table size="small" sx={{
                        width: '100%',
                        '& .MuiTableCell-root': {
                          padding: '4px 6px',
                          fontSize: '11px',
                        }
                      }}>
                        <TableHead>
                          <TableRow sx={{ backgroundColor: '#f9fafb' }}>
                            <TableCell sx={{ width: '25%' }}><strong>Student Name</strong></TableCell>
                            <TableCell sx={{ width: '15%' }}><strong>Reg. No.</strong></TableCell>
                            <TableCell align="center" sx={{ width: '12%' }}><strong>Classes</strong></TableCell>
                            <TableCell align="center" sx={{ width: '12%' }}><strong>Present</strong></TableCell>
                            <TableCell align="center" sx={{ width: '12%' }}><strong>Absent</strong></TableCell>
                            <TableCell align="center" sx={{ width: '14%' }}><strong>Rate</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {reportData.students.map((student, index) => (
                            <TableRow key={index} hover>
                              <TableCell sx={{ 
                                maxWidth: '150px', 
                                overflow: 'hidden', 
                                textOverflow: 'ellipsis',
                                fontSize: '11px'
                              }}>
                                {student.student}
                              </TableCell>
                              <TableCell sx={{ fontSize: '11px' }}>{student.regno}</TableCell>
                              <TableCell align="center" sx={{ fontSize: '11px' }}>{student.totalClasses}</TableCell>
                              <TableCell align="center" sx={{ fontSize: '11px' }}>{student.presentCount}</TableCell>
                              <TableCell align="center" sx={{ fontSize: '11px' }}>{student.absentCount}</TableCell>
                              <TableCell align="center">
                                <Chip
                                  label={`${student.attendancePercentage || 0}%`}
                                  color={parseFloat(student.attendancePercentage || 0) >= 75 ? 'success' :
                                         parseFloat(student.attendancePercentage || 0) >= 60 ? 'warning' : 'error'}
                                  size="small"
                                  sx={{ 
                                    minWidth: '45px',
                                    fontSize: '10px',
                                    height: '22px'
                                  }}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              )}

              {/* Date Range Report */}
              {reportData.type === 'daterange' && (
                <Card elevation={2}>
                  <CardContent>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ fontSize: '11px' }}>
                        <strong>Period:</strong> {reportData.startDate} to {reportData.endDate}
                      </Typography>
                    </Box>
                    <TableContainer sx={{ width: '100%' }}>
                      <Table size="small" sx={{
                        width: '100%',
                        '& .MuiTableCell-root': {
                          padding: '4px 6px',
                          fontSize: '11px',
                        }
                      }}>
                        <TableHead>
                          <TableRow sx={{ backgroundColor: '#f9fafb' }}>
                            <TableCell sx={{ width: '20%' }}><strong>Date</strong></TableCell>
                            <TableCell align="center" sx={{ width: '15%' }}><strong>Students</strong></TableCell>
                            <TableCell align="center" sx={{ width: '15%' }}><strong>Classes</strong></TableCell>
                            <TableCell align="center" sx={{ width: '15%' }}><strong>Present</strong></TableCell>
                            <TableCell align="center" sx={{ width: '15%' }}><strong>Absent</strong></TableCell>
                            <TableCell align="center" sx={{ width: '20%' }}><strong>Rate</strong></TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {reportData.dateRange.map((day, index) => (
                            <TableRow key={index} hover>
                              <TableCell sx={{ fontSize: '11px' }}>
                                {new Date(day.date).toLocaleDateString()}
                              </TableCell>
                              <TableCell align="center" sx={{ fontSize: '11px' }}>{day.totalStudents}</TableCell>
                              <TableCell align="center" sx={{ fontSize: '11px' }}>{day.totalClasses}</TableCell>
                              <TableCell align="center" sx={{ fontSize: '11px' }}>{day.totalPresent}</TableCell>
                              <TableCell align="center" sx={{ fontSize: '11px' }}>{day.totalAbsent}</TableCell>
                              <TableCell align="center">
                                <Chip
                                  label={`${day.attendanceRate || 0}%`}
                                  color={parseFloat(day.attendanceRate || 0) >= 75 ? 'success' :
                                         parseFloat(day.attendanceRate || 0) >= 60 ? 'warning' : 'error'}
                                  size="small"
                                  sx={{ 
                                    minWidth: '45px',
                                    fontSize: '10px',
                                    height: '22px'
                                  }}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              )}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ReportsInterface;
