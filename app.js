

// DOM Element ko get karna 

var homePage = document.getElementById("home-page");
var dashboardPage = document.getElementById("dashboard-page");
var homeLink = document.getElementById("home-link");
var dashboardLink = document.getElementById("dashboard-link");
var authBtn = document.querySelector(".auth-btn");
var authModal = document.getElementById("auth-modal");
var closeModal = document.querySelector(".close");
var loginTab = document.getElementById("login-tab");
var signupTab = document.getElementById("signup-tab");
var loginForm = document.getElementById("login-form");
var signupForm = document.getElementById("signup-form");
var loginFormContent = document.getElementById("login-form-content");
var signupFormContent = document.getElementById("signup-form-content");

var postsContainer = document.getElementById("posts-container");
var userPostsContainer = document.getElementById("user-posts-container");
var postForm = document.getElementById("post-form");
var postIdInput = document.getElementById("post-id");
var postTitleInput = document.getElementById("post-title");
var postDescriptionInput = document.getElementById("post-description");
var PostImageInput = document.getElementById("post-image");
var submitPostBtn = document.getElementById("submit-post");
var cancelEditBtn = document.getElementById("cancel-edit");

// Search, filter, or sort DOM elements hain
var searchInput = document.getElementById("search-input");
var timeFilter = document.getElementById("time-filter");
var sortOption = document.getElementById("sort-option");
var customDateRange = document.getElementById("custom-date-range");
var dateFrom = document.getElementById("date-from");
var dateTo = document.getElementById("date-to");
var applyCustomDate = document.getElementById("apply-custom-date");
var clearFilters = document.getElementById("clear-filters");


// Post Modal ke btns
var postModal = document.getElementById("post-modal");
var postModalTitle = document.getElementById("post-modal-title");
var closePostModal = document.querySelector(".close-post-modal");


// Comments ke Elements
var commentsModal = document.getElementById("comments-modal");
var commentsModalTitle = document.getElementById("comments-modal-title");
var commentsModalBody = document.getElementById("comments-modal-body");
var closeCommentsModal = document.querySelector(".close-comments-modal");
var currentPostIdForComments = null;

// Dark Mode ka Toggle
var darkModeToggle = document.getElementById("dark-mode-toggle");

//  Search Toggle  Buttons
var toggleSearchHome = document.getElementById("toggle-search-home");
var toggleSearchDashboard = document.getElementById("toggle-search-dashboard");
var homeControlsContainer = document.getElementById("home-controls-container");
var dashboardControlsContainer = document.getElementById("dashboard-controls-container");

// Create Post Button
var createPostBtn = document.getElementById("create-post-btn");

var currentUser = null;

// Global variables for search, filter, and sort (Home Page)
var currentSearchTerm = "";
var currentTimeFilter = "all";
var currentSortOption = "newest";
var currentCustomDateRange = null;

// Dashboard-specific filters
var dashboardSearchTerm = "";
var dashboardTimeFilterValue = "all";
var dashboardSortOptionValue = "newest";
var dashboardCustomDateRangeValue = null;

function initApp() {

  var storedUser = localStorage.getItem("currentUser");

  if (storedUser) {
    currentUser = JSON.parse(storedUser);
    updateAuthUI();
  }

  // Initialize dark mode from localStorage
  initDarkMode();

  loadAllPosts();

  setupEventListeners();
}

