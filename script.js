
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  /* ========================================
     CONFIGURATION
  ======================================== */

  const SUPABASE_URL = "https://szlzeumquiirlfxwvlpk.supabase.co";

  const SUPABASE_PUBLIC_KEY =
    "sb_publishable_L29LUj7edauMFRenO5iSAQ_d14d4rOz";

  const FORMSPREE_ENDPOINTS = {
    nightleaf: "https://formspree.io/f/xnpvjpav",
    marcus: "https://formspree.io/f/mvkrzkog"
  };

  let supabase = null;

  if (
    window.supabase &&
    typeof window.supabase.createClient === "function"
  ) {
    supabase = window.supabase.createClient(
      SUPABASE_URL,
      SUPABASE_PUBLIC_KEY
    );
  } else {
    console.warn("Supabase could not be initialized.");
  }

  /* ========================================
     WELCOME SCREEN
  ======================================== */

  const welcomeScreen = document.getElementById("welcomeScreen");

  if (welcomeScreen) {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const welcomeDelay = reducedMotion ? 100 : 2200;

    window.setTimeout(() => {
      welcomeScreen.classList.add("hide");

      window.setTimeout(() => {
        welcomeScreen.remove();
      }, reducedMotion ? 100 : 1100);
    }, welcomeDelay);
  }

  /* ========================================
     MOBILE NAVIGATION
  ======================================== */

  const menuToggle = document.getElementById("menuToggle");
  const navigation = document.getElementById("navigation");

  function closeNavigation() {
    if (!menuToggle || !navigation) return;

    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }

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
      link.addEventListener("click", closeNavigation);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeNavigation();
      }
    });

    document.addEventListener("click", (event) => {
      const clickedInsideMenu = navigation.contains(event.target);
      const clickedToggle = menuToggle.contains(event.target);

      if (!clickedInsideMenu && !clickedToggle) {
        closeNavigation();
      }
    });
  }

  /* ========================================
     ROTATING GENRES
  ======================================== */

  const genreText = document.getElementById("genreText");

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

  if (genreText) {
    let genreIndex = 0;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      genreText.textContent = genres[0];
    } else {
      window.setInterval(() => {
        genreText.style.opacity = "0";

        window.setTimeout(() => {
          genreIndex = (genreIndex + 1) % genres.length;
          genreText.textContent = genres[genreIndex];
          genreText.style.opacity = "1";
        }, 250);
      }, 2400);
    }

    genreText.style.transition = "opacity 0.25s ease";
  }

  /* ========================================
     STAR BACKGROUND
  ======================================== */

  const starsContainer = document.getElementById("stars");

  if (starsContainer) {
    const starCount = 100;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("span");

      star.className = "star";

      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDelay = `${Math.random() * 5}s`;
      star.style.animationDuration = `${3 + Math.random() * 4}s`;

      const size = 1 + Math.random() * 2;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;

      fragment.appendChild(star);
    }

    starsContainer.appendChild(fragment);
  }

  /* ========================================
     REVEAL ANIMATIONS
  ======================================== */

  const revealElements = document.querySelectorAll(".reveal");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px"
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  }

  /* ========================================
     PRICING PACKAGE SELECTION
  ======================================== */

  const preferredPackage = document.getElementById("preferredPackage");

  document.querySelectorAll(".package-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (!preferredPackage) return;

      const selectedPackage = link.dataset.package;

      if (!selectedPackage) return;

      const matchingOption = Array.from(
        preferredPackage.options
      ).find((option) => option.textContent.trim() === selectedPackage);

      if (matchingOption) {
        preferredPackage.value = matchingOption.value;
      }

      closeNavigation();
    });
  });

  /* ========================================
     CONTACT FORM ROUTING
  ======================================== */

  const contactForm = document.getElementById("contactForm");
  const contactRecipient = document.getElementById("contactRecipient");

  function updateContactFormAction() {
    if (!contactForm || !contactRecipient) return;

    const recipient = contactRecipient.value;

    const endpoint =
      FORMSPREE_ENDPOINTS[recipient] ||
      FORMSPREE_ENDPOINTS.nightleaf;

    contactForm.action = endpoint;
  }

  if (contactForm && contactRecipient) {
    updateContactFormAction();

    contactRecipient.addEventListener(
      "change",
      updateContactFormAction
    );

    contactForm.addEventListener("submit", (event) => {
      updateContactFormAction();

      const submitButton = contactForm.querySelector(
        'button[type="submit"]'
      );

      if (!contactForm.checkValidity()) {
        event.preventDefault();
        contactForm.reportValidity();
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending enquiry...";
      }
    });
  }

  /* ========================================
     SUPABASE CLIENT REVIEWS
  ======================================== */

  const reviewForm = document.getElementById("reviewForm");
  const reviewStatus = document.getElementById("reviewStatus");

  function setReviewStatus(message, isError = false) {
    if (!reviewStatus) return;

    reviewStatus.textContent = message;
    reviewStatus.style.color = isError
      ? "#e9a29a"
      : "#e3ca8d";
  }

  function createReviewCard(review) {
    const card = document.createElement("article");
    card.className = "approved-review-card";

    const stars = document.createElement("div");
    stars.className = "approved-review-stars";
    stars.setAttribute("aria-label", `${review.rating} out of 5 stars`);
    stars.textContent =
      "★".repeat(Number(review.rating)) +
      "☆".repeat(5 - Number(review.rating));

    const quote = document.createElement("p");
    quote.className = "approved-review-text";
    quote.textContent = review.review_text || "";

    const author = document.createElement("strong");
    author.className = "approved-review-author";
    author.textContent = review.author_name || "Author";

    const book = document.createElement("span");
    book.className = "approved-review-book";
    book.textContent = review.book_title
      ? `Author of ${review.book_title}`
      : "";

    card.append(stars, quote, author, book);

    return card;
  }

  async function loadApprovedReviews() {
    if (!supabase) return;

    const reviewsContainer = document.getElementById(
      "approvedReviews"
    );

    if (!reviewsContainer) return;

    try {
      const { data, error } = await supabase
        .from("client_reviews")
        .select("author_name, book_title, rating, review_text, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      reviewsContainer.replaceChildren();

      if (!data || data.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "reviews-empty";
        emptyMessage.textContent =
          "Author reviews will appear here after approval.";

        reviewsContainer.appendChild(emptyMessage);
        return;
      }

      data.forEach((review) => {
        reviewsContainer.appendChild(createReviewCard(review));
      });
    } catch (error) {
      console.error("Could not load approved reviews:", error);
    }
  }

  if (reviewForm) {
    reviewForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!supabase) {
        setReviewStatus(
          "The review service is currently unavailable. Please try again later.",
          true
        );
        return;
      }

      const nameInput = document.getElementById("reviewName");
      const bookInput = document.getElementById("reviewBook");
      const ratingInput = document.getElementById("reviewRating");
      const textInput = document.getElementById("reviewText");
      const permissionInput = document.getElementById("reviewPermission");

      const authorName = nameInput?.value.trim() || "";
      const bookTitle = bookInput?.value.trim() || "";
      const rating = Number(ratingInput?.value);
      const reviewText = textInput?.value.trim() || "";
      const permissionGranted = Boolean(permissionInput?.checked);

      if (
        !authorName ||
        !bookTitle ||
        !reviewText ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5 ||
        !permissionGranted
      ) {
        setReviewStatus(
          "Please complete all fields and grant permission before submitting.",
          true
        );
        return;
      }

      const submitButton = reviewForm.querySelector(
        'button[type="submit"]'
      );

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";
      }

      setReviewStatus("Submitting your review...");

      try {
        const { error } = await supabase
          .from("client_reviews")
          .insert([
            {
              author_name: authorName,
              book_title: bookTitle,
              rating,
              review_text: reviewText,
              permission_to_publish: true,
              status: "pending"
            }
          ]);

        if (error) {
          throw error;
        }

        reviewForm.reset();

        setReviewStatus(
          "Thank you. Your review has been submitted and is awaiting approval."
        );
      } catch (error) {
        console.error("Review submission failed:", error);

        setReviewStatus(
          "We couldn't submit your review. Please try again.",
          true
        );
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = 'Submit review <span>↗</span>';
        }
      }
    });
  }

  loadApprovedReviews();

  /* ========================================
     FOOTER YEAR
  ======================================== */

  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

});
