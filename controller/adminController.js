const QuestionSet = require("../model/QuestionSetModel")

async function createQuestionSetController(req, res) {
    try {
        const data = req.body;
        const { id, role } = req.user;
        
        if (role !== 'admin') {
            return res.status(403).json({ message: "Access denied. Admin role required." });
        }
        
        if (!data || Object.keys(data).length === 0) {
            return res.status(400).json({ message: "Request body is required" });
        }
        
        const finalData = {
            ...data, 
            createdBy: id,
        };

        const createSet = new QuestionSet(finalData);
        await createSet.save();
        
        res.status(201).json({ message: "Question set Created Successfully" });
    } 
    catch (error) {
        console.error("Error creating question set:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

module.exports = {
    createQuestionSetController, 
}