function setupEventListeners() {

  // navigation 

  homeLink.addEventListener('click', showHomePage);
  dashboardLink.addEventListener('click', showDashboardPage);
  authBtn.addEventListener("click", toggleAuthModal);

  // modal 

  closeModal.addEventListener("click", closeAuthModal);
  window.addEventListener('click', function (event) {
    if (event.target === authModal) {
      closeAuthModal()
    }
  });

  // Auth Tabs


  loginTab.addEventListener('click', function () {
    setActiveTab(loginTab, signupTab);
    setActiveForm(loginForm, signupForm);
  });

  signupTab.addEventListener('click', function () {
    setActiveTab(signupTab, loginTab);
    setActiveForm(signupForm, loginForm);
  });


  // Auth Forms

  loginFormContent.addEventListener('submit', handleLogin);
  signupFormContent.addEventListener('submit', handleSignup);

  // Post form

  postForm.addEventListener('submit', handlePostSubmit);
  cancelEditBtn.addEventListener('click', cancelEdit);

  // Post Modal
  if(createPostBtn){
    createPostBtn.addEventListener('click', function(){
      if(!currentUser){
        openAuthModal();
        return;
      }
      resetPostForm();
      postModalTitle.textContent = "Create New Post";
      submitPostBtn.textContent = "Submit Post";
      openPostModal();
    });
  }

  if(closePostModal){
    closePostModal.addEventListener('click', closePostModalFunc);
  }

  window.addEventListener('click', function(event){
    if(event.target === postModal){
      closePostModalFunc();
    }
    if(event.target === commentsModal){
      closeCommentsModalFunc();
    }
  });

  // Comments Modal
  if(closeCommentsModal){
    closeCommentsModal.addEventListener('click', closeCommentsModalFunc);
  }

  // Toggle Search Sections
  if(toggleSearchHome){
    toggleSearchHome.addEventListener('click', function(){
      if(homeControlsContainer.style.display === 'none'){
        homeControlsContainer.style.display = 'block';
        toggleSearchHome.textContent = '✕ Close Search';
      } else {
        homeControlsContainer.style.display = 'none';
        toggleSearchHome.textContent = '🔍 Search & Filter';
      }
    });
  }

  if(toggleSearchDashboard){
    toggleSearchDashboard.addEventListener('click', function(){
      if(dashboardControlsContainer.style.display === 'none'){
        dashboardControlsContainer.style.display = 'block';
        toggleSearchDashboard.textContent = '✕ Close Search';
      } else {
        dashboardControlsContainer.style.display = 'none';
        toggleSearchDashboard.textContent = '🔍 Search & Filter';
      }
    });
  }

  // Search, Filter, and Sort Event Listeners (Home Page)
  if(searchInput){
    // Debounced search - wait 300ms after user stops typing
    var searchTimeout;
    searchInput.addEventListener('input', function(){
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(function(){
        currentSearchTerm = searchInput.value.toLowerCase().trim();
        loadAllPosts();
      }, 300);
    });
  }

  if(timeFilter){
    timeFilter.addEventListener('change', function(){
      currentTimeFilter = timeFilter.value;
      if(currentTimeFilter === 'custom'){
        customDateRange.style.display = 'flex';
      } else {
        customDateRange.style.display = 'none';
        currentCustomDateRange = null;
      }
      loadAllPosts();
    });
  }

  if(sortOption){
    sortOption.addEventListener('change', function(){
      currentSortOption = sortOption.value;
      loadAllPosts();
    });
  }

  if(applyCustomDate){
    applyCustomDate.addEventListener('click', function(){
      if(dateFrom.value && dateTo.value){
        currentCustomDateRange = {
          from: new Date(dateFrom.value),
          to: new Date(dateTo.value)
        };
        // Set time to end of day for 'to' date
        currentCustomDateRange.to.setHours(23, 59, 59, 999);
        loadAllPosts();
      } else {
        alert("Please select both start and end dates");
      }
    });
  }

  if(clearFilters){
    clearFilters.addEventListener('click', function(){
      // Reset filter variables
      currentSearchTerm = "";
      currentTimeFilter = "all";
      currentSortOption = "newest";
      currentCustomDateRange = null;
      
      // Reset form fields
      if(searchInput) searchInput.value = "";
      if(timeFilter) timeFilter.value = "all";
      if(sortOption) sortOption.value = "newest";
      if(dateFrom) dateFrom.value = "";
      if(dateTo) dateTo.value = "";
      
      // Reload posts to show all
      loadAllPosts();
      
      // Update UI
      if(homeControlsContainer) {
        homeControlsContainer.style.display = "none";
      }
      if(toggleSearchHome) {
        toggleSearchHome.textContent = '🔍 Search & Filter';
      }
      if(customDateRange) {
        customDateRange.style.display = 'none';
      }
    });
  }

  // Dashboard Search, Filter, and Sort Event Listeners
  if(dashboardSearchInput){
    var dashboardSearchTimeout;
    dashboardSearchInput.addEventListener('input', function(){
      clearTimeout(dashboardSearchTimeout);
      dashboardSearchTimeout = setTimeout(function(){
        dashboardSearchTerm = dashboardSearchInput.value.toLowerCase().trim();
        loadUserPost();
      }, 300);
    });
  }

  var dashboardTimeFilterEl = document.getElementById("dashboard-time-filter");
  var dashboardSortOptionEl = document.getElementById("dashboard-sort-option");
  
  if(dashboardTimeFilterEl){
    dashboardTimeFilterEl.addEventListener('change', function(){
      dashboardTimeFilterValue = dashboardTimeFilterEl.value;
      if(dashboardTimeFilterValue === 'custom'){
        dashboardCustomDateRange.style.display = 'flex';
      } else {
        dashboardCustomDateRange.style.display = 'none';
        dashboardCustomDateRangeValue = null;
      }
      loadUserPost();
    });
  }

  if(dashboardSortOptionEl){
    dashboardSortOptionEl.addEventListener('change', function(){
      dashboardSortOptionValue = dashboardSortOptionEl.value;
      loadUserPost();
    });
  }

  if(dashboardApplyCustomDate){
    dashboardApplyCustomDate.addEventListener('click', function(){
      if(dashboardDateFrom.value && dashboardDateTo.value){
        dashboardCustomDateRangeValue = {
          from: new Date(dashboardDateFrom.value),
          to: new Date(dashboardDateTo.value)
        };
        dashboardCustomDateRangeValue.to.setHours(23, 59, 59, 999);
        loadUserPost();
      } else {
        alert("Please select both start and end dates");
      }
    });
  }

  if(dashboardClearFilters){
    dashboardClearFilters.addEventListener('click', function(){
      // Reset filter variables
      dashboardSearchTerm = "";
      dashboardTimeFilterValue = "all";
      dashboardSortOptionValue = "newest";
      dashboardCustomDateRangeValue = null;
      
      // Reset form fields
      if(dashboardSearchInput) dashboardSearchInput.value = "";
      if(dashboardTimeFilterEl) dashboardTimeFilterEl.value = "all";
      if(dashboardSortOptionEl) dashboardSortOptionEl.value = "newest";
      if(dashboardDateFrom) dashboardDateFrom.value = "";
      if(dashboardDateTo) dashboardDateTo.value = "";
      
      // Reload user posts to show all
      loadUserPost();
      
      // Update UI
      if(dashboardControlsContainer) {
        dashboardControlsContainer.style.display = "none";
      }
      if(toggleSearchDashboard) {
        toggleSearchDashboard.textContent = '🔍 Search & Filter';
      }
      if(dashboardCustomDateRange) {
        dashboardCustomDateRange.style.display = 'none';
      }
    });
  }

  // Dark Mode Toggle
  if(darkModeToggle){
    darkModeToggle.addEventListener('click', toggleDarkMode);
  }
};

