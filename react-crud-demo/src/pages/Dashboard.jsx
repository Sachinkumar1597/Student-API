
import { useEffect, useState } from 'react';
import { get_students, delete_student } from '../services/student_api';
import { Link } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
  const [students, set_students] = useState([]);
  const [loading, set_loading] = useState(true);
  const [search, set_search] = useState('');

  const fetch_students = async () => {
    try {
      const response = await get_students();
      set_students(response.data.data || response.data);
    } catch (error) {
      console.log("Fetch Error:", error);
    } finally {
      set_loading(false);
    }
  };

  useEffect(() => {
    fetch_students();
  }, []);

  const handle_delete = async (id) => {
    const confirm_delete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (confirm_delete) {
      try {
        await delete_student(id);
        alert("Student deleted successfully");
        fetch_students();
      } catch (error) {
        console.log("Delete Error:", error);
      }
    }
  };

  const filtered_students = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="dashboard-loading">
        <h2>Loading Students...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">

        {/* Dashboard Header */}
        <div className="dashboard-header">
          <div>
            <h2>Student Dashboard</h2>
            <p>Manage your student records</p>
          </div>

          <Link to="/add-student" className="add-student-btn">
            + Add Student
          </Link>
        </div>

        {/* Statistics Card */}
        <div className="stats-card">
          <p>Total Students</p>
          <h1>{students.length}</h1>
        </div>

        {/* Search */}
        <div className="search-card">
          <label>Search Students</label>
          <input
            type="text"
            placeholder="Search by student name..."
            value={search}
            onChange={(e) => set_search(e.target.value)}
          />
        </div>

        {/* Student Table */}
        <div className="student-records">

          <div className="table-header">
            <h3>Student Records</h3>
          </div>

          <div className="table-responsive">
            <table className="student-table">
              <thead>
                <tr>
                  <th>Sl No</th>
                  <th>Profile</th>
                  <th>Name</th>
                  <th>Course</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered_students.length > 0 ? (
                  filtered_students.map((student, index) => (
                    <tr key={student._id}>
                      <td>{index + 1}</td>

                      <td>
                        {student.profile_image ? (
                          <img
                            src={student.profile_image}
                            alt={student.name}
                            className="student-profile"
                          />
                        ) : (
                          <div className="no-profile">
                            N/A
                          </div>
                        )}
                      </td>

                      <td className="student-name">
                        {student.name}
                      </td>

                      <td>{student.course}</td>
                      <td>{student.year}</td>

                      <td>
                        <div className="action-buttons">
                          <Link
                            to={`/edit-student/${student._id}`}
                            className="edit-btn"
                          >
                            Edit
                          </Link>

                          <button
                            onClick={() => handle_delete(student._id)}
                            className="delete-btn"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="no-data">
                      No students found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
export default Dashboard;
