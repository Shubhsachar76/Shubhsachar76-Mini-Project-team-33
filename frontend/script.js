

document.addEventListener('DOMContentLoaded', () => {    
    const apiKey = "AIzaSyDhFBI9yBcjAsj_JV9F6a4LpHK0f4C9ZE8";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
    
    const maxRetries = 3;

    
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatMessages = document.getElementById('chat-messages');
    const loadingIndicator = document.getElementById('loading-indicator');
    const sendButton = document.getElementById('send-button');

    let chatHistory = [];
    
    
    const initialGreeting = "Hello! I'm your Eterna. Ask me anything!";
    chatHistory.push({ role: "model", parts: [{ text: initialGreeting }] });

  

    /**
     * Scrolls the chat message area to the very bottom to show the newest message.
     */
    const scrollToBottom = () => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    /**
     * Creates and appends a new message element to the chat log.
     * @param {string} text - The content of the message.
     * @param {string} sender - 'user' or 'bot'. Determines the style and alignment.
     */
    const appendMessage = (text, sender) => {
        const messageContainer = document.createElement('div');
        
        
        if (sender === 'bot') {
            messageContainer.className = 'flex justify-start';
           
            messageContainer.innerHTML = `
                <div class="bg-white p-3 rounded-xl shadow max-w-xs md:max-w-md border border-gray-200">
                    <p class="text-sm text-gray-800">${text}</p>
                </div>
            `;
        } 
       
        else {
            messageContainer.className = 'user-message-container';
            messageContainer.innerHTML = `
                <div class="user-message-bubble">
                    <p class="text-sm">${text}</p>
                </div>
            `;
        }

        chatMessages.appendChild(messageContainer);
        scrollToBottom();
    };

    /**
     * Handles the AI response by calling the Gemini API with chat history.
     * Implements exponential backoff for retries.
     * @param {string} userQuery - The user's message.
     */
    const handleBotResponse = async (userQuery) => {
        
        chatHistory.push({ role: "user", parts: [{ text: userQuery }] });

        
        userInput.disabled = true;
        sendButton.disabled = true;
        loadingIndicator.classList.remove('hidden');
        scrollToBottom();

        let retryCount = 0;
        let success = false;
        
        let botResponse = "I'm having trouble connecting to the AI (API or network issue). Please check your console for errors and try again in a moment.";

        while (retryCount < maxRetries && !success) {
            try {
                const payload = {
                    contents: chatHistory,
                    
                    systemInstruction: {
                        parts: [{ text: "You are Eterna, a helpful and friendly chatbot. Keep your answers concise and conversational." }]
                    },
                    
                    generationConfig: { 
                        temperature: 0.7,
                        maxOutputTokens: 500,
                    }
                    
                };

               
                console.log(`[Attempt ${retryCount + 1}] Sending payload:`, payload);
               
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    
                    throw new Error(`HTTP error! Status: ${response.status} ${response.statusText}`);
                }

                const result = await response.json();
                const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

                if (text) {
                    botResponse = text;
                    success = true;
                    
                    chatHistory.push({ role: "model", parts: [{ text: botResponse }] });
                } else {
                     
                     const blockReason = result.candidates?.[0]?.finishReason || 'Unknown API structure.';
                     throw new Error(`API response missing text content. Reason: ${blockReason}`);
                }

            } catch (error) {
                retryCount++;
                
                console.error(`[Attempt ${retryCount}] API call failed:`, error.message);
               

                if (retryCount < maxRetries) {
                    
                    const delay = Math.pow(2, retryCount) * 1000;
                    await new Promise(resolve => setTimeout(resolve, delay));
                } else {
                    console.error("Failed to fetch response after multiple retries. Final error:", error);
                }
            }
        }

        
        appendMessage(botResponse, 'bot');

        
        userInput.disabled = false;
        sendButton.disabled = false;
        loadingIndicator.classList.add('hidden');
        userInput.focus();
    };

    /**
     * Main function to send the message.
     * @param {Event} event - The form submission event.
     */
    const sendMessage = (event) => {
        event.preventDefault(); 
        
        const messageText = userInput.value.trim();
        
        if (messageText !== "") {
            appendMessage(messageText, 'user');
            
            userInput.value = '';
           
            handleBotResponse(messageText);
        }
    };
    chatForm.addEventListener('submit', sendMessage);
    userInput.focus();
});