/**
 * Initialize dark mode from localStorage
 */
function initDarkMode(){
  var isDarkMode = localStorage.getItem("darkMode") === "true";
  if(isDarkMode){
    document.body.classList.add("dark-mode");
    updateDarkModeIcon(true);
  } else {
    updateDarkModeIcon(false);
  }
}

/**
 * Toggle dark mode on/off
 */
function toggleDarkMode(){
  var isDarkMode = document.body.classList.contains("dark-mode");
  
  if(isDarkMode){
    document.body.classList.remove("dark-mode");
    localStorage.setItem("darkMode", "false");
    updateDarkModeIcon(false);
  } else {
    document.body.classList.add("dark-mode");
    localStorage.setItem("darkMode", "true");
    updateDarkModeIcon(true);
  }
}

/**
 * Update dark mode icon based on current state
 * @param {boolean} isDark - Whether dark mode is active
 */
function updateDarkModeIcon(isDark){
  if(darkModeToggle){
    darkModeToggle.textContent = isDark ? "☀️" : "🌙";
    darkModeToggle.title = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
  }
}

function showHomePage() {
  homePage.classList.add("active");
  dashboardPage.classList.remove("active");
  // Reload posts to ensure buttons reflect current login state
  loadAllPosts();
}

function showDashboardPage() {
  if (!currentUser) {
    openAuthModal();
    return
  }

  homePage.classList.remove("active");
  dashboardPage.classList.add("active");
  loadUserPost();
  
  // Ensure create post button is visible when on dashboard
  if(createPostBtn){
    createPostBtn.style.display = "inline-block";
  }
}

function openAuthModal() {
  authModal.classList.add("active");
}

function closeAuthModal() {
  authModal.classList.remove("active");
}

function toggleAuthModal() {
  if (currentUser) {
    // Show confirmation alert before logging out
    if(confirm("Are you sure you want to logout?")){
      handleLogout();
    }
  } else {
    openAuthModal()
  }
};

function setActiveTab(activeTab, inactiveTab) {
  activeTab.classList.add("active");
  inactiveTab.classList.remove("active");
};

function setActiveForm(activeForm, inactiveForm) {
  activeForm.classList.add("active");
  inactiveForm.classList.remove("active")
};

function updateAuthUI() {
  if (currentUser) {
    authBtn.textContent = "logout (" + currentUser.username + " )";
    dashboardLink.style.display = "block";
    // Show create post button if it exists
    if(createPostBtn){
      createPostBtn.style.display = "inline-block";
    }
  } else {
    authBtn.textContent = "Login";
    dashboardLink.style.display = "none";
    // Hide create post button if user is not logged in
    if(createPostBtn){
      createPostBtn.style.display = "none";
    }
  }
}

// Authentication 

function handleLogin(e) {

  e.preventDefault()

  var username = document.getElementById("login-username").value;
  var password = document.getElementById("login-password").value;

  var users = JSON.parse(localStorage.getItem("users")) || [];

  var user = null;
  for (var i = 0; i < users.length; i++) {
    if (users[i].username === username && users[i].password === password) {
      user = users[i]
      break;
    }
  }

  if (user) {
    currentUser = user;
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    updateAuthUI();
    closeAuthModal();


    loginFormContent.reset();

    // Reload posts to update like/comment buttons for logged-in user
    loadAllPosts();

    if (homePage.classList.contains("active")) {
      showDashboardPage();
    } else {
      // If already on dashboard, reload user posts
      loadUserPost();
    }

  } else {
    alert("invalid username or password")
  }

}

