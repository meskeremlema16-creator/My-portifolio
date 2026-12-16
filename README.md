# meskerem demise | Personal Portfolio Website

A responsive personal portfolio website built for the **Internet Programming I (INSY3061)** individual assignment at Wollo University, Kombolcha Institute of Technology, Department of Information Systems.

The site presents my background, skills, projects, education, and contact information in a clean dark/light design.

## Live Demo and Repository

- GitHub repository: `https://github.com/<meskerem-demise>/<My-portifolio>`  <!-- replace -->
- Live site (optional): `https://<your-username>.github.io/<your-repo>/`  <!-- replace -->

## Features

- **Semantic HTML5** structure (`header`, `nav`, `main`, `section`, `article`, `footer`).
- **Responsive layout** using CSS Grid and Flexbox with breakpoints for tablet and mobile.
- **Navigation system** linking all sections with smooth scrolling.
- **Mobile menu** (hamburger toggle with `aria-expanded` support).
- **Dark / light theme switch** that remembers your choice using `localStorage`.
- **Typing effect** that cycles through roles in the hero section.
- **Active link highlighting** while scrolling.
- **Project cards** for the Scientific Calculator, Daily Planning, and Student Study Hub.
- **Contact form** with HTML5 validation (`required`, `type="email"`) and a JavaScript submit handler.
- **Dynamic footer year**.
- **Accessibility:** form labels, alt text on images, ARIA labels on buttons, `aria-live` form status, and a `prefers-reduced-motion` rule.
- **Image fallbacks:** a letter placeholder is shown if a photo fails to load.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Page structure and content |
| CSS3 | Styling, animations, layout, theming, responsiveness |
| JavaScript (vanilla) | Interactions: menu, theme, typing effect, scroll highlighting, form handling |
| Git / GitHub | Version control |

No external libraries or frameworks are used.

## Project Structure

```
PersonalWebsite/
|-- index.html
|-- calculator.html
|-- daily-planner.html
|-- student-study-hub.html
|-- css/
|   `-- style.css
|-- js/
|   `-- script.js
|-- images/
|   `-- image.jpg
|-- css/images/
|   `-- profile.jpg
`-- README.md
```

> Adjust the tree above if your folder layout differs.

## How to Run

1. Download or clone the repository:
   ```bash
   git clone https://github.com/<meskerem-demise>/<your-repo>.git
   ```
2. Open the project folder.
3. Double-click `index.html` to open it in a browser (Chrome, Edge, or Firefox).

No installation or build step is needed. For live reloading you can optionally use the VS Code **Live Server** extension.

## JavaScript Interactions

1. **Mobile navigation menu:** toggles the `open` class on the nav.
2. **Theme switching:** toggles `light-theme` on `<body>` and saves it in `localStorage`.
3. **Typing effect:** animates the hero role text.
4. **Scroll-based nav highlighting:** updates the `active` link.
5. **Contact form handler:** prevents default submission and shows a thank-you message.

## Notes and Limitations

- The contact form is a front-end demo only. It does **not** send email. A backend or a service such as Formspree or EmailJS could be added later.
- No passwords, API keys, or other secrets are stored in this repository.

## Author

**Meskerem demise**
3rd-year Information Systems student, Wollo University
Email: meskeremlema16@gmail.com

## Acknowledgements

- Course instructor: Shegaw B., INSY3061 Internet Programming I.
- Documentation consulted: MDN Web Docs and W3Schools.
