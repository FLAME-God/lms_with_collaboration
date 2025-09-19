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
import { Edit, Delete, Science } from '@mui/icons-material';
import ep3 from '../api/ep3';
import global1 from '../pages/global1';

const ProjectsList = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await ep3.get('/getprojectsbyuser', {
        params: {
          user: global1.userEmail,
          colid: global1.colid
        }
      });
      
      if (response.data.success) {
        setProjects(response.data.data);
      }
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (project) => {
    setSelectedProject(project);
    setFormData({ ...project });
    setEditDialog(true);
  };

  const handleUpdate = async () => {
    try {
      const response = await ep3.post('/updateproject', formData, {
        params: { id: selectedProject._id }
      });
      
      if (response.data.success) {
        setEditDialog(false);
        fetchProjects();
        alert('Project updated successfully!');
      }
    } catch (error) {
      alert('Failed to update project');
    }
  };

  const handleDelete = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        const response = await ep3.get('/deleteproject', {
          params: { id: projectId }
        });
        
        if (response.data.success) {
          fetchProjects();
          alert('Project deleted successfully!');
        }
      } catch (error) {
        alert('Failed to delete project');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'success';
      case 'ongoing': return 'info';
      case 'suspended': return 'warning';
      case 'terminated': return 'error';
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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ height: '100%', overflow: 'auto', p: 2 }}>
      {projects.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Science sx={{ fontSize: 60, color: '#8b5cf6', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#6b7280', mb: 1 }}>
            No projects registered yet
          </Typography>
          <Typography variant="body2" sx={{ color: '#9e9e9e' }}>
            Use the "Create Project" tab to register your first project
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {projects.map((project) => (
            <Grid item xs={12} md={6} lg={4} key={project._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, flex: 1 }}>
                      {project.project}
                    </Typography>
                    {project.status1 && (
                      <Chip 
                        label={project.status1}
                        color={getStatusColor(project.status1)}
                        size="small"
                      />
                    )}
                  </Box>
                  
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Agency:</strong> {project.agency}
                  </Typography>
                  
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Type:</strong> {project.type}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Department:</strong> {project.department}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Funding:</strong> {formatCurrency(project.funds)}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Duration:</strong> {project.duration}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 2 }}>
                    <strong>Year:</strong> {project.yop}
                  </Typography>

                  {project.level && (
                    <Box sx={{ mb: 2 }}>
                      <Chip 
                        label={`${project.level} Level`}
                        color={getLevelColor(project.level)}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  )}

                  {project.comments && (
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, fontStyle: 'italic' }}>
                      "{project.comments}"
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 'auto' }}>
                    <IconButton
                      onClick={() => handleEdit(project)}
                      size="small"
                      sx={{ color: '#3b82f6' }}
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(project._id)}
                      size="small"
                      sx={{ color: '#ef4444' }}
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Project</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                margin="dense"
                label="Project Title"
                fullWidth
                value={formData.project || ''}
                onChange={(e) => setFormData({...formData, project: e.target.value})}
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
                label="Type"
                select
                fullWidth
                value={formData.type || ''}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select type</option>
                <option value="Research">Research</option>
                <option value="Development">Development</option>
                <option value="Consultancy">Consultancy</option>
                <option value="Training">Training</option>
                <option value="Innovation">Innovation</option>
                <option value="Other">Other</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Department"
                fullWidth
                value={formData.department || ''}
                onChange={(e) => setFormData({...formData, department: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Funding Amount"
                type="number"
                fullWidth
                value={formData.funds || ''}
                onChange={(e) => setFormData({...formData, funds: parseFloat(e.target.value)})}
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
                label="Level"
                select
                fullWidth
                value={formData.level || ''}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select level</option>
                <option value="National">National</option>
                <option value="International">International</option>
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
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Suspended">Suspended</option>
                <option value="Terminated">Terminated</option>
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
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button onClick={handleUpdate} variant="contained">
            Update Project
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectsList;
