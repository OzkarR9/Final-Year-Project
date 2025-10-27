document.addEventListener('DOMContentLoaded', () => {
  const mainContent = document.getElementById('main-content');
  const navLinks = document.querySelectorAll('.nav-link');

  // Function to load page content
  const loadPage = async (page) => {
    try {
      const response = await fetch(page);
      if (!response.ok) {
        throw new Error(`Failed to load page: ${response.statusText}`);
      }
      const content = await response.text();
      mainContent.innerHTML = content;

      // After loading content, we might need to re-run scripts for that page
      // (e.g., the calendar script for schedule.html)
      // This is a more advanced step we can tackle later.

    } catch (error) {
      console.error('Error loading page:', error);
      mainContent.innerHTML = `<div class="card"><h3>Error</h3><p>Could not load the page. Please try again.</p></div>`;
    }
  };

  // Add click listeners to all nav links
  navLinks.forEach(link => {
    link.addEventListener('click', (event) => {
      event.preventDefault(); // Prevent the default link behavior
      const pageToLoad = link.getAttribute('data-page');
      if (pageToLoad) {
        loadPage(pageToLoad);
      }
    });
  });

  // Optional: Load a default page when the app starts
  loadPage('dashboard.html'); // You would create a dashboard.html file
});