import React, { useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Checkbox, FormControlLabel, Box, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { Save, Cancel, Title, Description, Event, CheckCircle, Category, PriorityHigh } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import api from '../services/api';

const TaskFormDialog = ({ open, onClose, task }) => {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    if (task) {
      setValue('title', task.title);
      setValue('description', task.description || '');
      setValue('completed', !!task.completed);
      setValue('dueDate', task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : '');
      setValue('category', task.category || 'Personal');
      setValue('priority', task.priority || 'Medium');
    } else {
      reset({ title: '', description: '', completed: false, dueDate: '', category: 'Personal', priority: 'Medium' });
    }
    // eslint-disable-next-line
  }, [task, open]);

  const onSubmit = async (data) => {
    try {
      const payload = {
        title: data.title,
        description: data.description,
        completed: data.completed,
        dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
        category: data.category,
        priority: data.priority
      };
      if (task) {
        await api.put(`/tasks/${task._id}`, payload);
      } else {
        await api.post('/tasks', payload);
      }
      onClose(true);
    } catch (err) {
      console.error(err);
      alert('Failed to save task');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => onClose(false)}
      fullWidth
      maxWidth="sm"
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: 3,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        },
      }}
    >
      <DialogTitle
        sx={{
          background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
          color: 'white',
          fontWeight: 'bold',
          textAlign: 'center',
        }}
      >
        {task ? 'Edit Task' : 'Create New Task'}
      </DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <form id="task-form" onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ mb: 2 }}>
            <TextField
              label="Task Title"
              fullWidth
              margin="normal"
              variant="outlined"
              {...register('title', { required: 'Title is required' })}
              error={!!errors.title}
              helperText={errors.title?.message}
              InputProps={{
                startAdornment: <Title sx={{ color: 'action.active', mr: 1 }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover fieldset': { borderColor: '#667eea' },
                  '&.Mui-focused fieldset': { borderColor: '#667eea' },
                },
              }}
            />
            <TextField
              label="Description"
              fullWidth
              margin="normal"
              variant="outlined"
              multiline
              rows={3}
              {...register('description')}
              InputProps={{
                startAdornment: <Description sx={{ color: 'action.active', mr: 1, mt: 1 }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover fieldset': { borderColor: '#667eea' },
                  '&.Mui-focused fieldset': { borderColor: '#667eea' },
                },
              }}
            />
            <TextField
              label="Due Date"
              type="datetime-local"
              fullWidth
              margin="normal"
              variant="outlined"
              InputLabelProps={{ shrink: true }}
              {...register('dueDate')}
              InputProps={{
                startAdornment: <Event sx={{ color: 'action.active', mr: 1 }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  '&:hover fieldset': { borderColor: '#667eea' },
                  '&.Mui-focused fieldset': { borderColor: '#667eea' },
                },
              }}
            />
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  {...register('category')}
                  label="Category"
                  defaultValue="Personal"
                  sx={{
                    borderRadius: 2,
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': { borderColor: '#667eea' },
                      '&.Mui-focused fieldset': { borderColor: '#667eea' },
                    },
                  }}
                >
                  <MenuItem value="Personal">Personal</MenuItem>
                  <MenuItem value="Work">Work</MenuItem>
                  <MenuItem value="Health">Health</MenuItem>
                  <MenuItem value="Education">Education</MenuItem>
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select
                  {...register('priority')}
                  label="Priority"
                  defaultValue="Medium"
                  sx={{
                    borderRadius: 2,
                    '& .MuiOutlinedInput-root': {
                      '&:hover fieldset': { borderColor: '#667eea' },
                      '&.Mui-focused fieldset': { borderColor: '#667eea' },
                    },
                  }}
                >
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <FormControlLabel
              control={
                <Checkbox
                  {...register('completed')}
                  sx={{
                    color: '#667eea',
                    '&.Mui-checked': { color: '#667eea' },
                  }}
                />
              }
              label={
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <CheckCircle sx={{ mr: 1, color: 'action.active' }} />
                  Mark as Completed
                </Box>
              }
              sx={{ mt: 1 }}
            />
          </Box>
        </form>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button
          onClick={() => onClose(false)}
          startIcon={<Cancel />}
          sx={{
            borderRadius: 2,
            px: 3,
            '&:hover': { backgroundColor: '#f5f5f5' },
          }}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          form="task-form"
          variant="contained"
          startIcon={<Save />}
          sx={{
            borderRadius: 2,
            px: 3,
            background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
            '&:hover': {
              background: 'linear-gradient(45deg, #764ba2 30%, #667eea 90%)',
              transform: 'translateY(-2px)',
              transition: 'all 0.3s ease',
            },
          }}
        >
          {task ? 'Update Task' : 'Create Task'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TaskFormDialog;
