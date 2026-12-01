
const Course = require("../models/Course");

// ADD COURSE
exports.createCourse = async (req, res) => {
    try {
        const {
            title,
            description,
            instructor,
            credits,
            duration,
            syllabus
        } = req.body;

        if (!title || !description || !instructor ||
            credits == null || !duration) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const course = await Course.create({
            title,
            description,
            instructor,
            credits,
            duration,
            syllabus
        });

        res.status(201).json({
            success: true,
            message: "Course created successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET ALL COURSES
exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.find();

        res.json({
            success: true,
            total: courses.length,
            courses
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// GET SINGLE COURSE
exports.getCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.json({
            success: true,
            course
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid Course ID"
        });
    }
};

// UPDATE COURSE
exports.updateCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.json({
            success: true,
            message: "Course updated successfully",
            course
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};

// DELETE COURSE
exports.deleteCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndDelete(
            req.params.id
        );

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.json({
            success: true,
            message: "Course deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};