function handleSignup(e) {

  e.preventDefault();

  var username = document.getElementById("signup-username").value;
  var password = document.getElementById("signup-password").value;

  var users = JSON.parse(localStorage.getItem("users"));

  if(!Array.isArray(users)){
    users = []
  };


  var userExists = false;
  for(var i = 0; i< users.length;i++){
    if(users[i].username === username){
      userExists = true;
      break;
    }
  }

  if(userExists){
    alert("username already exists!");
    return;
  };


//  create new user

var newUser = {
  id: Date.now().toString(),
  username:username,
  password:password
};


  users.push(newUser);

  localStorage.setItem("users" , JSON.stringify(users));


  currentUser = newUser;
  localStorage.setItem("currentUser", JSON.stringify(currentUser));

  updateAuthUI();
  closeAuthModal();

  signupFormContent.reset();

  // Reload posts to update like/comment buttons for logged-in user
  loadAllPosts();

  showDashboardPage();
 
};

function handleLogout(){
  currentUser = null;
  localStorage.removeItem("currentUser");
  updateAuthUI();
  
  // Reload posts to update like/comment buttons (they'll show as disabled for logged-out users)
  loadAllPosts();
  
  showHomePage();
}


function handlePostSubmit(e){
  e.preventDefault()

  if(!currentUser){
    openAuthModal();
    return;
  }

  var postId = postIdInput.value;
  var title = postTitleInput.value;
  var description = postDescriptionInput.value;
  var imageUrl = PostImageInput.value;

  if(!title || !description || !imageUrl){
    alert("please fill in all fields");
    return;
  }


  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  if(postId){
    for(var i = 0; i < posts.length; i++){
      if(posts[i].id === postId && posts[i].authorId === currentUser.id){
        posts[i].title = title;
        posts[i].description = description;
        posts[i].imageUrl = imageUrl;
        break;
      }
    }
    resetPostForm();
  }else{
    var newPost = {
      id: Date.now().toString(),
      title:title,
      description:description,
      imageUrl:imageUrl,
      authorId: currentUser.id,
      autherUsername: currentUser.username,
      createdAt: new Date().toISOString(),
      likes: [],
      comments: [] // Initialize comments array for new posts
        }


        posts.push(newPost)
  }


  localStorage.setItem("posts" , JSON.stringify(posts));

  loadAllPosts();
  loadUserPost();

  // Close modal after successful submission
  closePostModalFunc();
  postForm.reset();
}


function editPost(postId){
  if(!currentUser) return;

  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  for(var i = 0; i < posts.length; i++){
    if(posts[i].id === postId && posts[i].authorId === currentUser.id){
      // Fill form fields with post data
      postIdInput.value = posts[i].id;
      postTitleInput.value = posts[i].title;
      postDescriptionInput.value = posts[i].description;
      PostImageInput.value = posts[i].imageUrl; // Fixed: use PostImageInput (capital P)

      // Update modal title and button text
      postModalTitle.textContent = "Edit Post";
      submitPostBtn.textContent = "Update Post";
      cancelEditBtn.style.display = "inline-block";

      // Open modal for editing
      openPostModal();
      break;
    }
  }
}

function cancelEdit(){
  resetPostForm();
  closePostModalFunc();
}

function resetPostForm(){
  postForm.reset();
  postIdInput.value = "";
  cancelEditBtn.style.display = "none";
  postModalTitle.textContent = "Create New Post";
  submitPostBtn.textContent = "Submit Post";
}

function openPostModal(){
  if(postModal){
    postModal.classList.add("active");
  }
}

function closePostModalFunc(){
  if(postModal){
    postModal.classList.remove("active");
  }
  resetPostForm();
}


function deletePost(postId){
  if(!currentUser) return;

  if(!confirm("Are you sure you want to delete?")){
    return;
  }

  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  var newPosts = [];

  for(var i = 0;i < posts.length; i++){
    if(!(posts[i].id === postId && posts[i].authorId === currentUser.id)){
      newPosts.push(posts[i]);
    }
  }

  localStorage.setItem("posts" , JSON.stringify(newPosts));


  loadAllPosts();
  loadUserPost();
}

function toggleLike(postId){
  if(!currentUser){
    openAuthModal();
    return;
  }

  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  for(var i = 0; i < posts.length; i++){
    if(posts[i].id === postId){
      // Initialize likes array if it doesn't exist
      if(!posts[i].likes){
        posts[i].likes = [];
      }

      var likeIndex = posts[i].likes.indexOf(currentUser.id);
      
      if(likeIndex === -1){
        // User hasn't liked, add like
        posts[i].likes.push(currentUser.id);
      } else {
        // User has liked, remove like
        posts[i].likes.splice(likeIndex, 1);
      }

      break;
    }
  }

  localStorage.setItem("posts", JSON.stringify(posts));

  // Reload posts to update UI
  loadAllPosts();
  loadUserPost();
}

/**
 * Open comments modal for a post
 * @param {string} postId - ID of the post
 */
function toggleCommentsSection(postId){
  if(!currentUser){
    openAuthModal();
    return;
  }

  currentPostIdForComments = postId;
  openCommentsModal(postId);
}

/**
 * Open comments modal and load comments
 * @param {string} postId - ID of the post
 */
