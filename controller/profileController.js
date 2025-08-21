const Profile = require('../model/ProfileModel');
const User = require('../model/userModel');

// Get current user's profile
const getCurrentProfile = async (req, res) => {
    try {
        const userId = req.params.userId;
        
        let profile = await Profile.findOne({ user: userId }).populate('user', 'name email role createdAt');
        
        // If profile doesn't exist, create a default one
        if (!profile) {
            profile = new Profile({
                user: userId,
                bio: '',
                profilePicture: '',
                skills: [],
                github: '',
                linkedin: '',
                portfolioUrl: ''
            });
            await profile.save();
            await profile.populate('user', 'name email role createdAt');
        }
        
        res.json(profile);
    } catch (error) {
        console.error('Error fetching current profile:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// View profile by user id without auto-creating
const getProfileByUserIdNoCreate = async (req, res) => {
    try {
        const userId = req.params.userId;
        const profile = await Profile.findOne({ user: userId }).populate('user', 'name email role createdAt');
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        return res.json(profile);
    } catch (error) {
        console.error('Error fetching profile by user ID:', error);
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// People you may know - returns other users who have profiles (excludes current user)
const getPeopleYouMayKnow = async (req, res) => {
    try {
        const currentUserId = req.user?.id;
        const profiles = await Profile.find({ user: { $ne: currentUserId } })
            .populate('user', 'name email role createdAt')
            .limit(12);

        return res.json(
            profiles.map((p) => ({
                profileId: p._id,
                user: p.user,
                profilePicture: p.profilePicture,
                bio: p.bio,
                skills: p.skills,
            }))
        );
    } catch (error) {
        console.error('Error fetching suggestions:', error);
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};
// Get profile by ID
const getProfileById = async (req, res) => {
    try {
        const profileId = req.params.id;
        const profile = await Profile.findById(profileId).populate('user', 'name email role createdAt');
        
        if (!profile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        
        res.json(profile);
    } catch (error) {
        console.error('Error fetching profile by ID:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Update profile
const updateProfile = async (req, res) => {
    try {
        const profileId = req.params.id;
        const { bio, profilePicture, skills, github, linkedin, portfolioUrl } = req.body;
        
        // Validate skills array
        if (skills && Array.isArray(skills)) {
            for (let skill of skills) {
                if (!skill.name || !['Beginner', 'Intermediate', 'Advanced'].includes(skill.level)) {
                    return res.status(400).json({ 
                        message: 'Invalid skill format. Each skill must have a name and level (Beginner, Intermediate, or Advanced)' 
                    });
                }
            }
        }
        
        const updatedProfile = await Profile.findByIdAndUpdate(
            profileId,
            {
                bio: bio || '',
                profilePicture: profilePicture || '',
                skills: skills || [],
                github: github || '',
                linkedin: linkedin || '',
                portfolioUrl: portfolioUrl || ''
            },
            { new: true, runValidators: true }
        ).populate('user', 'name email role createdAt');
        
        if (!updatedProfile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        
        res.json(updatedProfile);
    } catch (error) {
        console.error('Error updating profile:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Create profile
const createProfile = async (req, res) => {
    try {
        const { userId, bio, profilePicture, skills, github, linkedin, portfolioUrl } = req.body;
        
        // Check if profile already exists for this user
        const existingProfile = await Profile.findOne({ user: userId });
        if (existingProfile) {
            return res.status(400).json({ message: 'Profile already exists for this user' });
        }
        
        // Validate user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        // Validate skills array
        if (skills && Array.isArray(skills)) {
            for (let skill of skills) {
                if (!skill.name || !['Beginner', 'Intermediate', 'Advanced'].includes(skill.level)) {
                    return res.status(400).json({ 
                        message: 'Invalid skill format. Each skill must have a name and level (Beginner, Intermediate, or Advanced)' 
                    });
                }
            }
        }
        
        const newProfile = new Profile({
            user: userId,
            bio: bio || '',
            profilePicture: profilePicture || '',
            skills: skills || [],
            github: github || '',
            linkedin: linkedin || '',
            portfolioUrl: portfolioUrl || ''
        });
        
        await newProfile.save();
        await newProfile.populate('user', 'name email role createdAt');
        
        res.status(201).json(newProfile);
    } catch (error) {
        console.error('Error creating profile:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Delete profile
const deleteProfile = async (req, res) => {
    try {
        const profileId = req.params.id;
        
        const deletedProfile = await Profile.findByIdAndDelete(profileId);
        
        if (!deletedProfile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        
        res.json({ message: 'Profile deleted successfully' });
    } catch (error) {
        console.error('Error deleting profile:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};



// Upload profile picture
const uploadProfilePicture = async (req, res) => {
    try {
        const profileId = req.params.id;
        
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        
        const profilePictureUrl = `/uploads/${req.file.filename}`;
        
        const updatedProfile = await Profile.findByIdAndUpdate(
            profileId,
            { profilePicture: profilePictureUrl },
            { new: true }
        ).populate('user', 'name email role createdAt');
        
        if (!updatedProfile) {
            return res.status(404).json({ message: 'Profile not found' });
        }
        
        res.json(updatedProfile);
    } catch (error) {
        console.error('Error uploading profile picture:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};



module.exports = {
    getCurrentProfile,
    getProfileById,
    updateProfile,
    createProfile,
    deleteProfile,
    uploadProfilePicture,
    getProfileByUserIdNoCreate,
    getPeopleYouMayKnow
};
