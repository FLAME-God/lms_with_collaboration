import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Chip,
  Alert,
  CircularProgress,
  IconButton,
  Paper
} from '@mui/material';
import { Edit, Delete, GetApp, RecordVoiceOver } from '@mui/icons-material';
import FileUpload from './FileUpload';
import ep3 from '../api/ep3';
import global1 from '../pages/global1';

const SeminarsList = () => {
  const [seminars, setSeminars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedSeminar, setSelectedSeminar] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchSeminars();
  }, []);

  const fetchSeminars = async () => {
    setLoading(true);
    try {
      const response = await ep3.get('/getseminarsbyuser', {
        params: {
          user: global1.userEmail,
          colid: global1.colid
        }
      });
      
      if (response.data.success) {
        setSeminars(response.data.data);
      }
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (seminar) => {
    setSelectedSeminar(seminar);
    setFormData({ ...seminar });
    setEditDialog(true);
  };

  const handleUpdate = async () => {
    try {
      const response = await ep3.post('/updateseminar', formData, {
        params: { id: selectedSeminar._id }
      });
      
      if (response.data.success) {
        setEditDialog(false);
        fetchSeminars();
        alert('Seminar updated successfully!');
      }
    } catch (error) {
      alert('Failed to update seminar');
    }
  };

  const handleDelete = async (seminarId) => {
    if (window.confirm('Are you sure you want to delete this seminar?')) {
      try {
        const response = await ep3.get('/deleteseminar', {
          params: { id: seminarId }
        });
        
        if (response.data.success) {
          fetchSeminars();
          alert('Seminar deleted successfully!');
        }
      } catch (error) {
        alert('Failed to delete seminar');
      }
    }
  };

  const handleFileUpload = (url) => {
    setFormData({ ...formData, doclink: url });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'success';
      case 'upcoming': return 'info';
      case 'cancelled': return 'error';
      case 'postponed': return 'warning';
      default: return 'default';
    }
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'keynote speaker': case 'speaker': return 'error';
      case 'moderator': case 'organizer': return 'success';
      case 'panelist': return 'info';
      case 'participant': return 'default';
      default: return 'default';
    }
  };

  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'international': return 'error';
      case 'national': return 'success';
      case 'state': return 'info';
      case 'regional': return 'warning';
      default: return 'default';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  const getFileName = (url) => {
    if (!url) return '';
    return url.split('/').pop();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', overflow: 'auto', p: 2 }}>
      {seminars.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <RecordVoiceOver sx={{ fontSize: 60, color: '#06b6d4', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#6b7280', mb: 1 }}>
            No seminars registered yet
          </Typography>
          <Typography variant="body2" sx={{ color: '#9e9e9e' }}>
            Use the "Create Seminar" tab to register your first seminar
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {seminars.map((seminar) => (
            <Grid item xs={12} md={6} lg={4} key={seminar._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }}>
                      {seminar.title}
                    </Typography>
                    {seminar.status1 && (
                      <Chip 
                        label={seminar.status1}
                        color={getStatusColor(seminar.status1)}
                        size="small"
                      />
                    )}
                  </Box>
                  
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Duration:</strong> {seminar.duration}
                  </Typography>
                  
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Year:</strong> {seminar.yop}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Organization:</strong> {seminar.membership}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 2 }}>
                    <strong>Amount:</strong> {formatCurrency(seminar.amount)}
                  </Typography>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                    {seminar.type && (
                      <Chip label={seminar.type} size="small" variant="outlined" />
                    )}
                    {seminar.role && (
                      <Chip 
                        label={seminar.role}
                        color={getRoleColor(seminar.role)}
                        size="small"
                      />
                    )}
                    {seminar.level && (
                      <Chip 
                        label={seminar.level}
                        color={getLevelColor(seminar.level)}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>

                  {seminar.paper && (
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 1, fontStyle: 'italic' }}>
                      <strong>Paper:</strong> {seminar.paper}
                    </Typography>
                  )}

                  {seminar.comments && (
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, fontStyle: 'italic', fontSize: '0.8rem' }}>
                      "{seminar.comments}"
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {seminar.doclink && (
                        <Button
                          startIcon={<GetApp />}
                          href={seminar.doclink}
                          target="_blank"
                          size="small"
                          variant="outlined"
                        >
                          Download
                        </Button>
                      )}
                    </Box>
                    
                    <Box>
                      <IconButton
                        onClick={() => handleEdit(seminar)}
                        size="small"
                        sx={{ color: '#3b82f6' }}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(seminar._id)}
                        size="small"
                        sx={{ color: '#ef4444' }}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Edit Seminar</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                margin="dense"
                label="Seminar Title"
                fullWidth
                value={formData.title || ''}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Duration"
                fullWidth
                value={formData.duration || ''}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Year"
                fullWidth
                value={formData.yop || ''}
                onChange={(e) => setFormData({...formData, yop: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Organization/Membership"
                fullWidth
                value={formData.membership || ''}
                onChange={(e) => setFormData({...formData, membership: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Amount Received"
                type="number"
                fullWidth
                value={formData.amount || ''}
                onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                label="Type"
                select
                fullWidth
                value={formData.type || ''}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select type</option>
                <option value="Workshop">Workshop</option>
                <option value="Conference">Conference</option>
                <option value="Training">Training</option>
                <option value="Webinar">Webinar</option>
                <option value="Guest Lecture">Guest Lecture</option>
                <option value="Panel Discussion">Panel Discussion</option>
                <option value="Other">Other</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                label="Role"
                select
                fullWidth
                value={formData.role || ''}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select role</option>
                <option value="Speaker">Speaker</option>
                <option value="Keynote Speaker">Keynote Speaker</option>
                <option value="Panelist">Panelist</option>
                <option value="Moderator">Moderator</option>
                <option value="Participant">Participant</option>
                <option value="Organizer">Organizer</option>
                <option value="Co-organizer">Co-organizer</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                label="Level"
                select
                fullWidth
                value={formData.level || ''}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select level</option>
                <option value="International">International</option>
                <option value="National">National</option>
                <option value="State">State</option>
                <option value="Regional">Regional</option>
                <option value="Local">Local</option>
                <option value="Institutional">Institutional</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Status"
                select
                fullWidth
                value={formData.status1 || ''}
                onChange={(e) => setFormData({...formData, status1: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select status</option>
                <option value="Completed">Completed</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Postponed">Postponed</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Paper Presented"
                fullWidth
                value={formData.paper || ''}
                onChange={(e) => setFormData({...formData, paper: e.target.value})}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                margin="dense"
                label="Comments"
                fullWidth
                multiline
                rows={3}
                value={formData.comments || ''}
                onChange={(e) => setFormData({...formData, comments: e.target.value})}
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 3 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 600 }}>
              Upload Document:
            </Typography>
            <FileUpload onFileUpload={handleFileUpload} />
            {formData.doclink && (
              <Alert severity="success" sx={{ mt: 1 }}>
                Current document: {getFileName(formData.doclink)}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained">
            Update Seminar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SeminarsList;