function openCommentsModal(postId){
  if(!commentsModal) return;

  // Get post data
  var posts = JSON.parse(localStorage.getItem("posts")) || [];
  var post = null;
  
  for(var i = 0; i < posts.length; i++){
    if(posts[i].id === postId){
      post = posts[i];
      break;
    }
  }

  if(!post) return;

  // Set modal title
  if(commentsModalTitle){
    commentsModalTitle.textContent = "Comments on: " + post.title;
  }

  // Clear and populate comments
  if(commentsModalBody){
    commentsModalBody.innerHTML = "";

    // Initialize comments array if it doesn't exist
    if(!post.comments){
      post.comments = [];
    }

    // Comments container
    var commentsContainer = document.createElement("div");
    commentsContainer.className = "comments-container-modal";
    commentsContainer.id = "comments-modal-list-" + postId;

    // Display existing comments
    if(post.comments && post.comments.length > 0){
      for(var j = 0; j < post.comments.length; j++){
        var comment = post.comments[j];
        var commentElement = createCommentElement(comment);
        commentsContainer.appendChild(commentElement);
      }
    } else {
      var noCommentsMsg = document.createElement("p");
      noCommentsMsg.className = "no-comments";
      noCommentsMsg.textContent = "No comments yet. Be the first to comment!";
      commentsContainer.appendChild(noCommentsMsg);
    }

    commentsModalBody.appendChild(commentsContainer);

    // Comment input form
    var commentForm = document.createElement("div");
    commentForm.className = "comment-form-modal";
    
    var commentInput = document.createElement("input");
    commentInput.type = "text";
    commentInput.className = "comment-input";
    commentInput.placeholder = "Write a comment...";
    commentInput.id = "comment-input-modal-" + postId;
    
    var commentSubmitBtn = document.createElement("button");
    commentSubmitBtn.type = "button";
    commentSubmitBtn.className = "btn-comment";
    commentSubmitBtn.textContent = "Post";
    commentSubmitBtn.onclick = function(){
      addCommentFromModal(postId, commentInput.value);
      commentInput.value = "";
    };
    
    // Allow Enter key to submit comment
    commentInput.addEventListener('keypress', function(e){
      if(e.key === 'Enter'){
        addCommentFromModal(postId, commentInput.value);
        commentInput.value = "";
      }
    });
    
    commentForm.appendChild(commentInput);
    commentForm.appendChild(commentSubmitBtn);
    commentsModalBody.appendChild(commentForm);

    // Focus on input
    setTimeout(function(){
      commentInput.focus();
    }, 100);
  }

  // Show modal
  commentsModal.classList.add("active");
}

/**
 * Close comments modal
 */
function closeCommentsModalFunc(){
  if(commentsModal){
    commentsModal.classList.remove("active");
  }
  currentPostIdForComments = null;
}

/**
 * Add comment from modal and refresh modal display
 * @param {string} postId - ID of the post
 * @param {string} commentText - The comment text
 */
function addCommentFromModal(postId, commentText){
  if(!currentUser){
    openAuthModal();
    return;
  }

  if(!commentText || commentText.trim() === ""){
    return;
  }

  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  for(var i = 0; i < posts.length; i++){
    if(posts[i].id === postId){
      if(!posts[i].comments){
        posts[i].comments = [];
      }

      var newComment = {
        id: Date.now().toString(),
        postId: postId,
        text: commentText.trim(),
        authorId: currentUser.id,
        authorUsername: currentUser.username,
        createdAt: new Date().toISOString()
      };

      posts[i].comments.push(newComment);
      break;
    }
  }

  localStorage.setItem("posts", JSON.stringify(posts));

  // Refresh modal display
  openCommentsModal(postId);

  // Update comment count on button
  var commentButtons = document.querySelectorAll('.btn-comment-toggle');
  for(var k = 0; k < commentButtons.length; k++){
    var btn = commentButtons[k];
    if(btn.onclick && btn.onclick.toString().includes(postId)){
      var posts = JSON.parse(localStorage.getItem("posts")) || [];
      for(var m = 0; m < posts.length; m++){
        if(posts[m].id === postId){
          var commentCount = posts[m].comments ? posts[m].comments.length : 0;
          var commentCountSpan = btn.querySelector('.comment-count');
          if(commentCountSpan){
            commentCountSpan.textContent = commentCount;
          }
          break;
        }
      }
      break;
    }
  }

  // Reload posts to update UI
  loadAllPosts();
  loadUserPost();
}

/**
 * Add a comment to a post
 * @param {string} postId - ID of the post to comment on
 * @param {string} commentText - The comment text
 */
function addComment(postId, commentText){
  if(!currentUser){
    openAuthModal();
    return;
  }

  if(!commentText || commentText.trim() === ""){
    return; // Don't add empty comments
  }

  var posts = JSON.parse(localStorage.getItem("posts")) || [];
  for(var i = 0; i < posts.length; i++){
    if(posts[i].id === postId){
      // Initialize comments array if it doesn't exist
      if(!posts[i].comments){
        posts[i].comments = [];
      }

      // Create new comment object
      var newComment = {
        id: Date.now().toString(),
        postId: postId,
        text: commentText.trim(),
        authorId: currentUser.id,
        authorUsername: currentUser.username,
        createdAt: new Date().toISOString()
      };

      // Add comment to post
      posts[i].comments.push(newComment);
      break;
    }
  }

  localStorage.setItem("posts", JSON.stringify(posts));

  // Reload posts to update UI
  loadAllPosts();
  loadUserPost();
}

