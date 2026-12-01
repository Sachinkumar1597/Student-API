
import axios from 'axios';

const API_URL = 'http://localhost:3000/api/students';

export const get_students = () => axios.get(API_URL);

export const get_student = (id) => axios.get(`${API_URL}/${id}`);

export const add_student = (student_data) => axios.post(API_URL, student_data);

export const update_student = (id, student_data) => axios.put(`${API_URL}/${id}`, student_data);

export const delete_student = (id) => axios.delete(`${API_URL}/${id}`);
