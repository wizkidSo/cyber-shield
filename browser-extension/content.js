// CyberShield Content Script
// Handles authentication requests from the extension.
console.log("CyberShield content.js successfully injected!");
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    if (message.action === "GET_TOKEN") {

        try {

            const token = localStorage.getItem("access_token");

            sendResponse({
                success: true,
                token: token
            });

        } catch (error) {

            sendResponse({
                success: false,
                error: "Unable to retrieve authentication token."
            });

        }

    }

});