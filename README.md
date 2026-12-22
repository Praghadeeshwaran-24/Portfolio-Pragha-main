# Praghadeeshwaran R. portfolio

HTML5, CSS3 and vanilla JavaScript. No build step.

## Run it
Open `index.html` in a browser. To test the resume download exactly as it will behave online, serve the folder:

    cd portfolio
    python -m http.server 8000

Then open http://localhost:8000. (When opened directly as a file, some browsers open the PDF instead of downloading it.)

Google Fonts and Lucide icons load from a CDN, so they need an internet connection.

## Publish free with GitHub Pages
1. Create a repository named `Praghadeeshwaran-24.github.io`.
2. Upload the *contents* of this folder to it.
3. The site appears at https://praghadeeshwaran-24.github.io after a few minutes.

Your phone number, email and resume will be public once it is online.

## Edit
- **Project links:** in `index.html`, search for `TODO`, replace `href="#"` with the repository URL and remove `hidden`.
- **Resume / photo:** replace `assets/resume.pdf` or `assets/profile.jpg`, keeping the same file name.
- **Colours and fonts:** the variables at the top of `style.css`.

## Contact form
There is deliberately no form. A static site cannot send messages by itself; you would need a backend or a service such as Formspree.
