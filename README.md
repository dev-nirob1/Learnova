# Learnova: education / LMS website

Static HTML, Tailwind CSS v4, Preline UI, Swiper and Lucide icons (inline SVG).
No HTML is loaded or built by JavaScript. Needs Node.js 20 or newer..

## Run
    npm install      # installs, copies Preline and Swiper, builds the CSS
    npm run dev      # http://localhost:3000
    npm run build    # production CSS

To publish: run the build, then upload `index.html`, `pages/` and `assets/`
(including the generated `assets/vendor/`).

## Structure
    index.html             home
    pages/                57 inner pages
    assets/css/input.css  theme colours
    assets/js/main.js     cart, filters, sliders, countdown, forms
    assets/vendor/        created by npm install
    assets/images/        favicon (photos load from images.unsplash.com)
    scripts/              copy-vendor and dev server

## Page flow
| From | Click | Goes to |
|---|---|---|
| Header | Logo, Home | index.html |
| Header | All Courses / Instructors | courses.html / instructors.html |
| Header | About / Blog / Contact | about.html / blog.html / contact.html |
| Header | Cart icon / User icon | cart.html / dashboard.html |
| Header | Log in / Sign up | login.html / register.html |
| Home hero | slide buttons | courses, register, events, instructors, pricing, faq |
| Home | All events / View all FAQs | events.html / faq.html |
| Footer | FAQ / Student Dashboard | faq.html / dashboard.html |
| Course card | image or title | course-NAME.html |
| Course card | category / instructor | courses.html?category=... / instructor-NAME.html |
| Paid course | Add to cart | cart.html |
| Paid course | Buy now | checkout.html |
| Free course | Start free course | lesson-NAME.html |
| Course curriculum | Preview lesson | lesson-NAME.html |
| Lesson | Back to course / Unlock all lessons | course-NAME.html / cart.html |
| Cart | Proceed to checkout | checkout.html |
| Pricing | Choose plan | checkout.html?plan=... |
| Checkout | Place order | order-success.html |
| Order success | Go to dashboard | dashboard.html |
| Login / Register | submit | dashboard.html |
| Login | Forgot password | forgot-password.html |
| Dashboard | Continue | lesson-NAME.html |
| Dashboard header | Log out | login.html |
| Events | View details | event-NAME.html |
| Blog | Read article | blog-NAME.html |
| Footer | Terms / Privacy | terms.html / privacy.html |

`404.html` is for your server's error page setting.

## UI behaviour
Preline: mobile menu, tabs, accordions, video popup, filter drawer,
tooltips, password show/hide, cart item removal.
Swiper (loop and autoplay): hero, courses, instructors, testimonials.
Autoplay is off for visitors who turn on "reduce motion" on their device.

## Theme (60 / 30 / 10)
ink #0b1020 (background), surface #18213d (cards, header, footer),
accent #ffb224 (buttons and highlights). Edit `assets/css/input.css`.
Corner radius is set in the same file.

## Before going live
- Login, registration, cart, checkout and forms are front-end only. Add a backend.
- Replace sample names, quotes, ratings, prices, contact details and legal text.
- Photos are Unsplash stock images. People shown are not the named sample
  instructors, so replace them with your own. Review the Unsplash licence.
- Add your video where the HTML comment says so.
- Header and footer repeat on every page; edit with find-and-replace.
