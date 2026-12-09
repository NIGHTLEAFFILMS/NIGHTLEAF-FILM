
// ========================================
// NIGHTLEAF FILM - WEBSITE JAVASCRIPT
// ========================================

document.addEventListener("DOMContentLoaded", () => {

  // ========================================
  // SUPABASE CONNECTION
  // ========================================

  let supabaseClient = null;

  if (window.supabase && window.supabase.createClient) {
    supabaseClient = window.supabase.createClient(
      "https://szlzeumquiirlfxwvlpk.supabase.co",
      "sb_publishable_L29LUj7edauMFRenO5iSAQ_d14d4rOz"
    );
  }

  // ========================================
  // WELCOME SCREEN
  // ========================================

  const welcomeScreen = document.getElementById("welcomeScreen");

  if (welcomeScreen) {
    const reduceMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const welcomeDelay = reduceMotion ? 100 : 2200;
    const removalDelay = reduceMotion ? 100 : 1100;

    window.setTimeout(() => {
      if (!welcomeScreen.isConnected) return;

      welcomeScreen.classList.add("hide");

      window.setTimeout(() => {
        if (welcomeScreen.isConnected) {
          welcomeScreen.remove();
        }
      }, removalDelay);
    }, welcomeDelay);
  }

  // ========================================
  // MOBILE NAVIGATION
  // ========================================

  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navigation.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
      );
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navigation.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
      });
    });
  }

  // ========================================
  // ANIMATED BOOK GENRES
  // ========================================

  const genres = [
    "Fantasy",
    "Romance",
    "Mystery",
    "Thriller",
    "Science Fiction",
    "Historical Fiction",
    "Horror",
    "Memoir",
    "Adventure",
    "Drama",
    "Young Adult",
    "Literary Fiction"
  ];

  const genreText = document.getElementById("genreText");
  let genreIndex = 0;

  if (genreText) {
    window.setInterval(() => {
      genreText.style.opacity = "0";

      window.setTimeout(() => {
        genreIndex = (genreIndex + 1) % genres.length;
        genreText.textContent = genres[genreIndex];
        genreText.style.opacity = "1";
      }, 250);
    }, 2200);
  }

  // ========================================
  // BLURRY, GLOWING, ANIMATED STARS
  // ========================================

  const starsContainer = document.getElementById("stars");

  if (starsContainer && !starsContainer.querySelector(".star")) {
    const starCount = 100;

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("span");
      star.className = "star";

      const size = Math.random() * 3 + 1;

      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;

      star.style.setProperty("--duration", `${2 + Math.random() * 5}s`);
      star.style.setProperty("--delay", `${Math.random() * 6}s`);
      star.style.setProperty("--blur", `${Math.random() * 2 + 0.5}px`);

      starsContainer.appendChild(star);
    }
  }

  // ========================================
  // SCROLL REVEAL ANIMATIONS
  // ========================================

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElements.forEach((element) => observer.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("visible"));
  }

  // ========================================
  // CONTACT FORM EMAIL ROUTING
  // ========================================

  const contactForm = document.getElementById("contactForm");
  const contactRecipient = document.getElementById("contactRecipient");

  const formspreeDestinations = {
    nightleaf: "https://formspree.io/f/xnpvjpav",
    marcus: "https://formspree.io/f/mvkrzkog"
  };

  if (contactForm && contactRecipient) {
    const updateFormDestination = () => {
      const selectedRecipient = contactRecipient.value;
      const destination = formspreeDestinations[selectedRecipient];

      if (destination) {
        contactForm.action = destination;
        contactForm.method = "POST";
      }
    };

    contactRecipient.addEventListener("change", updateFormDestination);
    updateFormDestination();
  }

  // ========================================
  // CLIENT REVIEWS - DISPLAY APPROVED REVIEWS
  // ========================================

  const approvedReviewsContainer = document.getElementById("approvedReviews");

  const renderApprovedReviews = (reviews) => {
    if (!approvedReviewsContainer) return;

    approvedReviewsContainer.replaceChildren();

    if (!reviews || reviews.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "reviews-loading";
      emptyMessage.textContent = "Approved client reviews will appear here.";
      approvedReviewsContainer.appendChild(emptyMessage);
      return;
    }

    reviews.forEach((review) => {
      const card = document.createElement("article");
      card.className = "approved-review-card";

      const title = document.createElement("h4");
      title.textContent = review.book_title;

      const stars = document.createElement("div");
      stars.className = "approved-review-stars";
      stars.textContent =
        "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
      stars.setAttribute(
        "aria-label",
        `${review.rating} out of 5 stars`
      );

      const reviewText = document.createElement("p");
      reviewText.textContent = `“${review.review_text}”`;

      const byline = document.createElement("span");
      byline.className = "approved-review-byline";
      byline.textContent = `— ${review.author_name}`;

      card.append(title, stars, reviewText, byline);
      approvedReviewsContainer.appendChild(card);
    });
  };

  const loadApprovedReviews = async () => {
    if (!approvedReviewsContainer) return;

    if (!supabaseClient) {
      approvedReviewsContainer.textContent =
        "Client reviews are temporarily unavailable.";
      return;
    }

    try {
      const { data, error } = await supabaseClient
        .from("client_reviews")
        .select("author_name, book_title, rating, review_text, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      renderApprovedReviews(data);
    } catch (error) {
      console.error("Unable to load approved reviews:", error);

      approvedReviewsContainer.replaceChildren();

      const message = document.createElement("p");
      message.className = "reviews-loading";
      message.textContent =
        "We're unable to load reviews right now. Please check back soon.";

      approvedReviewsContainer.appendChild(message);
    }
  };

  loadApprovedReviews();

  // ========================================
  // CLIENT REVIEWS - SUBMISSION FORM
  // ========================================

  const reviewForm = document.getElementById("reviewForm");
  const reviewStatus = document.getElementById("reviewStatus");

  if (reviewForm) {
    reviewForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!reviewStatus) return;

      if (!supabaseClient) {
        reviewStatus.textContent =
          "The review service is temporarily unavailable. Please try again later.";
        reviewStatus.className = "review-status error";
        return;
      }

      const authorName = document.getElementById("reviewName")?.value.trim();
      const bookTitle = document.getElementById("reviewBook")?.value.trim();
      const rating = Number.parseInt(
        document.getElementById("reviewRating")?.value,
        10
      );
      const reviewText = document.getElementById("reviewText")?.value.trim();
      const permission = document.getElementById("reviewPermission")?.checked;

      if (!authorName || !bookTitle || !reviewText) {
        reviewStatus.textContent = "Please complete all the required fields.";
        reviewStatus.className = "review-status error";
        return;
      }

      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        reviewStatus.textContent = "Please select a rating from 1 to 5 stars.";
        reviewStatus.className = "review-status error";
        return;
      }

      if (!permission) {
        reviewStatus.textContent =
          "Please give permission before submitting your review.";
        reviewStatus.className = "review-status error";
        return;
      }

      const submitButton = reviewForm.querySelector('button[type="submit"]');

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";
      }

      reviewStatus.textContent = "";

      try {
        const { error } = await supabaseClient
          .from("client_reviews")
          .insert({
            author_name: authorName,
            book_title: bookTitle,
            rating: rating,
            review_text: reviewText,
            permission_to_publish: true,
            status: "pending"
          });

        if (error) {
          throw error;
        }

        reviewForm.reset();

        reviewStatus.textContent =
          "Thank you! Your review has been submitted and is awaiting approval.";
        reviewStatus.className = "review-status success";

      } catch (error) {
        console.error("Unable to submit review:", error);

        reviewStatus.textContent =
          "We couldn't submit your review right now. Please try again.";
        reviewStatus.className = "review-status error";

      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = "Submit Review";
        }
      }
    });
  }

  // ========================================
  // COPYRIGHT YEAR
  // ========================================

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

});
