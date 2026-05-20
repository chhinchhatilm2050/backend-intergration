import mongoose from "mongoose";
import bcrypt  from 'bcryptjs';
const ageValidator = (value) => {
    return value >= 18 && value <= 100;
}
const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true,
        trim: true,
    },
    lastName: {
        type: String,
        required: true,
        trim: true
    },
    username: {
        type: String
    },
    dateOfBirth: {
        type: Date,
        required: function() {
            return !this.googleId && !this.githubId;
        }
    },
    age: {
        type: Number,
        validate: {
            validator: ageValidator,
            message: 'Age must be between 18 and 100'
        },
        default: 18
    },
    password: {
        type: String,
        select: false,
        trim: true,
        minLength: 8,
        validate: {
            validator: function(value) {
                if(!this.googleId && !this.githubId && !value) {
                    return false
                }
                return true;
            },
            message: 'Password is required'
        }
    },
    googleId: {
        type: String,
        sparse: true
    },
    githubId: {
        type: String,
        sparse: true,
    },
    refreshToken: {
        type: String
    },
    role: {
        type: String,
        enum: ['user', 'editor', 'admin'],
        default: 'user'
    },
    avatar: {
        type: String
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true
    }
}, {
    timestamps: true,
    id: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

userSchema.virtual('posts', {
    ref: 'Post',
    localField: '_id',
    foreignField: 'author'
});

userSchema.virtual('profile', {
    ref: 'Profile',
    localField: '_id',
    foreignField: 'userId'
});


userSchema.virtual('postCount', {
    ref: 'Post',
    localField: '_id',
    foreignField: 'author',
    count: true
});

userSchema.pre('save', async function () {
    if (!this.isModified('password') || !this.password) return;
    const saltRounds = 12;
    this.password = await bcrypt.hash(this.password, saltRounds);
});


userSchema.methods.isMatch = async function(enterPassword) {
    return await bcrypt.compare(enterPassword, this.password)
}
const UserModel = mongoose.model('User', userSchema);
export {UserModel};