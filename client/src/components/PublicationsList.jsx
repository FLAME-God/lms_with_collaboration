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
  Paper,
  Link
} from '@mui/material';
import { Edit, Delete, GetApp, Description, OpenInNew } from '@mui/icons-material';
import FileUpload from './FileUpload';
import ep3 from '../api/ep3';
import global1 from '../pages/global1';

const PublicationsList = () => {
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedPublication, setSelectedPublication] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchPublications();
  }, []);

  const fetchPublications = async () => {
    setLoading(true);
    try {
      const response = await ep3.get('/getpublicationsbyuser', {
        params: {
          user: global1.userEmail,
          colid: global1.colid
        }
      });
      
      if (response.data.success) {
        setPublications(response.data.data);
      }
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (publication) => {
    setSelectedPublication(publication);
    setFormData({ ...publication });
    setEditDialog(true);
  };

  const handleUpdate = async () => {
    try {
      const response = await ep3.post('/updatepublication', formData, {
        params: { id: selectedPublication._id }
      });
      
      if (response.data.success) {
        setEditDialog(false);
        fetchPublications();
        alert('Publication updated successfully!');
      }
    } catch (error) {
      alert('Failed to update publication');
    }
  };

  const handleDelete = async (publicationId) => {
    if (window.confirm('Are you sure you want to delete this publication?')) {
      try {
        const response = await ep3.get('/deletepublication', {
          params: { id: publicationId }
        });
        
        if (response.data.success) {
          fetchPublications();
          alert('Publication deleted successfully!');
        }
      } catch (error) {
        alert('Failed to delete publication');
      }
    }
  };

  const handleFileUpload = (url) => {
    setFormData({ ...formData, doclink: url });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'published': return 'success';
      case 'accepted': return 'info';
      case 'under review': return 'warning';
      case 'submitted': return 'primary';
      case 'draft': return 'default';
      default: return 'default';
    }
  };

  const getLevelColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'international': return 'error';
      case 'national': return 'success';
      case 'regional': return 'info';
      case 'local': return 'warning';
      default: return 'default';
    }
  };

  const getCitationColor = (index) => {
    switch (index?.toLowerCase()) {
      case 'sci': case 'scie': return 'error';
      case 'ssci': case 'esci': return 'warning';
      case 'scopus': return 'info';
      case 'wos': return 'success';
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
      {publications.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <Description sx={{ fontSize: 60, color: '#ef4444', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#6b7280', mb: 1 }}>
            No publications registered yet
          </Typography>
          <Typography variant="body2" sx={{ color: '#9e9e9e' }}>
            Use the "Create Publication" tab to register your first publication
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {publications.map((publication) => (
            <Grid item xs={12} md={6} lg={4} key={publication._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600, flex: 1, fontSize: '1rem' }}>
                      {publication.title}
                    </Typography>
                    {publication.status1 && (
                      <Chip 
                        label={publication.status1}
                        color={getStatusColor(publication.status1)}
                        size="small"
                      />
                    )}
                  </Box>
                  
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1, fontWeight: 600 }}>
                    {publication.journal}
                  </Typography>
                  
                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Department:</strong> {publication.department}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>Year:</strong> {publication.yop}
                  </Typography>

                  <Typography variant="body2" sx={{ color: '#6b7280', mb: 1 }}>
                    <strong>ISSN:</strong> {publication.issn}
                  </Typography>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                    {publication.ugclisted === 'Yes' && (
                      <Chip label="UGC Listed" color="success" size="small" />
                    )}
                    {publication.level && (
                      <Chip 
                        label={publication.level}
                        color={getLevelColor(publication.level)}
                        size="small"
                        variant="outlined"
                      />
                    )}
                    {publication.citationindex && (
                      <Chip 
                        label={publication.citationindex}
                        color={getCitationColor(publication.citationindex)}
                        size="small"
                        variant="outlined"
                      />
                    )}
                  </Box>

                  {(publication.hindex || publication.citation) && (
                    <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                      {publication.hindex && (
                        <Typography variant="body2" sx={{ color: '#6b7280' }}>
                          <strong>H-Index:</strong> {publication.hindex}
                        </Typography>
                      )}
                      {publication.citation && (
                        <Typography variant="body2" sx={{ color: '#6b7280' }}>
                          <strong>Citations:</strong> {publication.citation}
                        </Typography>
                      )}
                    </Box>
                  )}

                  {publication.comments && (
                    <Typography variant="body2" sx={{ color: '#6b7280', mb: 2, fontStyle: 'italic', fontSize: '0.8rem' }}>
                      "{publication.comments}"
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    {publication.articlelink && (
                      <Button
                        startIcon={<OpenInNew />}
                        href={publication.articlelink}
                        target="_blank"
                        size="small"
                        variant="outlined"
                        color="primary"
                      >
                        Article
                      </Button>
                    )}
                    {publication.journallink && (
                      <Button
                        startIcon={<OpenInNew />}
                        href={publication.journallink}
                        target="_blank"
                        size="small"
                        variant="outlined"
                        color="secondary"
                      >
                        Journal
                      </Button>
                    )}
                    {publication.doclink && (
                      <Button
                        startIcon={<GetApp />}
                        href={publication.doclink}
                        target="_blank"
                        size="small"
                        variant="outlined"
                      >
                        PDF
                      </Button>
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', mt: 'auto' }}>
                    <IconButton
                      onClick={() => handleEdit(publication)}
                      size="small"
                      sx={{ color: '#3b82f6' }}
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(publication._id)}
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
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="lg" fullWidth>
        <DialogTitle>Edit Publication</DialogTitle>
        <DialogContent>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                margin="dense"
                label="Publication Title"
                fullWidth
                value={formData.title || ''}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Journal Name"
                fullWidth
                value={formData.journal || ''}
                onChange={(e) => setFormData({...formData, journal: e.target.value})}
              />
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
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                label="Year of Publication"
                fullWidth
                value={formData.yop || ''}
                onChange={(e) => setFormData({...formData, yop: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                label="ISSN"
                fullWidth
                value={formData.issn || ''}
                onChange={(e) => setFormData({...formData, issn: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                label="UGC Listed"
                select
                fullWidth
                value={formData.ugclisted || ''}
                onChange={(e) => setFormData({...formData, ugclisted: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select option</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
                <option value="Not Sure">Not Sure</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Article Link"
                fullWidth
                type="url"
                value={formData.articlelink || ''}
                onChange={(e) => setFormData({...formData, articlelink: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Journal Link"
                fullWidth
                type="url"
                value={formData.journallink || ''}
                onChange={(e) => setFormData({...formData, journallink: e.target.value})}
              />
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
                <option value="Regional">Regional</option>
                <option value="Local">Local</option>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                label="H-Index"
                fullWidth
                value={formData.hindex || ''}
                onChange={(e) => setFormData({...formData, hindex: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                margin="dense"
                label="Citations"
                fullWidth
                value={formData.citation || ''}
                onChange={(e) => setFormData({...formData, citation: e.target.value})}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                margin="dense"
                label="Citation Index"
                select
                fullWidth
                value={formData.citationindex || ''}
                onChange={(e) => setFormData({...formData, citationindex: e.target.value})}
                SelectProps={{ native: true }}
              >
                <option value="">Select index</option>
                <option value="SCI">SCI</option>
                <option value="SCIE">SCIE</option>
                <option value="SSCI">SSCI</option>
                <option value="ESCI">ESCI</option>
                <option value="Scopus">Scopus</option>
                <option value="WoS">WoS</option>
                <option value="Other">Other</option>
                <option value="None">None</option>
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
                <option value="Published">Published</option>
                <option value="Accepted">Accepted</option>
                <option value="Under Review">Under Review</option>
                <option value="Submitted">Submitted</option>
                <option value="Draft">Draft</option>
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
              Upload PDF Document:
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
            Update Publication
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PublicationsList;