/**
 * Create a comment element for display
 * @param {Object} comment - Comment object
 * @returns {HTMLElement} - Comment element
 */
function createCommentElement(comment){
  const commentElement = document.createElement('div');
  commentElement.className = 'comment-item';

  const commentHeader = document.createElement('div');
  commentHeader.className = 'comment-header';

  const commentAuthor = document.createElement('span');
  commentAuthor.className = 'comment-author';
  commentAuthor.textContent = comment.authorUsername || 'Anonymous';

  const commentTime = document.createElement('span');
  commentTime.className = 'comment-time';
  commentTime.textContent = formatRelativeTime(comment.createdAt);
  commentTime.title = formatExactTime(comment.createdAt);

  // Add delete button if the comment belongs to the current user
  if (currentUser && comment.authorId === currentUser.id) {
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-comment-btn';
    deleteBtn.innerHTML = '🗑️';
    deleteBtn.title = 'Delete comment';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (confirm('Are you sure you want to delete this comment?')) {
        // Get the postId from the comment or the current post context
        const postId = comment.postId || currentPostIdForComments;
        if (postId) {
          deleteComment(comment.id, postId);
        } else {
          console.error('Could not determine postId for comment deletion');
        }
      }
    });
    commentHeader.appendChild(deleteBtn);
  }

  commentHeader.appendChild(commentAuthor);
  commentHeader.appendChild(commentTime);

  const commentText = document.createElement('p');
  commentText.className = 'comment-text';
  commentText.textContent = comment.text;

  commentElement.appendChild(commentHeader);
  commentElement.appendChild(commentText);

  return commentElement;
}

/**
 * Delete a comment from a post
 * @param {string} commentId - ID of the comment to delete
 * @param {string} postId - ID of the post containing the comment
 */
function deleteComment(commentId, postId) {
  if (!currentUser) {
    openAuthModal();
    return;
  }

  let posts = JSON.parse(localStorage.getItem("posts")) || [];
  let commentDeleted = false;

  for (let i = 0; i < posts.length; i++) {
    if (posts[i].id === postId && posts[i].comments) {
      const commentIndex = posts[i].comments.findIndex(c => c.id === commentId);
      
      // Check if the comment exists and belongs to the current user
      if (commentIndex !== -1 && posts[i].comments[commentIndex].authorId === currentUser.id) {
        posts[i].comments.splice(commentIndex, 1);
        commentDeleted = true;
        break;
      }
    }
  }

  if (commentDeleted) {
    // Save the updated posts array
    localStorage.setItem("posts", JSON.stringify(posts));
    
    // Update comment count in all comment buttons for this post
    const commentButtons = document.querySelectorAll('.btn-comment-toggle');
    commentButtons.forEach(btn => {
      if (btn.onclick && btn.onclick.toString().includes(postId)) {
        const commentCount = posts.find(p => p.id === postId)?.comments?.length || 0;
        const commentCountSpan = btn.querySelector('.comment-count');
        if (commentCountSpan) {
          commentCountSpan.textContent = commentCount;
        }
      }
    });
    
    // Update the UI
    const commentsContainer = document.getElementById(`comments-modal-list-${postId}`);
    if (commentsModal && commentsModal.classList.contains('active')) {
      // If we're in the comments modal, update it
      openCommentsModal(postId);
    } else {
      // Otherwise, just reload all posts
      loadAllPosts();
      loadUserPost();
    }
  }
}

/**
 * Format a date to show relative time (e.g., "5 minutes ago", "2 hours ago")
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted relative time string
 */
function formatRelativeTime(dateString){
  // Handle posts without createdAt (old posts)
  if(!dateString) return "Unknown time";
  
  var postDate = new Date(dateString);
  
  // Check if date is valid
  if(isNaN(postDate.getTime())){
    return "Unknown time";
  }
  
  var now = new Date();
  var diffInSeconds = Math.floor((now - postDate) / 1000);
  
  // Less than a minute
  if(diffInSeconds < 60){
    return "Just now";
  }
  
  // Less than an hour
  var diffInMinutes = Math.floor(diffInSeconds / 60);
  if(diffInMinutes < 60){
    return diffInMinutes === 1 ? "1 minute ago" : diffInMinutes + " minutes ago";
  }
  
  // Less than a day
  var diffInHours = Math.floor(diffInMinutes / 60);
  if(diffInHours < 24){
    return diffInHours === 1 ? "1 hour ago" : diffInHours + " hours ago";
  }
  
  // Less than a week
  var diffInDays = Math.floor(diffInHours / 24);
  if(diffInDays === 1){
    return "Yesterday";
  }
  if(diffInDays < 7){
    return diffInDays + " days ago";
  }
  
  // Less than a month
  if(diffInDays < 30){
    var weeks = Math.floor(diffInDays / 7);
    return weeks === 1 ? "1 week ago" : weeks + " weeks ago";
  }
  
  // Less than a year
  if(diffInDays < 365){
    var months = Math.floor(diffInDays / 30);
    return months === 1 ? "1 month ago" : months + " months ago";
  }
  
  // More than a year
  var years = Math.floor(diffInDays / 365);
  return years === 1 ? "1 year ago" : years + " years ago";
}

