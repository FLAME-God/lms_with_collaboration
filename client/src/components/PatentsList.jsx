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
import { Edit, Delete, GetApp, Add, Lightbulb } from '@mui/icons-material';
import FileUpload from './FileUpload';
import ep3 from '../api/ep3';
import global1 from '../pages/global1';

const PatentsList = () => {
  const [patents, setPatents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedPatent, setSelectedPatent] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchPatents();
  }, []);

  const fetchPatents = async () => {
    setLoading(true);
    try {
      const response = await ep3.get('/getpatentsbyuser', {
        params: {
          user: global1.userEmail,
          colid: global1.colid
        }
      });
      
      if (response.data.success) {
        setPatents(response.data.data);
      }
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (patent) => {
    setSelectedPatent(patent);
    setFormData({ ...patent });
    setEditDialog(true);
  };

  const handleUpdate = async () => {
    try {
      const response = await ep3.put(`/updatepatent/${selectedPatent._id}`, formData);
      
      if (response.data.success) {
        setEditDialog(false);
        fetchPatents();
        alert('Patent updated successfully!');
      }
    } catch (error) {
      alert('Failed to update patent');
    }
  };

  const handleDelete = async (patentId) => {
    if (window.confirm('Are you sure you want to delete this patent?')) {
      try {
        const response = await ep3.delete(`/deletepatent/${patentId}`);
        
        if (response.data.success) {
          fetchPatents();
          alert('Patent deleted successfully!');
        }
      } catch (error) {
        alert('Failed to delete patent');
      }
    }
  };

  const handleFileUpload = (url) => {
    setFormData({ ...formData, doclink: url });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'granted': return 'success';
      case 'published': return 'info';
      case 'filed': return 'warning';
      case 'rejected': return 'error';
      default: return 'default';
    }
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
      {patents.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Lightbulb sx={{ fontSize: 60, color: '#f59e0b', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#6b7280', mb: 1 }}>
            No patents registered yet
          </Typography>
          <Typography variant="body2" sx={{ color: '#9e9e9e' }}>
            Use the "Create Patent" tab to register your first patent
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {patents.map((patent) => (
            <Grid item xs={12} md={6} lg={4} key={patent._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }}>
                      {patent.title}
                    </Typography>
                    {patent.patentstatus && (
                      <Chip 
                        label={patent.patentstatus}
                        color={getStatusColor(patent.patentstatus)}
                        size="small"
                      />
                    )}
                  </Box>
                  
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Patent Number:</strong> {patent.patentnumber}
                  </Typography>
                  
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Year:</strong> {patent.yop}
                  </Typography>

                  {patent.agency && (
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                      <strong>Agency:</strong> {patent.agency}
                    </Typography>
                  )}

                  {patent.doa && (
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                      <strong>Application Date:</strong> {new Date(patent.doa).toLocaleDateString()}
                    </Typography>
                  )}

                  {patent.comments && (
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, fontStyle: 'italic' }}>
                      "{patent.comments}"
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {patent.doclink && (
                        <Button
                          startIcon={<GetApp />}
                          href={patent.doclink}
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
                        onClick={() => handleEdit(patent)}
                        size="small"
                        sx={{ color: '#3b82f6' }}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(patent._id)}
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
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Patent</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                margin="dense"
                label="Patent Title"
                fullWidth
                value={formData.title || ''}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Patent Number"
                fullWidth
                value={formData.patentnumber || ''}
                onChange={(e) => setFormData({...formData, patentnumber: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Year of Publication"
                fullWidth
                value={formData.yop || ''}
                onChange={(e) => setFormData({...formData, yop: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Application Date"
                type="date"
                fullWidth
                value={formData.doa ? formData.doa.split('T')[0] : ''}
                onChange={(e) => setFormData({...formData, doa: e.target.value})}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Agency"
                fullWidth
                value={formData.agency || ''}
                onChange={(e) => setFormData({...formData, agency: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Status"
                select
                fullWidth
                value={formData.patentstatus || ''}
                onChange={(e) => setFormData({...formData, patentstatus: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select status</option>
                <option value="Filed">Filed</option>
                <option value="Published">Published</option>
                <option value="Granted">Granted</option>
                <option value="Rejected">Rejected</option>
                <option value="Pending">Pending</option>
              </TextField>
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
              Document:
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
            Update Patent
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PatentsList;
