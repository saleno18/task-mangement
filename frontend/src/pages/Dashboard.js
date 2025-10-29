import React, { useEffect, useState } from 'react';
import {
  Box, Typography, TextField, Button, Grid, Card, CardContent, IconButton, Checkbox, Chip, Fab, Paper
} from '@mui/material';
import { Delete, Edit, Add, Search, FilterList, CheckCircle, Pending, Assignment } from '@mui/icons-material';
import api from '../services/api';
import TaskFormDialog from '../tasks/TaskFormDialog';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [q, setQ] = useState('');
  const [showCompleted, setShowCompleted] = useState('');
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = {};
      if (q) params.q = q;
      if (showCompleted !== '') params.completed = showCompleted;
      const res = await api.get('/tasks', { params });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line
  }, []);

  const handleSearch = () => {
    fetchTasks();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((t) => t.filter((x) => x._id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to delete');
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      const res = await api.put(`/tasks/${task._id}`, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t._id === res.data._id ? res.data : t)));
    } catch (err) {
      console.error(err);
      alert('Failed to update task');
    }
  };

  const openNew = () => {
    setEditTask(null);
    setDialogOpen(true);
  };

  const openEdit = (task) => {
    setEditTask(task);
    setDialogOpen(true);
  };

  const onDialogClose = (saved) => {
    setDialogOpen(false);
    setEditTask(null);
    if (saved) fetchTasks();
  };

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold', color: '#333', mb: 4 }}>
        My Tasks Dashboard
      </Typography>

      {/* Stats Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={3}
            sx={{
              p: 3,
              textAlign: 'center',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              borderRadius: 3,
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'scale(1.05)' },
            }}
          >
            <Assignment sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {totalTasks}
            </Typography>
            <Typography variant="h6">Total Tasks</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={3}
            sx={{
              p: 3,
              textAlign: 'center',
              background: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
              color: 'white',
              borderRadius: 3,
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'scale(1.05)' },
            }}
          >
            <CheckCircle sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {completedTasks}
            </Typography>
            <Typography variant="h6">Completed</Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={3}
            sx={{
              p: 3,
              textAlign: 'center',
              background: 'linear-gradient(135deg, #ff9800 0%, #ffb74d 100%)',
              color: 'white',
              borderRadius: 3,
              transition: 'transform 0.3s ease',
              '&:hover': { transform: 'scale(1.05)' },
            }}
          >
            <Pending sx={{ fontSize: 48, mb: 1 }} />
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
              {pendingTasks}
            </Typography>
            <Typography variant="h6">Pending</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} alignItems="center" sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label="Search tasks"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            variant="outlined"
            InputProps={{
              startAdornment: <Search sx={{ color: 'action.active', mr: 1 }} />,
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                backgroundColor: '#f9f9f9',
              },
            }}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <TextField
            select
            SelectProps={{ native: true }}
            label="Filter by status"
            value={showCompleted}
            onChange={(e) => setShowCompleted(e.target.value)}
            fullWidth
            variant="outlined"
            InputProps={{
              startAdornment: <FilterList sx={{ color: 'action.active', mr: 1 }} />,
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 3,
                backgroundColor: '#f9f9f9',
              },
            }}
          >
            <option value="">All Tasks</option>
            <option value="true">Completed</option>
            <option value="false">Pending</option>
          </TextField>
        </Grid>
        <Grid item xs={12} md={5} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button
            variant="contained"
            onClick={handleSearch}
            startIcon={<Search />}
            sx={{
              borderRadius: 3,
              px: 3,
              background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
              '&:hover': {
                background: 'linear-gradient(45deg, #764ba2 30%, #667eea 90%)',
                transform: 'translateY(-2px)',
                transition: 'all 0.3s ease',
              },
            }}
          >
            Search
          </Button>
          <Button
            variant="outlined"
            onClick={openNew}
            startIcon={<Add />}
            sx={{
              borderRadius: 3,
              px: 3,
              borderColor: '#667eea',
              color: '#667eea',
              '&:hover': {
                borderColor: '#764ba2',
                color: '#764ba2',
                transform: 'translateY(-2px)',
                transition: 'all 0.3s ease',
              },
            }}
          >
            New Task
          </Button>
        </Grid>
      </Grid>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Typography variant="h6">Loading tasks...</Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {tasks.map((task) => (
            <Grid item xs={12} md={6} lg={4} key={task._id}>
              <Card
                sx={{
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                  },
                  background: task.completed ? '#f0f8f0' : '#fff',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        textDecoration: task.completed ? 'line-through' : 'none',
                        color: task.completed ? '#888' : '#333',
                        fontWeight: 'bold',
                        flexGrow: 1,
                        mr: 2,
                      }}
                    >
                      {task.title}
                    </Typography>
                    <Chip
                      label={task.completed ? 'Done' : 'Pending'}
                      color={task.completed ? 'success' : 'warning'}
                      size="small"
                      sx={{ borderRadius: 2 }}
                    />
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: 40 }}>
                    {task.description || 'No description'}
                  </Typography>
                  {task.dueDate && (
                    <Typography variant="caption" sx={{ color: '#667eea', fontWeight: 'medium' }}>
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 2 }}>
                    <Checkbox
                      checked={!!task.completed}
                      onChange={() => handleToggleComplete(task)}
                      sx={{ color: '#667eea', '&.Mui-checked': { color: '#667eea' } }}
                    />
                    <Box>
                      <IconButton
                        onClick={() => openEdit(task)}
                        sx={{
                          color: '#667eea',
                          '&:hover': { backgroundColor: '#f0f0f0' },
                        }}
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        onClick={() => handleDelete(task._id)}
                        sx={{
                          color: '#d32f2f',
                          '&:hover': { backgroundColor: '#ffebee' },
                        }}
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

      <Fab
        color="primary"
        aria-label="add"
        onClick={openNew}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
          '&:hover': {
            background: 'linear-gradient(45deg, #FF8E53 30%, #FE6B8B 90%)',
          },
        }}
      >
        <Add />
      </Fab>

      <TaskFormDialog open={dialogOpen} onClose={onDialogClose} task={editTask} />
    </Box>
  );
};

export default Dashboard;
