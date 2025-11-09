import axios from "axios";
import {
    saveInnovation,
    getRecentInnovations,
    checkInnovationExists,
} from "../models/innovationModel.js";

const userAgentHeader = {
    headers: {
        "User-Agent": "HeritageAI/1.0 (https://github.com/rutujayadav72)",
    },
};
 
    // fetching wikipedia short summary 
const fetchWikipediaData = async (tech) => {
    try {
        const res = await axios.get(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(tech)}`,
            userAgentHeader
        );

   
        const title = res.data.title || tech;

        return {
            description: res.data.extract || "Description not found.",
            image_url: res.data.thumbnail?.source || "",
            source_url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`
        };
    } catch {
       
        return {
            description: "Description not found.",
            image_url: "",
            source_url: `https://en.wikipedia.org/wiki/${encodeURIComponent(tech.replace(/ /g, "_"))}`
        };
    }
};

// fetching prediction function

const fetchGeminiPrediction = async (tech) => {
    const prompt = `Predict the future of ${tech} in the next 10 years. 
  Mention possible innovations, social and environmental impact, 
  and connect it to lessons from history. Be concise but insightful.`;

    try {
        const res = await axios.post(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
            {
                contents: [{ parts: [{ text: prompt }] }],
            },
            {
                params: { key: process.env.GEMINI_API_KEY },
                headers: { "Content-Type": "application/json" },
                timeout: 20000,
            }
        );

        const output =
            res.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Prediction not available.";

        console.log(`✅ Gemini insight generated for "${tech}"`);
        return output.trim();
    } catch (err) {
        console.error(
            `⚠️ Gemini prediction failed for "${tech}":`,
            err.response?.data || err.message
        );
        return `AI predicts that ${tech} will continue to evolve and inspire innovation over the next decade.`;
    }
};
  
//   timiline of input

const fetchGeminiTimeline = async (tech) => {
    const prompt = `Create a concise historical timeline of ${tech}. 
  Include 5–8 major milestones with years and key events.
  Example format:
  - 1943: The first concept of ${tech} emerged with XYZ.
  - 2010: ${tech} became mainstream due to ABC.`;

    try {
        const res = await axios.post(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
            { contents: [{ parts: [{ text: prompt }] }] },
            {
                params: { key: process.env.GEMINI_API_KEY },
                headers: { "Content-Type": "application/json" },
            }
        );

        const output =
            res.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Timeline not available.";
        console.log(`📜 Timeline generated for "${tech}"`);
        return output.trim();
    } catch (err) {
        console.error(`⚠️ Timeline generation failed for "${tech}":`, err.message);
        return "Timeline not available.";
    }
};

// fetching realated technologies to the input

const fetchRelatedTechnologies = async (tech) => {
    const prompt = `List 3-5 related technologies, concepts, or historical inspirations for ${tech} 
that can guide future innovation. Give them as a simple comma-separated list.`;

    try {
        const res = await axios.post(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
            {
                contents: [{ parts: [{ text: prompt }] }],
            },
            {
                params: { key: process.env.GEMINI_API_KEY },
                headers: { "Content-Type": "application/json" },
                timeout: 15000,
            }
        );

        const output =
            res.data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            console.log(`📜 related tech generated for "${tech}"`);
        return output.trim();
    } catch (error) {
        console.error(error);
        return [];
    }
};
 
    // fetching modern_application using gemini api 

const fetchModernApplication = async (tech) => {
  const prompt = `Predict the modern applications and real-world impact of ${tech}. 
Be concise, and focus on practical problem-solving and improvements in technology, 
security, efficiency, or accessibility.`;

  try {
    const res = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      {
        contents: [{ parts: [{ text: prompt }] }],
      },
      {
        params: { key: process.env.GEMINI_API_KEY },
        headers: { "Content-Type": "application/json" },
        timeout: 20000,
      }
    );

    const output =
      res.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Modern application info not available.";
      console.log(`📜 related tech generated for "${tech}"`);
    return output.trim();
  } catch (error) {
    console.error("Gemini API error:", error);
    return "Modern application info not available.";
  }
};


//  saving innovations
export const fetchAndSaveInnovation = async (req, res) => {
    const { tech, category, year } = req.body;
    if (!tech) return res.status(400).json({ message: "Tech name is required" });

    try {
        checkInnovationExists(tech, async (err, existing) => {
            if (err) return res.status(500).json({ message: err.message });
            if (existing) return res.json({ message: "Already exists", data: existing });

            console.log(`🔍 Fetching data for "${tech}"...`);

            const wikiData = await fetchWikipediaData(tech);

          
            const future_insight = await fetchGeminiPrediction(tech);
            const timeline = await fetchGeminiTimeline(tech);
            const related_tech = await fetchRelatedTechnologies(tech);
            const modern_application = await fetchModernApplication(tech);

            // Build record object
            const innovationData = {
                title: tech,
                description: wikiData.description,
                image_url: wikiData.image_url,
                source_url: wikiData.source_url,
                future_insight,
                timeline,
                related_tech,
                modern_application,
                category: category || "User Search",
                year: year || new Date().getFullYear(),
            };

            // Save to DB
            saveInnovation(innovationData, (err) => {
                if (err) return res.status(500).json({ message: err.message });
                console.log(`💾 Saved new innovation: ${tech}`);
                res.json({ message: "Innovation saved successfully", data: innovationData });
            });
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error fetching innovation", error: err.message });
    }
};

    // fetching trending innovations

export const fetchTrendingInnovations = async (req, res) => {
    const trendingTech = [
        "Artificial Intelligence",
        "Quantum Computing",
        "Blockchain",
        "Virtual Reality",
        "5G Technology",
        "CRISPR",
        "Electric Vehicles",
        "Augmented Reality",
    ];

    try {
        const trendingResults = await Promise.all(
            trendingTech.map(
                (tech) =>
                    new Promise((resolve) => {
                        checkInnovationExists(tech, async (err, existing) => {
                            if (existing) return resolve(existing);

                            const wikiData = await fetchWikipediaData(tech);
                            const future_insight = await fetchGeminiPrediction(tech);
                            const timeline = await fetchGeminiTimeline(tech);
                            const related_tech = await fetchRelatedTechnologies(tech);
                            const modern_application = await fetchModernApplication(tech);

                            const innovationData = {
                                title: tech,
                                description: wikiData.description,
                                image_url: wikiData.image_url,
                                source_url: wikiData.source_url,
                                future_insight,
                                timeline,
                                related_tech,
                                modern_application,
                                category: "Trending",
                                year: new Date().getFullYear(),
                            };

                            saveInnovation(innovationData, () => resolve(innovationData));
                        });
                    })
            )
        );

        res.json(trendingResults);
    } catch (err) {
        console.error(err);
        res
            .status(500)
            .json({ message: "Error fetching trending innovations", error: err.message });
    }
};

//    fetching recently add innovations

export const fetchRecentInnovations = (req, res) => {
    getRecentInnovations((err, results) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json(results);
    });
};
