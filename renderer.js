// This function will be called when the DOM is ready.
document.addEventListener('DOMContentLoaded', () => {
  console.log("DOM fully loaded. Initializing application.");

  // --- 1. SETUP PERMANENT UI (CHAT) ---
  // This function finds the chat elements and attaches their event listeners.
  // It's called immediately because the chat elements are part of the initial HTML.
  function initializeChat() {
    const chatMessages = document.getElementById('chatMessages');
    const chatSend = document.getElementById('chatSend');
    const chatInput = document.getElementById('chatInput');

    // This is the most important check.
    if (!chatSend || !chatInput) {
      console.error("CRITICAL: Chat input or send button not found. Aborting chat setup.");
      return; // Stop if the elements don't exist.
    }
    console.log("Chat elements found successfully. Attaching listeners.");

    const handleSendMessage = async () => {
      // THIS IS THE CRUCIAL TEST:
      console.log("--- Click event fired! handleSendMessage function has been called. ---");

      const text = chatInput.value.trim();
      if (!text) {
        console.log("Text is empty, returning.");
        return;
      }

      const userMsg = document.createElement('div');
      userMsg.className = 'msg user';
      userMsg.textContent = text;
      chatMessages.appendChild(userMsg);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      chatInput.value = '';

      const botReplyText = 'This is a mock reply. The real AI would process your message and respond accordingly.';
      const botMsg = document.createElement('div');
      botMsg.className = 'msg assistant';
      botMsg.textContent = botReplyText;
      
      await new Promise(resolve => setTimeout(resolve, 500));

      chatMessages.appendChild(botMsg);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      
      await speakText(botReplyText);
    };

    chatSend.addEventListener('click', handleSendMessage);
    chatInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSendMessage();
      }
    });
  }


  // --- 2. SETUP DYNAMIC CONTENT (PAGE LOADER) ---
  const mainContent = document.getElementById('main-content');
  const navLinks = document.querySelectorAll('.nav-link');

  const loadPage = async (page) => {
    try {
      const response = await fetch(page);
      if (!response.ok) throw new Error(`Failed to load page: ${response.statusText}`);
      const content = await response.text();
      mainContent.innerHTML = content;
      initializePageScripts(page);
    } catch (error) {
      console.error('Error loading page:', error);
      mainContent.innerHTML = `<div class="card"><h3>Error</h3><p>Could not load the page.</p></div>`;
    }
  };

  navLinks.forEach(link => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const pageToLoad = link.getAttribute('data-page');
      if (pageToLoad) { loadPage(pageToLoad); }
    });
  });


  // --- 3. HELPER FUNCTIONS (TTS, Page-Specific Scripts) ---
  async function speakText(text) {
    console.log("1. speakText called...");
    try {
      const response = await fetch('http://127.0.0.1:5001/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text }),
      });
      console.log("2. Received response from server. Status:", response.status);
      if (!response.ok) throw new Error(`TTS server failed: ${response.statusText}`);
      const audioBlob = await response.blob();
      console.log("3. Created audio blob. Size:", audioBlob.size);
      if (audioBlob.size === 0) throw new Error("Received empty audio blob.");
      const audioUrl = URL.createObjectURL(audioBlob);
      console.log("4. Created audio URL. Now playing...");
      const audio = new Audio(audioUrl);
      audio.play();
    } catch (error) {
      console.error('Failed to play custom TTS audio:', error);
    }
  }

  function initializePageScripts(pageName) {
    if (pageName === 'dashboard.html') {
      console.log("Initializing dashboard scripts...");
      // ... (dashboard script logic) ...
    }
    if (pageName === 'schedule.html') {
      console.log("Initializing schedule scripts...");
      // ... (schedule script logic) ...
    }
  }

  // --- 4. INITIALIZE THE APP ---
  initializeChat();       // Set up the permanent chat UI
  loadPage('dashboard.html'); // Load the initial page
});