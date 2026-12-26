import { useEffect } from "react";
import { Link } from "react-router-dom";

const sections = [
  {
    title: "Information We Collect",
    content:
      "When you create an account or use Prophecy, we collect information that helps us provide and improve your reading experience.",
    points: [
      "Your username and email address.",
      "Your password, stored as a secure password hash.",
      "Books added to your personal library.",
      "Reading status, ratings, reviews and completion dates.",
      "Book club memberships and club information.",
      "Discussions, comments and reactions within book clubs.",
    ],
  },
  {
    title: "How We Use Your Information",
    content:
      "We use the information you provide to operate the features of Prophecy.",
    points: [
      "Create and manage your account.",
      "Authenticate users and maintain signed-in sessions.",
      "Send account verification emails.",
      "Send password reset emails when requested.",
      "Track reading activities and generate reading statistics.",
      "Enable participation in book clubs and discussions.",
      "Maintain the security and functionality of the platform.",
    ],
  },
  {
    title: "Google APIs and Email Services",
    content:
      "Prophecy uses Google services to support email delivery and book-related features. Account verification and password reset emails are sent from a designated application email account.",
    points: [
      "Gmail API authorization, when configured, is limited to the application sender account.",
      "Users do not need to grant access to their Gmail accounts to use Prophecy.",
      "Prophecy does not use Gmail authorization to read users' inboxes, contacts or personal emails.",
      "Recipient email addresses and message contents are processed by the email provider to deliver transactional emails.",
      "Book searches may involve requests to external book information services.",
    ],
  },
  {
    title: "Cookies and Authentication",
    content:
      "Prophecy uses authentication cookies to maintain your signed-in session and provide access to protected features. You can manage cookies through your browser settings. Disabling authentication cookies may prevent certain features from working correctly.",
  },
  {
    title: "Data Sharing and Third-Party Services",
    content:
      "Some information may be processed by third-party services that support the operation of Prophecy.",
    points: [
      "Website hosting and backend infrastructure providers.",
      "Database and storage service providers.",
      "Google email delivery services.",
      "External book information providers.",
      "Other club participants who can view content you share through club features.",
    ],
  },
  {
    title: "Data Security",
    content:
      "Prophecy uses security measures including password hashing, authentication controls and verification tokens to help protect user accounts. However, no method of electronic storage or transmission can guarantee absolute security.",
  },
  {
    title: "Data Retention",
    content:
      "Account information and reading activity are retained to provide the services associated with your account. Verification and password reset tokens have limited validity. You may contact us to request deletion of your account and associated personal information.",
  },
  {
    title: "Your Rights and Choices",
    content:
      "You may contact us regarding your personal information and account.",
    points: [
      "Request access to your personal information.",
      "Request correction of inaccurate information.",
      "Request deletion of your account and personal data.",
      "Ask questions about how your information is processed.",
    ],
  },
  {
    title: "Changes to This Privacy Policy",
    content:
      "We may update this Privacy Policy to reflect changes in our services or data handling practices. Any revisions will be published on this page with an updated effective date.",
  },
];

