// CyberShield Background Service Worker

const API_BASE_URL =
    ["localhost", "127.0.0.1"].includes(window.location?.hostname)
        ? "http://127.0.0.1:8000"
        : "https://cyber-shield-wcy3.onrender.com";

// Extension installation
chrome.runtime.onInstalled.addListener(() => {
    console.log("CyberShield Web Protection installed.");
});

// Handle extension messages
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
console.log("Incoming message:", message);
    // Extension status
    if (message.action === "GET_EXTENSION_STATUS") {
        sendResponse({
            status: "active",
            extension: "CyberShield"
        });

        return;
    }

  // URL scanning
if (message.action === "SCAN_URL") {

    scanURL(message.url)
        .then(result => sendResponse(result))
        .catch(error => {
            sendResponse({
                success: false,
                error: error.message
            });
        });

    return true;
}

});

// Scan URL using CyberShield backend
async function scanURL(url) {

    // Validate URL
    if (!url || !url.startsWith("http")) {
        throw new Error("Invalid website URL.");
    }

    // Find the CyberShield dashboard tab
    const tabs = await chrome.tabs.query({
    url: [
        "http://127.0.0.1:5500/*",
        "http://localhost:5500/*",
        "https://cyber-shield-frontend-hvig.onrender.com/*"
    ]
});
    console.log("Dashboard tabs found:", tabs);

    if (!tabs.length) {
        throw new Error("Please open and log in to CyberShield dashboard.");
    }

    const dashboardTab = tabs[0];

    // Retrieve JWT token from dashboard
    const tokenResponse = await chrome.tabs.sendMessage(
        dashboardTab.id,
        { action: "GET_TOKEN" }
    );

    if (!tokenResponse || !tokenResponse.success || !tokenResponse.token) {
        throw new Error("Authentication token not found. Please log in again.");
    }

    const token = tokenResponse.token;

    // Send URL to CyberShield backend
    const response = await fetch(`${API_BASE_URL}/scan/url`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
            url: url
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "URL scan failed.");
    }

    return {
        success: true,
        data: data
    };
}