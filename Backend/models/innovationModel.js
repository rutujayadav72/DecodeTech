import { db } from '../config/db.js';


export const saveInnovation = (data, callback) => {
    const { title, description, image_url, future_insight, category, year, timeline, source_url, related_tech, modern_application } = data;
    db.query(
        "INSERT INTO innovations (title, description, image_url, future_insight, category, year, timeline, source_url, related_tech, modern_application) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [title, description, image_url, future_insight, category, year, timeline, source_url, related_tech, modern_application],
        (err, result) => callback(err, result)
    );
};

export const getRecentInnovations = (callback) => {
    db.query("SELECT * FROM innovations ORDER BY created_at DESC LIMIT 20", (err, results) => callback(err, results));
};

export const checkInnovationExists = (title, callback) => {
    db.query("SELECT * FROM innovations WHERE title = ?", [title], (err, results) => callback(err, results[0]));
};