/**
 * Format a date to show exact date and time
 * @param {string} dateString - ISO date string
 * @returns {string} - Formatted date string
 */
function formatExactTime(dateString){
  // Handle posts without createdAt (old posts)
  if(!dateString) return "Unknown";
  
  var postDate = new Date(dateString);
  
  // Check if date is valid
  if(isNaN(postDate.getTime())){
    return "Unknown";
  }
  
  return postDate.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Search posts by title (case-insensitive)
 * @param {Array} posts - Array of post objects
 * @param {string} searchTerm - Search keyword
 * @returns {Array} - Filtered posts
 */
function searchPostsByTitle(posts, searchTerm){
  if(!searchTerm || searchTerm.trim() === ""){
    return posts;
  }
  
  var term = searchTerm.toLowerCase().trim();
  return posts.filter(function(post){
    return post.title && post.title.toLowerCase().includes(term);
  });
}

/**
 * Filter posts by time range
 * @param {Array} posts - Array of post objects
 * @param {string} timeFilter - Filter type (today, 24h, week, month, custom, all)
 * @param {Object} customRange - Custom date range object {from: Date, to: Date}
 * @returns {Array} - Filtered posts
 */
function filterPostsByTime(posts, timeFilter, customRange){
  if(timeFilter === "all"){
    return posts;
  }
  
  var now = new Date();
  var filterDate = new Date();
  
  switch(timeFilter){
    case "today":
      filterDate.setHours(0, 0, 0, 0);
      break;
    case "24h":
      filterDate.setHours(now.getHours() - 24, now.getMinutes(), now.getSeconds(), now.getMilliseconds());
      break;
    case "week":
      filterDate.setDate(now.getDate() - 7);
      break;
    case "month":
      filterDate.setMonth(now.getMonth() - 1);
      break;
    case "custom":
      if(customRange && customRange.from && customRange.to){
        return posts.filter(function(post){
          if(!post.createdAt) return false;
          var postDate = new Date(post.createdAt);
          return postDate >= customRange.from && postDate <= customRange.to;
        });
      }
      return posts;
    default:
      return posts;
  }
  
  return posts.filter(function(post){
    if(!post.createdAt) return false;
    var postDate = new Date(post.createdAt);
    return postDate >= filterDate;
  });
}

/**
 * Sort posts by creation date or likes
 * @param {Array} posts - Array of post objects
 * @param {string} sortOption - "newest", "oldest", or "most_liked"
 * @returns {Array} - Sorted posts
 */
function sortPosts(posts, sortOption) {
  return [...posts].sort((a, b) => {
    if (sortOption === 'most_liked') {
      // Sort by number of likes (descending)
      return (b.likes?.length || 0) - (a.likes?.length || 0);
    }
    
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    
    if (sortOption === 'newest') {
      return dateB - dateA; // Newest first
    } else {
      return dateA - dateB; // Oldest first
    }
  });
}

function loadAllPosts(){
  // Get all posts from localStorage
  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  // Apply search filter (by title)
  var filteredPosts = searchPostsByTitle(posts, currentSearchTerm);

  // Apply sorting
  filteredPosts = sortPosts(filteredPosts, currentSortOption);

  // Clear container
  postsContainer.innerHTML = "";

  // Show message if no posts match filters
  if(filteredPosts.length === 0){
  if(posts.length === 0){
      postsContainer.innerHTML = '<p class="no-posts-message">No posts yet. Be the first to create one!</p>';
    } else {
      postsContainer.innerHTML = '<p class="no-posts-message">No posts match your search or filter criteria.</p>';
    }
    return;
  }

  // Display filtered and sorted posts
  for(var i = 0; i < filteredPosts.length; i++){
    var post = filteredPosts[i];
    var postElement = createPostElement(post, false);
 postsContainer.appendChild(postElement);
  }
};

function loadUserPost(){
  if(!currentUser){
    userPostsContainer.innerHTML = "<p>Please log in to view your posts.</p>";
    return;
  }

  // Get all posts from localStorage
  var posts = JSON.parse(localStorage.getItem("posts")) || [];

  // Filter to get only current user's posts
  var filteredPosts = [];
  for(var i = 0; i < posts.length; i++){
    if(posts[i].authorId === currentUser.id){
      filteredPosts.push(posts[i]);
    }
  }

  // Apply search filter (by title)
  filteredPosts = searchPostsByTitle(filteredPosts, dashboardSearchTerm);

  // Apply sorting
  filteredPosts = sortPosts(filteredPosts, dashboardSortOptionValue);

  // Clear container
  userPostsContainer.innerHTML = "";

  // Show message if no posts match filters
  if(filteredPosts.length === 0){
  if(userPosts.length === 0){
      userPostsContainer.innerHTML = "<p class='no-posts-message'>You haven't created any posts yet.</p>";
    } else {
      userPostsContainer.innerHTML = "<p class='no-posts-message'>No posts match your search or filter criteria.</p>";
    }
    return;
  }

  // Display filtered and sorted posts
  for(var i = 0; i < filteredPosts.length; i++){
    var post = filteredPosts[i];
    var postElement = createPostElement(post, true);
    userPostsContainer.appendChild(postElement);
  }
}

function createPostElement(post, isEditable){
  var postDiv = document.createElement("div");
  postDiv.className = "post-card";


  var imageElement = document.createElement("img");
  imageElement.className = "post-image";
  imageElement.src = post.imageUrl;
  imageElement.alt = post.title;

  var contentDiv = document.createElement("div");

  contentDiv.className = "post-content";

  var titleElement = document.createElement("h3");
  titleElement.className = "post-title";
  titleElement.textContent = post.title;

  var descriptionElement = document.createElement("p");
  descriptionElement.className = "post-description";
  descriptionElement.textContent = post.description;

  var authorElement = document.createElement("div");
  authorElement.className = "post-author";
  authorElement.textContent = "By " + post.autherUsername;

  // Post time display with relative time and exact time on hover
  var timeElement = document.createElement("div");
  timeElement.className = "post-time";
  
  // Format relative time (e.g., "5 minutes ago")
  var relativeTime = formatRelativeTime(post.createdAt);
  timeElement.textContent = relativeTime;
  
  // Add exact time as title attribute for hover tooltip
  var exactTime = formatExactTime(post.createdAt);
  timeElement.setAttribute("title", exactTime);
  timeElement.setAttribute("data-exact-time", exactTime);

  contentDiv.appendChild(titleElement);
  contentDiv.appendChild(descriptionElement);
  contentDiv.appendChild(authorElement);
  contentDiv.appendChild(timeElement);

  // Like and Comment buttons container - show for all users (logged in and logged out)
  var actionsContainer = document.createElement("div");
  actionsContainer.className = "post-actions-container";
  
  // Initialize likes array if it doesn't exist (for old posts)
  if(!post.likes){
    post.likes = [];
  }
  
  // Initialize comments array if it doesn't exist
  if(!post.comments){
    post.comments = [];
  }
  
  var likeCount = post.likes ? post.likes.length : 0;
  var commentCount = post.comments ? post.comments.length : 0;
  var isLiked = false;
  
  if(currentUser){
    isLiked = post.likes.indexOf(currentUser.id) !== -1;
  }

  // Like functionality - show for all users
  var likesContainer = document.createElement("div");
  likesContainer.className = "likes-container";

  var likeButton = document.createElement("button");
  likeButton.className = "btn-like " + (isLiked ? "liked" : "") + (!currentUser ? " disabled" : "");
  likeButton.innerHTML = '<span class="like-icon">' + (isLiked ? '❤️' : '🤍') + '</span> <span class="like-count">' + likeCount + '</span>';
  likeButton.title = currentUser ? (isLiked ? "Unlike" : "Like") : "Login to like";
  likeButton.onclick = function(){
    if(!currentUser){
      openAuthModal();
      return;
    }
    toggleLike(post.id);
  };

  likesContainer.appendChild(likeButton);
  actionsContainer.appendChild(likesContainer);

  // Comment button/icon - show for all users
  var commentButtonContainer = document.createElement("div");
  commentButtonContainer.className = "comment-button-container";
  
  var commentButton = document.createElement("button");
  commentButton.className = "btn-comment-toggle" + (!currentUser ? " disabled" : "");
  commentButton.innerHTML = '<span class="comment-icon">💬</span> <span class="comment-count">' + commentCount + '</span>';
  commentButton.title = currentUser ? "View Comments" : "Login to comment";
  commentButton.onclick = function(){
    if(!currentUser){
      openAuthModal();
      return;
    }
    toggleCommentsSection(post.id);
  };
  
  commentButtonContainer.appendChild(commentButton);
  actionsContainer.appendChild(commentButtonContainer);
  
  contentDiv.appendChild(actionsContainer);

  if(isEditable){
    var actionsDiv = document.createElement("div");
    actionsDiv.className = "post-actions";

    var editButton = document.createElement("button");
    editButton.className = "btn btn-edit";
    editButton.textContent = "edit";
    editButton.onclick = function(){
      editPost(post.id);
    };


    var deleteButton = document.createElement("button");
    deleteButton.className = "btn btn-delete";
    deleteButton.textContent = "Delete";
    deleteButton.onclick = function(){
      deletePost(post.id);
    }



    actionsDiv.appendChild(editButton);
    actionsDiv.appendChild(deleteButton);
    contentDiv.appendChild(actionsDiv); 

  }

  postDiv.appendChild(imageElement);
  postDiv.appendChild(contentDiv);

  return postDiv;
}

document.addEventListener("DOMContentLoaded" , initApp);