function PrivacyPolicy() {
  useEffect(() => {
    const previousTitle = document.title;

    document.title = "Privacy Policy | Prophecy";
    window.scrollTo(0, 0);

    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <main
      className="
        min-h-screen
        bg-linear-to-r
        from-[#FFF9F6]
        via-[#FDF2F8]
        to-[#F4EDFF]
        relative
        overflow-hidden
      "
    >
      {/* Decorative stars */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <span
          className="
            absolute top-24 left-[8%]
            text-3xl text-[#E7C66D]
            animate-sparkle
          "
        >
          ✦
        </span>

        <span
          className="
            absolute top-44 right-[10%]
            text-2xl text-[#D8ACDB]
            animate-sparkle
          "
        >
          ✧
        </span>

        <span
          className="
            absolute top-96 left-[5%]
            text-xl text-[#E7C66D]
            animate-sparkle
          "
        >
          ✦
        </span>
      </div>

      {/* Navigation */}

      <header
        className="
          relative z-10
          max-w-5xl mx-auto
          px-6 py-8
          flex items-center justify-between
        "
      >
        <Link
          to="/"
          className="
            text-2xl md:text-3xl
            font-serif font-semibold
            text-[#A1527A]
          "
        >
          Prophecy
        </Link>

        <Link
          to="/"
          className="
            flex items-center gap-2
            text-sm font-medium
            text-[#A1527A]
            hover:text-[#80365B]
            transition-colors
          "
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.8"
            stroke="currentColor"
            className="w-4 h-4"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
            />
          </svg>

          Back to Home
        </Link>
      </header>

      {/* Page heading */}

      <section
        className="
          relative z-10
          text-center
          px-6 pt-10 pb-12
        "
      >
        <p
          className="
            text-xs tracking-[0.3em]
            uppercase font-semibold
            text-[#A1527A]
            mb-5
          "
        >
          Your privacy matters
        </p>

        <h1
          className="
            text-4xl sm:text-5xl md:text-6xl
            font-serif font-medium
            text-[#633B58]
            mb-6
          "
        >
          Privacy Policy
        </h1>

        <p
          className="
            max-w-xl mx-auto
            text-[#76596D]
            leading-7
            text-base md:text-lg
          "
        >
          Learn how Prophecy collects, uses and protects
          your information throughout your reading journey.
        </p>

        <p className="mt-5 text-sm text-[#87677C]">
          Last updated: December 26, 2026
        </p>
      </section>

      {/* Policy content */}

      <article
        className="
          relative z-10
          max-w-4xl mx-auto
          px-5 sm:px-8
          pb-16
        "
      >
        <div
          className="
            bg-white/75
            backdrop-blur-sm
            border border-white
            rounded-3xl
            shadow-[0_10px_50px_rgba(161,82,122,0.08)]
            p-6 sm:p-10 md:p-14
          "
        >
          {/* Introduction */}

          <div
            className="
              pb-8 mb-8
              border-b border-[#EEDCE8]
            "
          >
            <p className="text-[#654F60] leading-8">
              Welcome to{" "}
              <strong className="text-[#A1527A]">
                Prophecy
              </strong>
              , a reading tracking platform designed to help
              readers discover books, organize their personal
              libraries, track reading progress and connect
              through book clubs.
            </p>

            <p className="mt-4 text-[#654F60] leading-8">
              This Privacy Policy explains how we collect,
              use, store and share your information when
              you use our website and related services.
            </p>
          </div>

          {/* Policy sections */}

          <div className="space-y-10">
            {sections.map((section, index) => (
              <section key={section.title}>
                <div className="flex items-start gap-4">
                  <span
                    className="
                      shrink-0
                      flex items-center justify-center
                      w-9 h-9
                      rounded-full
                      bg-[#F8E5EE]
                      text-[#A1527A]
                      text-sm font-semibold
                    "
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h2
                    className="
                      text-xl sm:text-2xl
                      font-serif font-semibold
                      text-[#633B58]
                      pt-1
                    "
                  >
                    {section.title}
                  </h2>
                </div>

                <div className="mt-4 sm:ml-13">
                  <p className="text-[#654F60] leading-8">
                    {section.content}
                  </p>

                  {section.points && (
                    <ul className="mt-4 space-y-3">
                      {section.points.map((point) => (
                        <li
                          key={point}
                          className="
                            flex items-start gap-3
                            text-[#654F60]
                            leading-7
                          "
                        >
                          <span
                            aria-hidden="true"
                            className="
                              mt-2.5
                              w-1.5 h-1.5
                              shrink-0 rounded-full
                              bg-[#C8567E]
                            "
                          />

                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>

          {/* Contact section */}

          <section
            className="
              mt-12
              p-6 sm:p-8
              rounded-2xl
              bg-linear-to-r
              from-[#FCEBF3]
              to-[#F3EBFF]
              border border-[#EEDCE8]
            "
          >
            <h2
              className="
                text-2xl font-serif
                font-semibold
                text-[#633B58]
                mb-4
              "
            >
              Contact Us
            </h2>

            <p className="text-[#654F60] leading-7 mb-4">
              If you have questions about this Privacy Policy
              or wish to request access, correction or deletion
              of your personal information, please contact us.
            </p>

            <a
              href="mailto:pr.anumanya.2648@gmail.com"
              className="
                text-[#973F69]
                font-semibold
                underline underline-offset-4
                hover:text-[#70304F]
                transition-colors
                break-all
              "
            >
              pr.anumanya.2648@gmail.com
            </a>
          </section>
        </div>
      </article>

      {/* Footer */}

      <footer
        className="
          relative z-10
          text-center
          px-6 pb-10
          text-sm text-[#76596D]
        "
      >
        <p>
          © {new Date().getFullYear()} Prophecy.
          All rights reserved.
        </p>

        <Link
          to="/"
          className="
            inline-block mt-3
            text-[#A1527A]
            hover:underline
            underline-offset-4
          "
        >
          Return to Prophecy
        </Link>
      </footer>
    </main>
  );
}

export default PrivacyPolicy;