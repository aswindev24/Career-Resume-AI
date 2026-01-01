const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    fileName: {
        type: String,
        required: false,
        default: "Manual Resume"
    },
    filePath: {
        type: String,
        required: false,
        default: "manual_entry"
    },
    extractedText: {
        type: String,
    },
    jobDescription: {
        type: String,
        default: "",
    },
    // Flattened extracted fields
    personalInfo: {
        fullName: String,
        email: String,
        phone: String,
        linkedin: String,
        github: String,
    },
    summary: String,
    skills: [String],
    experiences: [{
        jobTitle: String,
        company: String,
        startDate: String,
        endDate: String,
        description: String,
    }],
    education: [{
        degree: String,
        institution: String,
        year: String,
    }],
    projects: [{
        title: String,
        description: String,
        techStack: [String],
    }],
    certifications: [{
        name: String,
        year: String,
        issuer: String,
    }],

    // ATS Data
    atsScore: {
        type: Number,
        default: 0,
    },
    atsFeedback: {
        type: String,
        default: "",
    },
}, {
    timestamps: true,
});

const Resume = mongoose.model('Resume', resumeSchema);
module.exports = Resume;
