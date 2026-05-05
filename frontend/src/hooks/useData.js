import { useState, useEffect } from 'react';
import {
  getMembers,
  getIterations,
  getTags,
  getTasks,
  createTask as apiCreateTask,
  updateTask as apiUpdateTask,
  deleteTask as apiDeleteTask,
  addTaskNote as apiAddTaskNote,
  createIteration as apiCreateIteration
} from '../services/api';

export function useData() {
  const [members, setMembers] = useState([]);
  const [iterations, setIterations] = useState([]);
  const [tags, setTags] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    iterationId: '',
    assigneeId: '',
    status: ''
  });

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [membersRes, iterationsRes, tagsRes] = await Promise.all([
        getMembers(),
        getIterations(),
        getTags()
      ]);
      
      setMembers(membersRes.data);
      setIterations(iterationsRes.data);
      setTags(tagsRes.data);
      
      if (iterationsRes.data.length > 0 && !filters.iterationId) {
        setFilters(prev => ({ ...prev, iterationId: iterationsRes.data[0].id }));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async (filterParams = filters) => {
    try {
      const params = {};
      if (filterParams.iterationId) params.iterationId = filterParams.iterationId;
      if (filterParams.assigneeId) params.assigneeId = filterParams.assigneeId;
      if (filterParams.status) params.status = filterParams.status;
      
      const res = await getTasks(params);
      setTasks(res.data.items);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    if (!loading) {
      fetchTasks();
    }
  }, [filters, loading]);

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const createTask = async (taskData) => {
    try {
      const res = await apiCreateTask(taskData);
      setTasks(prev => [...prev, res.data]);
      return res.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const updateTask = async (id, data) => {
    try {
      const res = await apiUpdateTask(id, data);
      if (res.data.error) {
        throw new Error(res.data.error);
      }
      setTasks(prev => prev.map(t => t.id === id ? res.data : t));
      return res.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteTask = async (id) => {
    try {
      await apiDeleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const addTaskNote = async (taskId, content) => {
    try {
      const res = await apiAddTaskNote(taskId, content);
      setTasks(prev => prev.map(t => {
        if (t.id === taskId) {
          return {
            ...t,
            notes: [...t.notes, res.data],
            updatedAt: new Date().toISOString()
          };
        }
        return t;
      }));
      return res.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const createIteration = async (iterationData) => {
    try {
      const res = await apiCreateIteration(iterationData);
      setIterations(prev => [...prev, res.data]);
      return res.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const getMemberById = (id) => members.find(m => m.id === id);
  const getTagById = (id) => tags.find(t => t.id === id);
  const getIterationById = (id) => iterations.find(i => i.id === id);

  return {
    members,
    iterations,
    tags,
    tasks,
    loading,
    error,
    filters,
    updateFilters,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    addTaskNote,
    createIteration,
    getMemberById,
    getTagById,
    getIterationById
  };
}
