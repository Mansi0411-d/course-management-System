
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// ENROLL STUDENT
exports.enrollCourse = async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can enroll"
            });
        }

        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({
                message: "Course ID is required"
            });
        }

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const existing = await Enrollment.findOne({
            student: req.user._id,
            course: courseId
        });

        if (existing) {
            return res.status(409).json({
                message: "Already enrolled in this course"
            });
        }

        const enrollment = await Enrollment.create({
            student: req.user._id,
            course: courseId
        });

        res.status(201).json({
            success: true,
            message: "Course enrollment successful",
            enrollment
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Already enrolled in this course"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};

// GET ENROLLMENTS
exports.getEnrollments = async (req, res) => {
    try {
        const filter = req.user.role === "admin"
            ? {}
            : { student: req.user._id };

        const enrollments = await Enrollment.find(filter)
            .populate("student", "name email")
            .populate("course", "title credits instructor");

        res.json({
            success: true,
            total: enrollments.length,
            enrollments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// CANCEL ENROLLMENT
exports.cancelEnrollment = async (req, res) => {
    try {
        const enrollment = await Enrollment.findOne({
            _id: req.params.id,
            student: req.user._id,
            status: "enrolled"
        });

        if (!enrollment) {
            return res.status(404).json({
                message: "Active enrollment not found"
            });
        }

        enrollment.status = "cancelled";
        await enrollment.save();

        res.json({
            success: true,
            message: "Enrollment cancelled successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
};
