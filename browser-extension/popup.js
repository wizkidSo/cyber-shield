document.addEventListener("DOMContentLoaded", async () => {

    const websiteElement = document.getElementById("currentWebsite");
    const scanButton = document.getElementById("scanButton");
    const scanResult = document.getElementById("scanResult");
    const resultContent = document.getElementById("resultContent");

    let currentWebsiteURL = "";

    // Detect the active website
    try {

        const tabs = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (tabs.length > 0 && tabs[0].url) {

            currentWebsiteURL = tabs[0].url;
            websiteElement.textContent = currentWebsiteURL;

        } else {

            websiteElement.textContent = "Unable to detect website";

        }

    } catch (error) {

        websiteElement.textContent = "Unable to detect website";
        console.error("CyberShield:", error);

    }

    // Scan current website
    scanButton.addEventListener("click", async () => {

        scanButton.disabled = true;
        scanButton.textContent = "Scanning website...";

        scanResult.classList.remove("hidden");
        resultContent.textContent = "Connecting to CyberShield security engine...";

        try {

            if (!currentWebsiteURL) {
                throw new Error("Unable to detect the current website.");
            }

            if (
                !currentWebsiteURL.startsWith("http://") &&
                !currentWebsiteURL.startsWith("https://")
            ) {
                throw new Error("This type of page cannot be scanned.");
            }

            // Send scan request to background
            const response = await chrome.runtime.sendMessage({
                action: "SCAN_URL",
                url: currentWebsiteURL
            });

            if (!response || !response.success) {
                throw new Error(response?.error || "Scan failed.");
            }

            const data = response.data;

            // Safely render scan results
            resultContent.replaceChildren();

            const heading = document.createElement("div");
            heading.textContent = "Scan Completed";
            heading.style.fontWeight = "bold";

            const websiteInfo = document.createElement("p");
            websiteInfo.textContent = `Website: ${data.url}`;

            const resultInfo = document.createElement("p");
            resultInfo.textContent = `Result: ${data.result}`;

            const riskInfo = document.createElement("p");
            riskInfo.textContent = `Risk Score: ${data.risk_score}`;

            const explanationInfo = document.createElement("p");
            explanationInfo.textContent = `Explanation: ${data.explanation}`;

            resultContent.append(
                heading,
                websiteInfo,
                resultInfo,
                riskInfo,
                explanationInfo
            );

            // Display indicators if available
            if (Array.isArray(data.indicators) && data.indicators.length > 0) {

                const indicatorsHeading = document.createElement("p");
                indicatorsHeading.textContent = "Detected Indicators:";
                indicatorsHeading.style.fontWeight = "bold";

                const indicatorsList = document.createElement("ul");

                data.indicators.forEach(indicator => {

                    const item = document.createElement("li");

                    item.textContent = typeof indicator === "string"
                        ? indicator
                        : JSON.stringify(indicator);

                    indicatorsList.appendChild(item);

                });

                resultContent.append(
                    indicatorsHeading,
                    indicatorsList
                );

            }

        } catch (error) {

            resultContent.textContent = error.message;
            console.error("CyberShield Scan Error:", error);

        } finally {

            scanButton.disabled = false;
            scanButton.textContent = "🔍 Scan Current Website";

        }

    });

});