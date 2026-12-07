
const mongoose = require('mongoose');

const replySchema = new mongoose.Schema(
    {
        adminId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'users'
        },
        adminName: {
            type: String,
            trim: true,
            default: 'Admin'
        },
        message: {
            type: String,
            required: true,
            trim: true
        },
        repliedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        _id: true
    }
);

const contactSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },
        message: {
            type: String,
            required: true,
            trim: true
        },
        replies: {
            type: [replySchema],
            default: []
        },
        status: {
            type: String,
            enum: ['Pending', 'Resolved'],
            default: 'Pending'
        },
        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

const Contact = mongoose.model('contacts', contactSchema);

module.exports = Contact;
