const mongoose = require("mongoose");
const Student = require("../models/student.model");
const cloudinary = require("../config/cloudinary");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);


const upload_to_cloudinary = (file_buffer) => {
    return new Promise((resolve, reject) => {
        const upload_stream = cloudinary.uploader.upload_stream({
            folder: "student_profiles",
            resource_type: "image"
        },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        upload_stream.end(file_buffer);
    });
};


const getAllStudents = async (req, res, next) => {
    try {
        const students = await Student.find();
        res.status(200).json({
            success: true,
            count: students.length,
            data: students
        });
    } catch (err) {
        next(err);
    }
};

const getStudentById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID format."
            });
        }
        const student = await Student.findById(id);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: `Student with id ${id} not found.`
            });
        }
        res.status(200).json({
            success: true,
            data: student
        });
    } catch (err) {
        next(err);
    }
};

const createStudent = async (req, res, next) => {
    let image_data = null;
    try {
        const { name, course, year } = req.body;
        if (req.file) {
            image_data = await upload_to_cloudinary(req.file.buffer);
        }
        const newStudent = await Student.create({
            name,
            course,
            year,
            profile_image: image_data?.secure_url || "",
            image_public_id: image_data?.public_id || ""
        });
        res.status(201).json({
            success: true,
            message: "Student created successfully",
            data: newStudent
        });
    } catch (err) {
        if (image_data?.public_id) {
            await cloudinary.uploader.destroy(image_data.public_id)
            .catch(console.error);
        }
        next(err);
    }
};

const updateStudent = async (req, res, next) => {
    let new_image = null;
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }
        const existing_student = await Student.findById(id);
        if (!existing_student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }
        const { name, course, year } = req.body;
        if (req.file) {
            new_image = await upload_to_cloudinary(req.file.buffer);
        }
        const update_data = {
            name,
            course,
            year
        };
        if (new_image) {
            update_data.profile_image = new_image.secure_url;
            update_data.image_public_id = new_image.public_id;
        }
        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            { $set: update_data },
            { new: true, runValidators: true }
        );
        // Delete old image after database update
        if (new_image && existing_student.image_public_id) {
            try {
                await cloudinary.uploader.destroy(
                    existing_student.image_public_id
                );
            } catch (image_error) {
                console.log("Old image cleanup failed:", image_error.message);
            }
        }
        res.status(200).json({
            success: true,
            message: "Data updated",
            data: updatedStudent
        });
    } catch (err) {
        if (new_image?.public_id) {
            await cloudinary.uploader.destroy(new_image.public_id).catch(console.error);
        }
        next(err);
    }
};


const patchStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student id"
            });
        }
        const updatedStudent = await Student.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updatedStudent) {
            return res.status(404).json({
                success: false,
                message: `Student id ${id} not found.`
            });
        }
        res.status(200).json({
            success: true,
            message: "data updated",
            data: updatedStudent
        });
    } catch (err) {
        next(err);
    }
};


const deleteStudent = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID format."
            });
        }

        const deletedStudent = await Student.findByIdAndDelete(id);

        if (!deletedStudent) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        // Delete student image from Cloudinary
        if (deletedStudent.image_public_id) {
            try {
                await cloudinary.uploader.destroy(
                    deletedStudent.image_public_id
                );
            } catch (image_error) {
                console.log("Cloudinary deletion failed:", image_error.message);
            }
        }

        res.status(200).json({
            success: true,
            message: "data deleted",
            data: deletedStudent
        });

    } catch (err) {
        next(err);
    }
};


module.exports = {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudent,
    patchStudent,
    deleteStudent
};