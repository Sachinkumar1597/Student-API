
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { add_student, get_student, update_student } from '../services/student_api';
import './AddStudent.css';

function AddStudent() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [name, set_name] = useState('');
    const [course, set_course] = useState('');
    const [year, set_year] = useState('');
    const [profile_image, set_profile_image] = useState(null);
    const [preview, set_preview] = useState('');
    const [message, set_message] = useState('');
    const [loading, set_loading] = useState(false);

    useEffect(() => {
        if (id) {
            get_student(id)
                .then((response) => {
                    const student = response.data.data;
                    set_name(student.name);
                    set_course(student.course);
                    set_year(student.year);
                    set_preview(student.profile_image || '');
                })
                .catch((error) => {
                    console.log("Fetch Error:", error);
                    set_message("Unable to fetch student details");
                });
        }
    }, [id]);

    useEffect(() => {
        if (!profile_image) return;

        const image_url = URL.createObjectURL(profile_image);
        set_preview(image_url);

        return () => URL.revokeObjectURL(image_url);
    }, [profile_image]);

    const handle_image_change = (e) => {
        const selected_file = e.target.files[0];

        if (!selected_file) return;

        if (selected_file.size > 2 * 1024 * 1024) {
            set_message("Image size should not exceed 2 MB");
            e.target.value = '';
            return;
        }

        set_profile_image(selected_file);
        set_message('');
    };

    const handle_submit = async (e) => {
        e.preventDefault();
        set_loading(true);
        set_message('');

        const form_data = new FormData();
        form_data.append('name', name);
        form_data.append('course', course);
        form_data.append('year', year);

        if (profile_image) {
            form_data.append('profile_image', profile_image);
        }

        try {
            if (id) {
                await update_student(id, form_data);
                set_message("Student updated successfully!");
            } else {
                await add_student(form_data);
                set_message("Student added successfully!");
            }

            setTimeout(() => navigate('/'), 1000);

        } catch (error) {
            console.log("Submit Error:", error);
            set_message(error.response?.data?.message || "Something went wrong");
        } finally {
            set_loading(false);
        }
    };

    return (
        <div className="student-form-page">
            <div className="student-form-container">

                <div className="form-heading">
                    <h2>{id ? 'Update Student' : 'Add Student'}</h2>
                    <p>Enter student details and upload a profile picture</p>
                </div>

                <form onSubmit={handle_submit} className="student-form">

                    <div className="form-group">
                        <label>Student Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => set_name(e.target.value)}
                            placeholder="Enter student name"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Course</label>
                        <input
                            type="text"
                            value={course}
                            onChange={(e) => set_course(e.target.value)}
                            placeholder="Enter course name"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Academic Year</label>
                        <select
                            value={year}
                            onChange={(e) => set_year(e.target.value)}
                            required
                        >
                            <option value="">Select Year</option>
                            <option value="1">1st Year</option>
                            <option value="2">2nd Year</option>
                            <option value="3">3rd Year</option>
                            <option value="4">4th Year</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Profile Image</label>
                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handle_image_change}
                        />
                        <small>Supported formats: JPG, PNG, WEBP. Maximum size: 2 MB.</small>
                    </div>

                    {preview && (
                        <div className="image-preview-container">
                            <img
                                src={preview}
                                alt="Student Preview"
                                className="student-image-preview"
                            />
                            <p>Profile Image Preview</p>
                        </div>
                    )}

                    <button type="submit" disabled={loading} className="submit-btn">
                        {loading
                            ? 'Please wait...'
                            : id ? 'Update Student' : 'Add Student'}
                    </button>

                </form>

                {message && (
                    <p className="form-message">{message}</p>
                )}

                <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="back-btn"
                >
                    Back to Dashboard
                </button>

            </div>
        </div>
    );
}

export default AddStudent;
