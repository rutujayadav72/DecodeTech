const API_BASE = "http://localhost:5000/api/innovations"; 

document.getElementById("searchBtn").addEventListener("click", async () => {
    const tech = document.getElementById("techInput").value.trim();
    const category = document.getElementById("categoryInput").value.trim();
    const year = document.getElementById("yearInput").value.trim();
    const loadingEl = document.getElementById("loading");

    if (!tech) return alert("Please enter a technology name!");

    
    loadingEl.style.display = "block";

    try {
        const res = await fetch(`${API_BASE}/save`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tech, category, year })
        });

        const data = await res.json();
        alert(data.message || "Saved!");
        loadRecent(); 
    } catch (error) {
        console.error("Error saving:", error);
        alert("Something went wrong while saving data.");
    } finally {
        
        loadingEl.style.display = "none";
    }
});

async function loadTrending() {
    try {
        const res = await fetch(`${API_BASE}/trending`);
        const data = await res.json();
        renderCards(data, "trending");
    } catch (error) {
        console.error("Error loading trending:", error);
    }
}

async function loadRecent() {
    try {
        const res = await fetch(`${API_BASE}/recent`);
        const data = await res.json();
        renderCards(data, "recent");
    } catch (error) {
        console.error("Error loading recent:", error);
    }
}

function renderCards(data, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = data.map(d => `
    <div class="card" onclick="openInnovation('${encodeURIComponent(d.title)}')">
      ${d.image_url ? `<img src="${d.image_url}" alt="${d.title}">` : ""}
      <div class="card-content">
        <h3>${d.title}</h3>
      </div>
    </div>
  `).join("");
}

// Redirect to detail page
function openInnovation(title) {
    window.location.href = `innovation.html?title=${title}`;
}
function toggleCard(card) {
    card.classList.toggle("active");
}

document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        document.body.classList.add('dark-mode');
    }

    // Toggle on click
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');

        // Save preference
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });
});

loadTrending();
loadRecent();

