# My website

The code behind my portfolio site. It's plain HTML, CSS and JavaScript, so there is nothing to install or build.

The page opens on 2.26 million loans from my Lending Club project ([the data](https://www.kaggle.com/datasets/wordsforthewise/lending-club)) and follows them through the pipeline to the result. The numbers in the charts come from the projects' own tables.

## Change something

| To change | Edit |
|---|---|
| Email, LinkedIn, GitHub, CV | `data/site.js` |
| Projects | `data/projects.js` |
| Text on the page | `index.html` |
| Colours, type and spacing | `css/style.css` |
| Colours of the cloud and the loans | `js/theme.js` |
| Size of everything | `--s` and `--t` at the top of `css/style.css` |
| Numbers behind the charts | `data/loans.js`, `data/figures.js` |
| The small project charts | `js/charts.js` |
| The data cloud, pipeline and loans | `js/cloud.js`, `js/story.js` |

**Add the CV.** Put the PDF in the main folder and write its name in `data/site.js`. The CV buttons appear on their own.

**Add a project.** Copy an entry in `data/projects.js`, change the text, and put its pictures in `images/<id>`. If it doesn't have its own chart yet, use `chart: "plain"`.

Every project has its own link, such as `/#telco-churn`.

## Look at it before it goes live

Open `index.html` in a browser. Changes pushed to `main` go live a minute or two later.

The typeface is [Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the Open Font License.
